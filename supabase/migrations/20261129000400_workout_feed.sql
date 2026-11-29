-- El recibo es también la entrada inmutable del feed por cuenta.
create table public.workout_feed (
  owner uuid not null references auth.users(id) on delete cascade,
  seq bigint not null,
  operation_id uuid not null,
  session_id uuid not null,
  operation jsonb not null,
  primary key (owner,seq),
  unique (owner,operation_id)
);
create index workout_feed_session on public.workout_feed(owner,session_id,seq desc);
alter table public.workout_feed enable row level security;
revoke all on public.workout_feed from public, anon, authenticated;
grant select on public.workout_feed to authenticated;
create policy read_own_workout_feed on public.workout_feed for select to authenticated using (owner=auth.uid());

create function public.push_workout(op jsonb) returns bigint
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
      or not exists(select 1 from public.routine_days where user_id=uid and id=(payload->'session'->>'dayId')::uuid and routine_id=(payload->'session'->>'routineId')::uuid)
      or coalesce(jsonb_array_length(payload->'exercises'),0)=0 then raise exception 'Inicio incompatible'; end if;
    for snap in select value from jsonb_array_elements(payload->'exercises') loop
      if (snap->>'sessionId')::uuid is distinct from sid or not exists(select 1 from public.routine_exercises where user_id=uid and id=(snap->>'plannedEntryId')::uuid and day_id=(payload->'session'->>'dayId')::uuid and exercise_id=(snap->>'exercise_id')::uuid) then raise exception 'Ejercicio ajeno'; end if;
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
