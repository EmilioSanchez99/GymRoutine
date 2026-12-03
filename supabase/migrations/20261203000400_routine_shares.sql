-- Las sesiones autenticadas acceden exclusivamente a las RPC.
create table public.routine_shares (
  token text primary key default replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-',''),
  owner uuid not null references auth.users on delete cascade,
  routine uuid not null, revision integer not null, with_week boolean not null,
  schema_version integer not null default 1 check(schema_version=1),
  snapshot jsonb not null, created_at timestamptz not null default now(), revoked_at timestamptz
);
create unique index routine_share_active on public.routine_shares(owner,routine,revision,with_week) where revoked_at is null;
create table public.routine_imports (
  recipient uuid not null references auth.users on delete cascade,
  token text not null references public.routine_shares on delete cascade,
  request_id uuid not null, program uuid not null, created_at timestamptz not null default now(),
  primary key(recipient,token,request_id)
);
alter table public.routine_shares enable row level security;
alter table public.routine_imports enable row level security;
revoke all on public.routine_shares, public.routine_imports from public, anon, authenticated;

-- Una propiedad textual manipulada nunca puede arrastrar un objeto privado completo.
create function public.share_text(value jsonb) returns text language plpgsql immutable set search_path='' as $$
begin
  if value is null or value='null'::jsonb then return ''; end if;
  if jsonb_typeof(value)<>'string' or length(value #>> '{}')>8000 then raise exception 'Texto incompatible con la invitación'; end if;
  return value #>> '{}';
end $$;
revoke all on function public.share_text(jsonb) from public,anon,authenticated;

create or replace function public.create_routine_share(routine_id uuid, expected integer, include_week boolean)
returns text language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); row_data public.routine_changes; p jsonb; d jsonb; e jsonb; w jsonb;
  days jsonb:='[]'; entries jsonb; week jsonb:='[]'; custom jsonb:='[]'; ids uuid[]:='{}'; day_ids uuid[]:='{}';
  ref uuid; label text; x jsonb; target jsonb; k text; idx integer; snap jsonb; result text;
