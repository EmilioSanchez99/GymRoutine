-- RLS identifica al propietario a partir del JWT. Reutilizar el UUID de la
-- fila autorizada evita que el escritor de la RPC necesite acceso a auth.
create or replace function public.save_account(expected_version bigint, new_name text, new_goals text, new_unit text)
returns void language plpgsql security definer set search_path = '' as $$
declare owner_id uuid;
begin
  update public.user_profiles set display_name = trim(new_name), goals = trim(new_goals),
    updated_at = now(), version = version + 1
    where version = expected_version returning user_id into owner_id;
  if not found then raise exception 'account_version_conflict' using errcode = '40001'; end if;
  update public.user_preferences set weight_unit = new_unit, updated_at = now() where user_id = owner_id;
  if not found then raise exception 'missing_preferences'; end if;
end;
$$;
