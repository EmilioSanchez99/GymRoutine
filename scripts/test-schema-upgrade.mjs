import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';

// El clúster temporal no tiene red, puertos ni volúmenes de la instalación habitual.
const docker = (...args) =>
  execFileSync('docker', args, { encoding: 'utf8' }).trim();
const image = docker(
  'inspect',
  '--format',
  '{{.Image}}',
  'supabase_db_gymroutine',
);
assert.match(image, /^sha256:[0-9a-f]{64}$/);
const migrations = readdirSync('supabase/migrations')
  .filter((name) => name.endsWith('.sql'))
  .sort();
const load = (name) => readFileSync('supabase/migrations/' + name, 'utf8');
const catalogMigration = '20261202000100_exercise_catalog.sql';
const upgrade = migrations.indexOf(catalogMigration);
assert.ok(upgrade > 0);
const initialize = `
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
  select current_setting('qa.uid', true)::uuid
$$;
`;
const active = String.raw`
insert into auth.users values(gen_random_uuid()) returning id as owner \gset
select set_config('qa.uid', :'owner', false);
select r.id as entry,r.day_id as day,r.exercise_id as exercise,d.routine_id as routine
from public.routine_exercises r join public.routine_days d on d.id=r.day_id where r.user_id=:'owner' limit 1 \gset
select gen_random_uuid() as sid,gen_random_uuid() as start,gen_random_uuid() as snap,gen_random_uuid() as child \gset
select public.push_workout(jsonb_build_object('protocol',1,'kind','start_session','id',:'start','entityId',:'sid','userId',:'owner',
 'payload',jsonb_build_object('session',jsonb_build_object('id',:'sid','status','active','dayId',:'day','routineId',:'routine','userId',:'owner'),
 'exercises',jsonb_build_array(jsonb_build_object('id',:'snap','sessionId',:'sid','plannedEntryId',:'entry','exercise_id',:'exercise')))));
create temporary table previous as table public.workout_feed;
create temporary table guide as table public.exercises;
create temporary table plan_before as table public.routine_exercises;
create temporary table photos_before as table public.exercise_photos;
create temporary table pending as select jsonb_build_object('protocol',1,'id',gen_random_uuid(),'userId',:'owner','entityId',:'child','dependsOn',:'start','kind','add_set',
 'payload',jsonb_build_object('sessionId',:'sid','set',jsonb_build_object('id',:'child','snapshotId',:'snap','sessionId',:'sid','exerciseId',:'exercise','drops','[]'::jsonb,'reps',9))) as op;
`;
const verify = `
do $$ begin
 if (select count(*) from public.routine_changes where value->>'kind'='active' and entity=owner and value->>'selected'=(select id::text from public.routines where user_id=owner))<>1 then raise exception 'Activación inicial incorrecta'; end if;
 if (select count(*) from public.exercises) <> 131 then raise exception 'Catálogo incompleto'; end if;
 if (select count(distinct lower(name)) from public.exercises) <> 131 then raise exception 'Nombres duplicados'; end if;
 if exists(table guide except select id,name,muscles,technique,common_errors,weight_convention,source_page,source_position
   from public.exercises) then raise exception 'Ficha histórica modificada'; end if;
 if exists(table plan_before except table public.routine_exercises)
   or exists(table public.routine_exercises except table plan_before) then raise exception 'Plan modificado'; end if;
 if exists(table photos_before except table public.exercise_photos) then raise exception 'Imagen modificada'; end if;
 if exists(table previous except table public.workout_feed) then raise exception 'Changed history'; end if;
 if (select public.push_workout(op) from pending) <> 2 then raise exception 'Missing child'; end if;
 if (select public.push_workout(op) from pending) <> 2 then raise exception 'Missing receipt'; end if;
 if (select count(*) from public.workout_feed) <> 2 then raise exception 'Duplicate operation'; end if;
end $$;
`;
execFileSync(
  'docker',
  [
    'run',
    '--rm',
    '--pull=never',
    '--network',
    'none',
    '--user',
    'postgres',
    '-i',
    '--entrypoint',
    'sh',
    image,
    '-ec',
    'export PATH="$(pg_config --bindir):$PATH"; initdb -D /tmp/qa-pg -A trust >/dev/null; pg_ctl -D /tmp/qa-pg -o "-k /tmp -c listen_addresses= -c shared_preload_libraries=" -l /tmp/qa-pg.log -w start >/dev/null; psql -h /tmp -U postgres -X -v ON_ERROR_STOP=1 -q >/dev/null',
  ],
  {
    input: [
      initialize,
      ...migrations.slice(0, upgrade).map(load),
      active,
      ...migrations.slice(upgrade).map(load),
      verify,
    ].join('\n'),
    maxBuffer: 16 * 1024 * 1024,
  },
);
console.log(
  'PostgreSQL aislado: rutina original activa, sesión intacta y operación pendiente aplicada una vez hasta ' +
    migrations.at(-1),
);
