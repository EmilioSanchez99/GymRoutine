-- Antes de aceptar un agregado valida que sus identificadores siguen perteneciendo
-- al mismo padre, incluso después de una eliminación.
create function public.check_workout_parentage() returns trigger
language plpgsql set search_path='' as $$
declare
  op jsonb := new.operation;
  item jsonb := op->'payload'->'set';
  entity uuid := (op->>'entityId')::uuid;
  prior public.workout_feed;
  segment jsonb;
begin
  if op->>'kind'='start_session' then
    if op->'payload'->'session'->>'status' is distinct from 'active'
      or exists(select 1 from jsonb_array_elements(op->'payload'->'exercises') x
        group by x->>'id' having count(*)>1)
      or exists(select 1 from jsonb_array_elements(op->'payload'->'exercises') x
        join public.workout_feed f on f.owner=new.owner and f.operation->>'kind'='start_session'
        cross join lateral jsonb_array_elements(f.operation->'payload'->'exercises') y
        where (x->>'id')::uuid=(y->>'id')::uuid)
      then raise exception 'Snapshot inválido'; end if;
  elsif op->>'kind'='finish_session' then
    if entity<>new.session_id or coalesce(op->'payload'->'session'->>'status','') not in ('incomplete','completed','cancelled')
      then raise exception 'Estado de cierre inválido'; end if;
  else
    select * into prior from public.workout_feed f where f.owner=new.owner and f.operation->>'entityId'=entity::text order by f.seq desc limit 1;
    if entity is null or (op->>'kind'='add_set' and prior.seq is not null)
      or (op->>'kind'<>'add_set' and (prior.session_id is distinct from new.session_id or prior.operation->>'kind'='remove_set' or prior.operation->'payload'->'set' is null))
      then raise exception 'La serie no corresponde a esta sesión'; end if;
    if op->>'kind'<>'remove_set' then
      if jsonb_typeof(item->'drops') is distinct from 'array' or exists(select 1 from jsonb_array_elements(item->'drops') d group by d->>'id' having count(*)>1)
        then raise exception 'Descargas inválidas'; end if;
      for segment in select value from jsonb_array_elements(item->'drops') loop
        if (segment->>'id')::uuid is null or exists(select 1 from public.workout_feed f cross join lateral jsonb_array_elements(f.operation->'payload'->'set'->'drops') d
          where f.owner=new.owner and f.operation->>'entityId'<>entity::text and d->>'id'=segment->>'id')
          then raise exception 'La descarga ya pertenece a otra serie'; end if;
      end loop;
    end if;
  end if;
  return new;
end $$;
create trigger check_workout_parentage before insert on public.workout_feed for each row execute function public.check_workout_parentage();
create index workout_feed_entity on public.workout_feed(owner,(operation->>'entityId'),seq desc);
