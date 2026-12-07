-- Ejecutar solo después de desplegar la función y configurar Vault.
-- REST_PUSH_DISPATCH_SECRET y rest_push_dispatch_secret deben coincidir.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists supabase_vault with schema vault;

-- No invoca la Edge Function cuando no hay avisos vencidos. Se limpian tombstones
-- independientemente del tráfico; no hay una llamada HTTP por cada tick.
select cron.schedule('gymroutine-rest-push', '5 seconds', $job$
  delete from public.rest_push_jobs where state='idle' and updated_at<now()-interval '2 days';
  update public.rest_push_jobs set state='idle',due_at=null,subscription=null,claim_id=null,updated_at=now()
    where state<>'idle' and due_at<now()-interval '45 seconds';
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='rest_push_url'),
    headers := jsonb_build_object('Content-Type','application/json','x-rest-push-secret',
      (select decrypted_secret from vault.decrypted_secrets where name='rest_push_dispatch_secret')),
    body := '{}'::jsonb
  ) where exists (
    select 1 from public.rest_push_jobs where due_at<=now() and attempts<3 and
      (state='pending' or (state='claimed' and updated_at<now()-interval '15 seconds'))
  ) and exists(select 1 from vault.decrypted_secrets where name='rest_push_url')
    and exists(select 1 from vault.decrypted_secrets where name='rest_push_dispatch_secret');
$job$);

-- Limitar el crecimiento del registro de ejecuciones de la tarea de cinco segundos.
select cron.schedule('gymroutine-rest-push-log-cleanup', '17 * * * *', $job$
  delete from cron.job_run_details where jobid in (
    select jobid from cron.job where jobname in ('gymroutine-rest-push','gymroutine-rest-push-log-cleanup')
  ) and end_time < now()-interval '1 day';
$job$);

-- Rollback operativo:
-- select cron.unschedule('gymroutine-rest-push');
-- select cron.unschedule('gymroutine-rest-push-log-cleanup');
