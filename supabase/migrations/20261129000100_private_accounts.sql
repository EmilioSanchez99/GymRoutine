create table public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  display_name text not null default '' check (length(display_name) <= 80),
  goals text not null default '' check (length(goals) <= 1000),
  version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, id)
);

create table public.user_preferences (
  user_id uuid primary key,
  profile_id uuid not null,
  language text not null default 'es' check (language = 'es'),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lb')),
  theme text not null default 'system' check (theme in ('system', 'light', 'dark')),
  default_rest_seconds integer not null default 90 check (default_rest_seconds between 1 and 3600),
  sound_enabled boolean not null default false,
  vibration_enabled boolean not null default false,
  notifications_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (user_id, profile_id) references public.user_profiles(user_id, id) on delete cascade
);

alter table public.user_profiles enable row level security;
alter table public.user_preferences enable row level security;

create role gymroutine_account_writer nologin nobypassrls;
grant usage on schema public, auth to gymroutine_account_writer;
grant execute on function auth.uid() to gymroutine_account_writer;

create policy own_profile on public.user_profiles to authenticated, gymroutine_account_writer
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_preferences on public.user_preferences to authenticated, gymroutine_account_writer
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.user_profiles, public.user_preferences from public, anon, authenticated;
grant select on public.user_profiles, public.user_preferences to authenticated, gymroutine_account_writer;
grant update(display_name, goals, updated_at, version) on public.user_profiles to gymroutine_account_writer;
grant update(weight_unit, updated_at) on public.user_preferences to gymroutine_account_writer;

create function public.initialize_account() returns trigger
language plpgsql security definer set search_path = '' as $$
declare profile uuid;
begin
  insert into public.user_profiles(user_id) values (new.id) returning id into profile;
  insert into public.user_preferences(user_id, profile_id) values (new.id, profile);
  return new;
end;
$$;
revoke all on function public.initialize_account() from public, anon, authenticated;
create trigger initialize_account after insert on auth.users
for each row execute function public.initialize_account();

insert into public.user_profiles(user_id) select id from auth.users on conflict do nothing;
insert into public.user_preferences(user_id, profile_id)
  select user_id, id from public.user_profiles on conflict do nothing;

-- Una versión protege el agregado de cuenta y ambas escrituras comparten transacción.
create function public.save_account(expected_version bigint, new_name text, new_goals text, new_unit text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.user_profiles set display_name = trim(new_name), goals = trim(new_goals),
    updated_at = now(), version = version + 1
    where user_id = auth.uid() and version = expected_version;
  if not found then raise exception 'account_version_conflict' using errcode = '40001'; end if;
  update public.user_preferences set weight_unit = new_unit, updated_at = now() where user_id = auth.uid();
  if not found then raise exception 'missing_preferences'; end if;
end;
$$;
grant gymroutine_account_writer to postgres;
grant create on schema public to gymroutine_account_writer;
alter function public.save_account(bigint,text,text,text) owner to gymroutine_account_writer;
revoke create on schema public from gymroutine_account_writer;
revoke all on function public.save_account(bigint,text,text,text) from public, anon;
grant execute on function public.save_account(bigint,text,text,text) to authenticated;
