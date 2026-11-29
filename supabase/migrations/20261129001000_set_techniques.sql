create function public.check_workout_techniques() returns trigger language plpgsql set search_path='' as $$
declare s jsonb:=new.operation->'payload'->'set'; part jsonb;
begin
  if s is null then return new; end if;
  if s ? 'amrap' and jsonb_typeof(s->'amrap') <> 'boolean' then raise exception 'AMRAP inválido'; end if;
  if coalesce(s->>'partner','')<>'' and (s->>'partner'=s->>'snapshotId' or not exists(
    select 1 from public.workout_feed f cross join lateral jsonb_array_elements(f.operation->'payload'->'exercises') e
    where f.owner=new.owner and f.session_id=new.session_id and f.operation->>'kind'='start_session' and e->>'id'=s->>'partner'
  )) then raise exception 'Ejercicio de superserie ajeno'; end if;
  for part in select value from jsonb_array_elements(s->'pauses') loop
    if coalesce(part->>'seconds','') !~ '^[1-9][0-9]*$' or coalesce(part->>'amount','') !~ '^[1-9][0-9]*$'
      then raise exception 'Tramo Rest-Pause inválido'; end if;
  end loop;
  return new;
end $$;
create trigger check_workout_techniques before insert on public.workout_feed
for each row execute function public.check_workout_techniques();