begin
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into row_data from public.routine_changes where owner=uid and entity=routine_id order by version desc limit 1;
  if not found or row_data.version is distinct from expected or row_data.value->>'kind'<>'program'
    or row_data.value->>'archived'<>'false' then raise exception 'Sincroniza la rutina antes de compartirla'; end if;
  p:=row_data.value->'program';
  if octet_length(p::text)>524288 or jsonb_array_length(p->'days')>40 then raise exception 'Rutina demasiado grande'; end if;
  for d in select value from jsonb_array_elements(p->'days') loop
    day_ids:=array_append(day_ids,(d->>'id')::uuid);
    if jsonb_array_length(d->'entries')>100 then raise exception 'Demasiados ejercicios en la sesión'; end if;
    entries:='[]';
    for e in select value from jsonb_array_elements(d->'entries') loop
      ref:=(e->>'exercise_id')::uuid;
      select name into label from public.exercises where id=ref;
      if found then target:=jsonb_build_object('exercise_id',ref,'label',label);
      else
        idx:=array_position(ids,ref);
        if idx is null then
          select value->'exercise' into x from public.routine_changes where owner=uid and entity=ref and value->>'kind'='exercise' order by version desc limit 1;
          if x is null then raise exception 'Ejercicio personal no disponible'; end if;
          ids:=array_append(ids,ref); idx:=cardinality(ids);
          custom:=custom || jsonb_build_array(jsonb_build_object(
            'name',public.share_text(x->'name'),'muscles',public.share_text(x->'muscles'),'technique',public.share_text(x->'technique'),'weight_convention',public.share_text(x->'weight_convention'),
            'group',public.share_text(x#>'{catalog_details,muscle_group}'),'equipment',public.share_text(x#>'{catalog_details,equipment}'),
            'secondary',array(select public.share_text(item) from jsonb_array_elements(coalesce(x#>'{catalog_details,secondary_muscles}','[]')) item),
            'measure',public.share_text(x#>'{catalog_details,measure}')));
        end if;
        target:=jsonb_build_object('personal',idx,'label',custom->(idx-1)->>'name');
      end if;
      foreach k in array array['min_sets','max_sets','min_reps','max_reps','min_seconds','max_seconds','min_rest','max_rest','rir_min','rir_max','dropCount'] loop
        target:=target || jsonb_build_object(k,(e->>k)::int);
      end loop;
      entries:=entries || jsonb_build_array(target || jsonb_build_object('per_side',coalesce(public.share_text(e->'per_side'),'')));
    end loop;
    days:=days || jsonb_build_array(jsonb_build_object('name',public.share_text(d->'name'),'description',coalesce(public.share_text(d->'description'),''),'entries',entries));
  end loop;
  if include_week and jsonb_array_length(p->'week')>140 then raise exception 'Semana demasiado grande'; end if;
  if include_week then
    for w in select value from jsonb_array_elements(p->'week') loop
      week:=week || jsonb_build_array(jsonb_build_object('weekday',(w->>'weekday')::int,'position',(w->>'position')::int,
        'activity',w->>'activity','day',array_position(day_ids,(w->>'day_id')::uuid)));
    end loop;
  end if;
  snap:=jsonb_build_object('name',public.share_text(p->'name'),'description',coalesce(public.share_text(p->'description'),''),'days',days,'custom',custom,'week',week);
  if octet_length(snap::text)>262144 then raise exception 'Rutina demasiado grande'; end if;
  select token into result from public.routine_shares where owner=uid and routine=routine_id and revision=expected and with_week=include_week and revoked_at is null;
  if found then return result; end if;
  insert into public.routine_shares(owner,routine,revision,with_week,snapshot) values(uid,routine_id,expected,include_week,snap) returning token into result;
  return result;
end $$;

create function public.list_routine_shares(routine_id uuid)
returns table(token text,revision integer,with_week boolean,created_at timestamptz,revoked_at timestamptz)
language sql stable security definer set search_path='' as $$
  select s.token,s.revision,s.with_week,s.created_at,s.revoked_at from public.routine_shares s
  where owner=auth.uid() and routine=routine_id order by created_at desc
$$;
create function public.revoke_routine_share(link text) returns void language sql security definer set search_path='' as $$
  update public.routine_shares set revoked_at=now() where owner=auth.uid() and token=link and revoked_at is null
$$;
create function public.preview_routine_share(link text) returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('snapshot',snapshot,'own',owner=auth.uid(),'existing',
    (select program from public.routine_imports i where i.token=s.token and recipient=auth.uid() order by created_at desc limit 1))
  from public.routine_shares s where token=link and revoked_at is null and schema_version=1
$$;

create function public.import_routine_share(link text, request_id uuid, include_week boolean, another boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); s public.routine_shares; pid uuid:=gen_random_uuid(); ref uuid; previous uuid;
  custom_ids uuid[]:='{}'; day_ids uuid[]:='{}'; x jsonb; d jsonb; e jsonb; w jsonb;
  days jsonb:='[]'; entries jsonb; week jsonb:='[]'; did uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into s from public.routine_shares where token=link and revoked_at is null and schema_version=1 for share;
  if not found or s.owner=uid then raise exception 'Enlace no disponible para importar'; end if;
  select program into previous from public.routine_imports i where recipient=uid and token=link and i.request_id=import_routine_share.request_id;
  if found then return previous; end if;
  if another is not true then
    select program into previous from public.routine_imports where recipient=uid and token=link order by created_at desc limit 1;
    if found then return previous; end if;
  end if;
  for x in select value from jsonb_array_elements(s.snapshot->'custom') loop
    ref:=gen_random_uuid(); custom_ids:=array_append(custom_ids,ref);
    perform public.write_routine_change(ref,0,gen_random_uuid(),jsonb_build_object('kind','exercise','archived',false,'exercise',
      jsonb_build_object('id',ref,'name',x->>'name','muscles',x->>'muscles','technique',x->>'technique','common_errors','',
      'weight_convention',x->>'weight_convention','source_page',null,'source_position',null,
      'catalog_details',jsonb_build_object('personal',true,'english_name','','muscle_group',x->>'group','primary_muscles',jsonb_build_array(x->>'group'),
      'secondary_muscles',x->'secondary','equipment',coalesce(x->>'equipment',''),'measure',x->>'measure'))));
  end loop;
  for d in select value from jsonb_array_elements(s.snapshot->'days') loop
    did:=gen_random_uuid(); day_ids:=array_append(day_ids,did); entries:='[]';
    for e in select value from jsonb_array_elements(d->'entries') loop
      ref:=coalesce((e->>'exercise_id')::uuid,custom_ids[(e->>'personal')::int]);
      entries:=entries || jsonb_build_array((e-'label'-'personal') || jsonb_build_object('id',gen_random_uuid(),
        'exercise_id',ref,'day_id',did,'user_id',uid,'position',jsonb_array_length(entries)+1,
        'measure',case when e->>'min_seconds' is null then 'reps' else 'seconds' end,'dropCount',coalesce((e->>'dropCount')::int,0)));
    end loop;
    days:=days || jsonb_build_array(d || jsonb_build_object('id',did,'routine_id',pid,'user_id',uid,'position',cardinality(day_ids),'entries',entries));
  end loop;
  if include_week then
    for w in select value from jsonb_array_elements(s.snapshot->'week') loop
      week:=week || jsonb_build_array((w-'day') || jsonb_build_object('id',gen_random_uuid(),'day_id',day_ids[(w->>'day')::int],'user_id',uid,'detail',''));
    end loop;
  end if;
  perform public.write_routine_change(pid,0,gen_random_uuid(),jsonb_build_object('kind','program','archived',false,'program',
    jsonb_build_object('id',pid,'name',s.snapshot->>'name','description',s.snapshot->>'description','goal','','days',days,'week',week)));
  insert into public.routine_imports values(uid,link,request_id,pid,now());
  return pid;
end $$;

-- El archivo del original invalida sus enlaces en la misma transacción.
create function public.archive_routine_shares() returns trigger language plpgsql security definer set search_path='' as $$
begin
  update public.routine_shares set revoked_at=now() where owner=new.owner and routine=new.entity and revoked_at is null;
  return new;
end $$;
create trigger archive_routine_shares after insert on public.routine_changes for each row
when (new.value->>'kind'='program' and new.value->>'archived'='true') execute function public.archive_routine_shares();
revoke all on function public.archive_routine_shares() from public,anon,authenticated;
revoke all on function public.create_routine_share(uuid,int,boolean),public.list_routine_shares(uuid),public.revoke_routine_share(text),
 public.preview_routine_share(text),public.import_routine_share(text,uuid,boolean,boolean) from public,anon;
grant execute on function public.create_routine_share(uuid,int,boolean),public.list_routine_shares(uuid),public.revoke_routine_share(text),
 public.preview_routine_share(text),public.import_routine_share(text,uuid,boolean,boolean) to authenticated;
