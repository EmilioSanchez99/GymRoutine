-- Mantener seq y operation_id permite avanzar desde cualquier cursor sin reconstruir datos.
create or replace function public.redact_cancelled_workout() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.operation->>'kind'='finish_session' and
     new.operation#>>'{payload,session,status}'='cancelled' then
    update public.workout_feed set operation=jsonb_build_object(
      'protocol',2,'kind','finish_session','userId',new.owner,'sessionId',new.session_id)
    where owner=new.owner and session_id=new.session_id;
  end if;
  return new;
end $$;
revoke all on function public.redact_cancelled_workout() from public,anon,authenticated;
drop trigger if exists redact_cancelled_workout on public.workout_feed;
create trigger redact_cancelled_workout after insert on public.workout_feed
for each row execute function public.redact_cancelled_workout();

create or replace function public.erase_workout(target uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  last_op jsonb;
  n bigint;
begin
  if uid is null or target is null then raise exception 'Acceso denegado' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
  select operation into last_op from public.workout_feed
    where owner=uid and session_id=target order by seq desc limit 1;
  if last_op->>'kind' is distinct from 'finish_session' then
    raise exception 'Sesión no disponible' using errcode='42501';
  end if;
  if last_op->>'protocol'='2' then return true; end if;
  if coalesce(last_op#>>'{payload,session,status}','') not in ('completed','incomplete','cancelled')
     or last_op#>>'{payload,session,userId}' is distinct from uid::text
     or last_op#>>'{payload,session,id}' is distinct from target::text then
    raise exception 'Cierre inválido';
  end if;
  select coalesce(max(seq),0)+1 into n from public.workout_feed where owner=uid;
  insert into public.workout_feed(owner,seq,operation_id,session_id,operation)
    values(uid,n,gen_random_uuid(),target,jsonb_build_object('kind','finish_session','entityId',target,
      'payload',jsonb_build_object('session',jsonb_build_object('status','cancelled'))));
  return true;
end $$;
revoke all on function public.erase_workout(uuid) from public,anon;
grant execute on function public.erase_workout(uuid) to authenticated;

-- Un nuevo recibo también informa a los dispositivos que ya leyeron el cierre anterior.
do $$
declare r record;
begin
  for r in select owner,session_id from public.workout_feed
    group by owner,session_id
    having count(*) filter(where operation->>'kind'='finish_session')=1
      and count(*) filter(where operation->>'kind'='start_session')=1
      and max(seq)=max(seq) filter(where operation->>'kind'='finish_session'
        and operation#>>'{payload,session,status}'='cancelled'
        and operation#>>'{payload,session,id}'=session_id::text
        and operation#>>'{payload,session,userId}'=owner::text)
    order by owner,session_id
  loop
    perform pg_advisory_xact_lock(hashtextextended(r.owner::text,0));
    insert into public.workout_feed(owner,seq,operation_id,session_id,operation)
      select r.owner,coalesce(max(seq),0)+1,gen_random_uuid(),r.session_id,
        jsonb_build_object('kind','finish_session','entityId',r.session_id,
          'payload',jsonb_build_object('session',jsonb_build_object('status','cancelled')))
      from public.workout_feed where owner=r.owner
      having (select operation#>>'{payload,session,status}' from public.workout_feed
        where owner=r.owner and session_id=r.session_id order by seq desc limit 1)='cancelled';
  end loop;
end $$;
