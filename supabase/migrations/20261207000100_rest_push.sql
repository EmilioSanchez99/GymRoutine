-- Cola efímera. No contiene nombres de ejercicios ni datos de entrenamiento.
create table public.rest_push_jobs (
  owner uuid not null references auth.users(id) on delete cascade,
  device uuid not null,
  revision bigint not null check (revision > 0),
  due_at timestamptz,
  subscription jsonb,
  sound boolean not null default false,
  state text not null default 'idle' check (state in ('idle','pending','claimed')),
  claim_id uuid,
  attempts integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (owner, device),
  check (state = 'idle' or (due_at is not null and subscription is not null)),
  check (state <> 'idle' or (due_at is null and subscription is null))
);
create index rest_push_due on public.rest_push_jobs(due_at) where state <> 'idle';
alter table public.rest_push_jobs enable row level security;
revoke all on public.rest_push_jobs from public, anon, authenticated;
grant select, insert, update, delete on public.rest_push_jobs to service_role;

-- Solo el servicio, después de autenticar el JWT, puede programar o cancelar.
create function public.replace_rest_push(p_owner uuid, p_device uuid, p_revision bigint,
  p_delay integer, p_subscription jsonb, p_sound boolean)
returns boolean language plpgsql set search_path = '' as $$
begin
  if p_revision <= 0 or (p_delay is not null and (p_delay < 1 or p_delay > 86400000
    or p_subscription is null or jsonb_typeof(p_subscription) <> 'object')) then
    raise exception 'invalid_rest_push';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_owner::text, 0));
  if not exists (select 1 from public.rest_push_jobs where owner=p_owner and device=p_device)
    and (select count(*) from public.rest_push_jobs where owner=p_owner) >= 12 then
    raise exception 'rest_push_device_limit';
  end if;
  insert into public.rest_push_jobs(owner,device,revision,due_at,subscription,sound,state)
    values(p_owner,p_device,p_revision,
      case when p_delay is not null then clock_timestamp()+p_delay*interval '1 millisecond' end,
      case when p_delay is not null then p_subscription end,coalesce(p_sound,false),
      case when p_delay is null then 'idle' else 'pending' end)
  on conflict (owner,device) do update set
    revision=excluded.revision,due_at=excluded.due_at,subscription=excluded.subscription,
    sound=excluded.sound,state=excluded.state,claim_id=null,attempts=0,updated_at=clock_timestamp()
  where public.rest_push_jobs.revision < excluded.revision;
  return found or exists(select 1 from public.rest_push_jobs
    where owner=p_owner and device=p_device and revision=p_revision);
end;
$$;
revoke all on function public.replace_rest_push(uuid,uuid,bigint,integer,jsonb,boolean) from public,anon,authenticated;
grant execute on function public.replace_rest_push(uuid,uuid,bigint,integer,jsonb,boolean) to service_role;

create function public.claim_rest_push()
returns setof public.rest_push_jobs language plpgsql set search_path = '' as $$
begin
  update public.rest_push_jobs set state='idle',due_at=null,subscription=null,claim_id=null,updated_at=clock_timestamp()
    where state <> 'idle' and (due_at < clock_timestamp()-interval '45 seconds' or attempts >= 3);
  delete from public.rest_push_jobs where state='idle' and updated_at < clock_timestamp()-interval '2 days';
  return query
    with candidates as (
      select owner,device from public.rest_push_jobs
      where due_at <= clock_timestamp() and attempts < 3 and
        (state='pending' or (state='claimed' and updated_at < clock_timestamp()-interval '15 seconds'))
      order by due_at limit 12 for update skip locked
    )
    update public.rest_push_jobs j set state='claimed',claim_id=gen_random_uuid(),
      attempts=j.attempts+1,updated_at=clock_timestamp()
    from candidates c where j.owner=c.owner and j.device=c.device returning j.*;
end;
$$;
revoke all on function public.claim_rest_push() from public,anon,authenticated;
grant execute on function public.claim_rest_push() to service_role;

create function public.finish_rest_push(p_owner uuid,p_device uuid,p_revision bigint,p_claim uuid,p_retry boolean)
returns void language sql set search_path = '' as $$
  update public.rest_push_jobs
  set state=case when p_retry and attempts<3 then 'pending' else 'idle' end,
    due_at=case when p_retry and attempts<3 then due_at end,
    subscription=case when p_retry and attempts<3 then subscription end,
    claim_id=null,updated_at=clock_timestamp()
  where owner=p_owner and device=p_device and revision=p_revision and claim_id=p_claim;
$$;
revoke all on function public.finish_rest_push(uuid,uuid,bigint,uuid,boolean) from public,anon,authenticated;
grant execute on function public.finish_rest_push(uuid,uuid,bigint,uuid,boolean) to service_role;
