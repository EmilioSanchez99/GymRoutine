-- Cada revisión es también el recibo idempotente y la referencia histórica del snapshot.
create table public.routine_changes (
  owner uuid not null references auth.users on delete cascade,
  seq bigint not null, entity uuid not null, operation uuid not null,
  version integer not null check (version > 0), value jsonb not null,
  primary key(owner,seq), unique(owner,entity,version), unique(owner,operation)
);
alter table public.routine_changes enable row level security;
revoke all on public.routine_changes from public,anon,authenticated;
grant select on public.routine_changes to authenticated;
create policy read_private_programs on public.routine_changes for select to authenticated using(owner=(select auth.uid()));

create function public.write_routine_change(entity_id uuid,expected integer,operation_id uuid,body jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); old public.routine_changes; receipt public.routine_changes;
  p jsonb:=body->'program'; d jsonb; e jsonb; slot jsonb; prev integer; n bigint;
  day_ids uuid[]:='{}'; entry_ids uuid[]:='{}'; ref uuid; qty integer;
begin
  if uid is null or entity_id is null or operation_id is null or expected is null then raise exception 'Identidad inválida'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into receipt from public.routine_changes where owner=uid and operation=operation_id;
  if found then
    if receipt.value is distinct from body or receipt.entity<>entity_id or receipt.version<>expected+1 then raise exception 'Recibo incompatible'; end if;
    return receipt.seq;
  end if;
  select * into old from public.routine_changes where owner=uid and entity=entity_id order by version desc limit 1;
  prev:=coalesce(old.version,0);
  if expected<>prev then raise exception 'Conflicto de rutina' using errcode='40001'; end if;
  if prev>0 and old.value->>'kind' is distinct from body->>'kind' then raise exception 'Tipo incompatible'; end if;
  if body->>'kind'='program' then
    if (p->>'id')::uuid is distinct from entity_id or coalesce(trim(p->>'name'),'')='' or jsonb_typeof(p->'days') is distinct from 'array'
       or jsonb_array_length(p->'days')=0 or jsonb_typeof(p->'week') is distinct from 'array' or jsonb_typeof(body->'archived') is distinct from 'boolean'
       or exists(select from public.routines where id=entity_id and user_id<>uid) then raise exception 'Rutina inválida'; end if;
    for d in select value from jsonb_array_elements(p->'days') loop
      ref:=(d->>'id')::uuid;
      if ref is null or ref=any(day_ids) or (d->>'routine_id')::uuid is distinct from entity_id or (d->>'user_id')::uuid is distinct from uid
         or coalesce(trim(d->>'name'),'')='' or jsonb_typeof(d->'entries') is distinct from 'array' or jsonb_array_length(d->'entries')=0 then raise exception 'Entrenamiento inválido'; end if;
      day_ids:=array_append(day_ids,ref);
      for e in select value from jsonb_array_elements(d->'entries') loop
        ref:=(e->>'id')::uuid;
        if ref is null or ref=any(entry_ids) or (e->>'day_id')::uuid is distinct from (d->>'id')::uuid or (e->>'user_id')::uuid is distinct from uid then raise exception 'Prescripción inválida'; end if;
        entry_ids:=array_append(entry_ids,ref);
        ref:=(e->>'exercise_id')::uuid;
        if not exists(select from public.exercises where id=ref) and not exists(select from public.routine_changes where owner=uid and entity=ref and value->>'kind'='exercise') then raise exception 'Ejercicio ajeno'; end if;
        if coalesce((e->>'min_sets')::int,0)<1 or coalesce((e->>'max_sets')::int,0)<(e->>'min_sets')::int
          or coalesce((e->>'min_rest')::int,-1)<0 or coalesce((e->>'max_rest')::int,-1)<(e->>'min_rest')::int
          or coalesce((e->>'dropCount')::int,0)<0 or coalesce((e->>'targetGrams')::bigint,0)<0 then raise exception 'Objetivo inválido'; end if;
        qty:=coalesce((e->>'min_reps')::int,(e->>'min_seconds')::int,0);
        if qty<1 or ((e->>'min_reps' is null)=(e->>'min_seconds' is null))
          or ((e->>'min_reps' is null)<>(e->>'max_reps' is null)) or ((e->>'min_seconds' is null)<>(e->>'max_seconds' is null))
          or coalesce((e->>'max_reps')::int,(e->>'max_seconds')::int,0)<qty then raise exception 'Medida inválida'; end if;
      end loop;
    end loop;
    for slot in select value from jsonb_array_elements(p->'week') loop
      if (slot->>'user_id')::uuid is distinct from uid or coalesce((slot->>'weekday')::int,0) not between 1 and 7 or
        coalesce(slot->>'activity','') not in ('gym','climbing','rest') or
        (slot->>'activity'='gym' and not coalesce((slot->>'day_id')::uuid=any(day_ids),false)) or
        (slot->>'activity'<>'gym' and slot->>'day_id' is not null) then raise exception 'Semana inválida'; end if;
    end loop;
  elsif body->>'kind'='exercise' then
    e:=body->'exercise';
    if (e->>'id')::uuid is distinct from entity_id or exists(select from public.exercises where id=entity_id)
      or coalesce(trim(e->>'name'),'')='' or coalesce(trim(e#>>'{catalog_details,muscle_group}'),'')=''
      or (e#>'{catalog_details,personal}') is distinct from 'true'::jsonb or jsonb_typeof(body->'archived') is distinct from 'boolean'
      or coalesce(e#>>'{catalog_details,measure}','') not in ('reps','seconds')
      or coalesce(e->>'weight_convention','') not in ('variant','bodyweight','per_dumbbell','bar','machine') then raise exception 'Ejercicio personal inválido'; end if;
  elsif body->>'kind'='active' then
    ref:=(body->>'selected')::uuid;
    if entity_id<>uid or not (body ? 'selected') then raise exception 'Selección inválida'; end if;
    if ref is not null and not coalesce((select value->>'kind'='program' and value->'archived'='false'::jsonb from public.routine_changes where owner=uid and entity=ref order by version desc limit 1),
      exists(select from public.routines where user_id=uid and id=ref)) then raise exception 'Rutina no disponible'; end if;
  else raise exception 'Cambio desconocido'; end if;
  select coalesce(max(seq),0)+1 into n from public.routine_changes where owner=uid;
  insert into public.routine_changes values(uid,n,entity_id,operation_id,prev+1,body);
  return n;
end $$;
revoke all on function public.write_routine_change(uuid,integer,uuid,jsonb) from public,anon;
grant execute on function public.write_routine_change(uuid,integer,uuid,jsonb) to authenticated;

-- Solo los propietarios existentes conservan automáticamente su elección anterior.
insert into public.routine_changes(owner,seq,entity,operation,version,value)
select user_id,1,user_id,gen_random_uuid(),1,jsonb_build_object('kind','active','selected',id)
from public.routines where template_key='basicfit-v1' on conflict do nothing;

create or replace function public.push_workout(op jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  oid uuid := (op->>'id')::uuid;
  sid uuid;
  prev public.workout_feed;
  receipt public.workout_feed;
  n bigint;
  payload jsonb := op->'payload';
  kind text := op->>'kind';
  snap jsonb;
begin
  if uid is null or uid is distinct from (op->>'userId')::uuid then raise exception 'Propietario incorrecto' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select * into receipt from public.workout_feed where owner=uid and operation_id=oid;
  if found then
    if receipt.operation is distinct from op then raise exception 'Identidad de operación reutilizada'; end if;
    return receipt.seq;
  end if;
  if (op->>'protocol') is distinct from '1' then raise exception 'Protocolo incorrecto'; end if;
  sid := coalesce(payload->>'sessionId',payload->'session'->>'id')::uuid;
  select * into prev from public.workout_feed where owner=uid and session_id=sid order by seq desc limit 1;
  if kind='start_session' then
    if prev.seq is not null or (op->>'entityId')::uuid is distinct from sid
      or (payload->'session'->>'userId')::uuid is distinct from uid
      or not (exists(select 1 from public.routine_days where user_id=uid and id=(payload->'session'->>'dayId')::uuid and routine_id=(payload->'session'->>'routineId')::uuid)
        or exists(select from public.routine_changes r cross join lateral jsonb_array_elements(r.value#>'{program,days}') d
          where r.owner=uid and r.entity=(payload->'session'->>'routineId')::uuid and d->>'id'=payload->'session'->>'dayId'))
      or coalesce(jsonb_array_length(payload->'exercises'),0)=0 then raise exception 'Inicio incompatible'; end if;
    for snap in select value from jsonb_array_elements(payload->'exercises') loop
      if (snap->>'sessionId')::uuid is distinct from sid or not (exists(select 1 from public.routine_exercises where user_id=uid and id=(snap->>'plannedEntryId')::uuid and day_id=(payload->'session'->>'dayId')::uuid and exercise_id=(snap->>'exercise_id')::uuid)
        or exists(select from public.routine_changes r cross join lateral jsonb_array_elements(r.value#>'{program,days}') d
          cross join lateral jsonb_array_elements(d->'entries') e where r.owner=uid and r.entity=(payload->'session'->>'routineId')::uuid
          and d->>'id'=payload->'session'->>'dayId' and e->>'id'=snap->>'plannedEntryId' and e->>'exercise_id'=snap->>'exercise_id')) then raise exception 'Ejercicio ajeno'; end if;
    end loop;
  else
    if prev.seq is null or prev.operation_id is distinct from (op->>'dependsOn')::uuid or prev.operation->>'kind'='finish_session' then raise exception 'Conflicto de versión' using errcode='40001'; end if;
    if kind='finish_session' then
      if (payload->'session'->>'id')::uuid is distinct from sid or (payload->'session'->>'userId')::uuid is distinct from uid then raise exception 'Cierre incorrecto'; end if;
    elsif kind='remove_set' then
      if payload->>'removedId' is distinct from op->>'entityId' then raise exception 'Serie incorrecta'; end if;
    elsif kind in ('add_set','edit_set','toggle_set','add_drop','edit_drop','toggle_drop','remove_drop') then
      if payload->'set'->>'id' is distinct from op->>'entityId' or (payload->'set'->>'sessionId')::uuid is distinct from sid or not exists(
        select 1 from public.workout_feed f cross join lateral jsonb_array_elements(f.operation->'payload'->'exercises') x
        where f.owner=uid and f.session_id=sid and f.operation->>'kind'='start_session' and x->>'id'=payload->'set'->>'snapshotId' and x->>'exercise_id'=payload->'set'->>'exerciseId'
      ) or exists(select 1 from jsonb_array_elements(payload->'set'->'drops') d where d->>'setId' is distinct from op->>'entityId') then raise exception 'Serie incompatible'; end if;
    else raise exception 'Operación desconocida'; end if;
  end if;
  select coalesce(max(seq),0)+1 into n from public.workout_feed where owner=uid;
  insert into public.workout_feed values(uid,n,oid,sid,op);
  return n;
end $$;
revoke all on function public.push_workout(jsonb) from public,anon;
grant execute on function public.push_workout(jsonb) to authenticated;
