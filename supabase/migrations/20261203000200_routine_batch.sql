-- Aplicar conjuntamente las revisiones que el dispositivo confirmó en un solo guardado.
create function public.write_routine_batch(changes jsonb) returns void
language plpgsql security invoker set search_path='' as $$
declare item jsonb;
begin
  if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes)=0 then raise exception 'Lote vacío'; end if;
  for item in select value from jsonb_array_elements(changes) loop
    perform public.write_routine_change((item->>'id')::uuid,(item->>'version')::integer-1,(item->>'operation')::uuid,item->'value');
  end loop;
end $$;
revoke all on function public.write_routine_batch(jsonb) from public,anon;
grant execute on function public.write_routine_batch(jsonb) to authenticated;
