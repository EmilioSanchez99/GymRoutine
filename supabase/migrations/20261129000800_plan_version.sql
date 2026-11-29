alter function public.edit_plan(uuid,jsonb) rename to apply_plan_edit;
revoke execute on function public.apply_plan_edit(uuid,jsonb) from authenticated;
create function public.edit_plan(operation uuid, change jsonb) returns bigint
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); actual jsonb; receipt public.plan_edits;
begin
  if u is null then raise exception 'Acceso requerido'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,1));
  select * into receipt from public.plan_edits where owner=u and id=operation;
  if found then
    if receipt.change is distinct from change then raise exception 'Identidad de operación reutilizada'; end if;
    return receipt.seq;
  end if;
  case change->>'kind'
    when 'weekday' then select jsonb_build_array(weekday) into actual from public.weekly_plan where user_id=u and id=(change->>'id')::uuid;
    when 'sets' then select jsonb_build_array(min_sets,max_sets) into actual from public.routine_exercises where user_id=u and id=(change->>'id')::uuid;
    when 'swap' then select jsonb_build_array(a.position,b.position) into actual from public.routine_exercises a join public.routine_exercises b using(user_id,day_id)
      where a.user_id=u and a.id=(change->>'id')::uuid and b.id=(change->>'other')::uuid;
    else raise exception 'Cambio desconocido';
  end case;
  if actual is null or actual is distinct from change->'expected' then raise exception 'El plan ha cambiado' using errcode='40001'; end if;
  return public.apply_plan_edit(operation,change);
end $$;
revoke all on function public.edit_plan(uuid,jsonb) from public,anon;
grant execute on function public.edit_plan(uuid,jsonb) to authenticated;
