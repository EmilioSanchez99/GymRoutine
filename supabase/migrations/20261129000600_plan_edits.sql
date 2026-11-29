create table public.plan_edits (
  owner uuid not null references auth.users on delete cascade,
  seq bigint not null,
  id uuid not null,
  change jsonb not null,
  primary key(owner,seq), unique(owner,id)
);
alter table public.plan_edits enable row level security;
revoke all on public.plan_edits from anon,authenticated,public;
grant select on public.plan_edits to authenticated;
create policy own_plan_edits on public.plan_edits for select using(owner=auth.uid());

create function public.edit_plan(operation uuid, change jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); n bigint; eid uuid:=(change->>'id')::uuid; sibling uuid;
begin
  if u is null then raise exception 'Acceso requerido'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,1));
  select seq into n from public.plan_edits p where owner=u and id=operation and p.change=edit_plan.change;
  if found then return n; end if;
  if change->>'kind'='weekday' then
    update public.weekly_plan set weekday=(change->>'value')::int,position=(select coalesce(max(position),0)+1 from public.weekly_plan where user_id=u and weekday=(change->>'value')::int)
    where user_id=u and id=eid;
  elsif change->>'kind'='sets' then
    update public.routine_exercises set min_sets=(change->>'value')::int,max_sets=(change->>'value')::int where user_id=u and id=eid and (change->>'value')::int>0;
  elsif change->>'kind'='swap' then
    sibling:=(change->>'other')::uuid;
    if not exists(select 1 from public.routine_exercises a join public.routine_exercises b using(day_id,user_id) where a.user_id=u and a.id=eid and b.id=sibling and sibling<>eid) then raise exception 'Orden inválido'; end if;
    declare first_pos int; second_pos int; begin
      select position into first_pos from public.routine_exercises where id=eid;
      select position into second_pos from public.routine_exercises where id=sibling;
      update public.routine_exercises set position=2147483647 where id=eid;
      update public.routine_exercises set position=first_pos where id=sibling;
      update public.routine_exercises set position=second_pos where id=eid;
    end;
  else raise exception 'Cambio desconocido'; end if;
  if not found then raise exception 'Plan no disponible'; end if;
  select coalesce(max(seq),0)+1 into n from public.plan_edits where owner=u;
  insert into public.plan_edits values(u,n,operation,change);
  return n;
end $$;
revoke all on function public.edit_plan(uuid,jsonb) from public,anon;
grant execute on function public.edit_plan(uuid,jsonb) to authenticated;
create function public.plan_snapshot() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('cursor',(select coalesce(max(seq),0) from public.plan_edits where owner=auth.uid()),
 'week',(select jsonb_agg(w) from public.weekly_plan w where w.user_id=auth.uid()),
 'entries',(select jsonb_agg(e) from public.routine_exercises e where e.user_id=auth.uid()))
$$;
revoke all on function public.plan_snapshot() from public,anon;
grant execute on function public.plan_snapshot() to authenticated;
