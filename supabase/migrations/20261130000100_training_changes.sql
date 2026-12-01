-- Diario privado por cuenta. Cada entrada es también el recibo idempotente.
create table public.training_changes (
 owner uuid not null references auth.users on delete cascade,
 seq bigint not null, operation uuid not null, entity uuid not null, version integer not null,
 record jsonb not null, primary key(owner,seq), unique(owner,operation), unique(owner,entity,version)
);
alter table public.training_changes enable row level security;
revoke all on public.training_changes from public,anon,authenticated;
grant select on public.training_changes to authenticated;
create policy training_read_owner on public.training_changes for select to authenticated using(owner=auth.uid());

create function public.write_training(operation uuid,record jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); entity_id uuid:=(record->>'id')::uuid;
 d jsonb:=record->'data'; k text:=d->>'kind'; old public.training_changes;
 n bigint; field text; v numeric; allowed text[];
begin
 if uid is null or uid is distinct from (record->>'owner')::uuid then raise exception 'Propietario incorrecto' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select * into old from public.training_changes t where t.owner=uid and t.operation=write_training.operation;
 if found then
   if old.record<>record then raise exception 'Recibo incompatible';end if;
   return old.seq;
 end if;
 if jsonb_typeof(record->'deleted') is distinct from 'boolean' or (record->>'updated')::timestamptz is null or k is null then raise exception 'Registro inválido';end if;
 select * into old from public.training_changes t where owner=uid and entity=entity_id order by version desc limit 1;
 if (record->>'version')::integer is distinct from coalesce(old.version,0)+1 or old.record->>'deleted'='true' then raise exception 'Conflicto de versión' using errcode='40001';end if;
 if old.version is not null and old.record->'data'->>'kind'<>k then raise exception 'Tipo incompatible';end if;
 if k='module' then
   if entity_id<>uid or jsonb_typeof(d->'enabled') is distinct from 'boolean' or (record->>'deleted')::boolean then raise exception 'Preferencia inválida';end if;
   allowed:=array['kind','enabled'];
 else
   if entity_id=uid or k not in ('climb','recovery','body') or (d->>'date')::date is null or to_char((d->>'date')::date,'YYYY-MM-DD')<>d->>'date' then raise exception 'Fecha o entidad inválida';end if;
   allowed:=array['kind','date'];
   if k='body' then
     allowed:=allowed||array['kg','cm','fat'];
     if jsonb_typeof(d->'kg') is distinct from 'number' or jsonb_typeof(d->'cm') is distinct from 'number' or (d->>'kg')::numeric<=0 or (d->>'cm')::numeric<=0 then raise exception 'Medición inválida';end if;
   else
     allowed:=allowed||array['zones','notes','fatigue'];
     if jsonb_typeof(d->'zones') is distinct from 'array' or exists(select 1 from jsonb_array_elements_text(d->'zones') z where z not in ('Dedos','Antebrazos','Bíceps','Codos','Hombros','Espalda','Pecho','Piernas','Otras')) or jsonb_typeof(d->'notes') is distinct from 'string' or length(d->>'notes')>2000 then raise exception 'Sensaciones inválidas';end if;
     if k='climb' then
       allowed:=allowed||array['time','mode','minutes','intensity','rpe'];
       if coalesce(d->>'mode','') not in ('Búlder','Deportiva','Técnica','Otra') or coalesce(d->>'intensity','') not in ('Suave','Moderada','Intensa') or jsonb_typeof(d->'minutes') is distinct from 'number' or (d->>'minutes') !~ '^[0-9]+$' or (d->>'minutes')::numeric not between 1 and 1440 or coalesce(d->>'time','') !~ '^($|([01][0-9]|2[0-3]):[0-5][0-9])$' then raise exception 'Escalada inválida';end if;
     else
       allowed:=array_append(allowed,'recovery');
       if d->>'fatigue' is null and d->>'recovery' is null and jsonb_array_length(d->'zones')=0 and trim(d->>'notes')='' then raise exception 'Entrada vacía';end if;
     end if;
   end if;
 end if;
 if d-allowed <> '{}'::jsonb or not (d ?& allowed) then raise exception 'Campos incompatibles';end if;
 foreach field in array array['rpe','recovery','fatigue','fat'] loop
   if d->>field is not null then
     v:=(d->>field)::numeric;
     if jsonb_typeof(d->field)<>'number' or v<0 or (field='fat' and v>100) or (field<>'fat' and (v>10 or trunc(v)<>v)) or (field='rpe' and v<1) then raise exception 'Valor inválido';end if;
   end if;
 end loop;
 select coalesce(max(seq),0)+1 into n from public.training_changes where owner=uid;
 insert into public.training_changes values(uid,n,operation,entity_id,(record->>'version')::integer,record);
 return n;
end $$;
revoke all on function public.write_training(uuid,jsonb) from public,anon;
grant execute on function public.write_training(uuid,jsonb) to authenticated;
