import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { localStack, localClient } from './local-stack.mjs';

// Oráculo independiente de las tablas de las páginas 3–5 de la guía.
const days = [
  ['3/6-10/120-180','3/8-12/120-180','2/8-12/120','2/8-12/120','2/10-15/90','2/12-20/60-90','2/10-15/60-90'],
  ['3/8-12/pierna/120','2/8-10/120','3/10-15/90','2/8-12/120','3/12-20/60-90','3/10-15/60-90','2/30-45s/lado/60'],
  ['3/8-12/120','2/10-12/120','2/12-20/60-90','2/12-20/90','2/10-12/120','2/10-15/90','1-2/10-15/90','2/12-15/brazo/60','2/10-15/60'],
];
const range = (min,max) => min === max ? String(min) : min + '-' + max;

test('plantilla de 23 posiciones, calendario y copia privada por cuenta', async () => {
  const status = localStack();
  const accounts = JSON.parse(await readFile(process.env.GYMROUTINE_QA_ACCOUNTS, 'utf8'));
  const client = localClient(status.API_URL, status.PUBLISHABLE_KEY || status.ANON_KEY);
  for (const table of ['exercises','routines','routine_days','routine_exercises','weekly_plan']) {
    const guest = await client.from(table).select('*');
    assert.ok(guest.error || guest.data.length === 0);
  }
  const ids = new Set();
  for (const account of accounts) {
    const login = await client.auth.signInWithPassword(account);
    assert.ifError(login.error);
    const owner = login.data.user.id;
    const { data: routine, error } = await client.from('routines').select('*').single();
    assert.ifError(error);
    assert.equal(routine.user_id, owner);
    assert.ok(!ids.has(routine.id));
    ids.add(routine.id);
    const { data: plan } = await client.from('routine_days').select('*').order('position').throwOnError();
    const { data: entries } = await client.from('routine_exercises').select('*, exercises(*)').order('position').throwOnError();
    assert.equal(plan.length,3);
    assert.equal(entries.length,23);
    for (const [index, day] of plan.entries()) {
      assert.equal(day.routine_id,routine.id);
      const actual = entries.filter(e => e.day_id === day.id).map((e, i) => {
        assert.equal(e.position, i + 1);
        assert.equal(e.user_id, owner);
        assert.equal(e.exercises.source_position, e.position);
        assert.ok(e.exercises.technique && e.exercises.muscles && e.exercises.common_errors);
        return [range(e.min_sets,e.max_sets), e.min_seconds ? range(e.min_seconds,e.max_seconds)+'s' : range(e.min_reps,e.max_reps),
          e.per_side, range(e.min_rest,e.max_rest)].filter(Boolean).join('/');
      });
      assert.deepEqual(actual,days[index]);
    }
    const { data: week } = await client.from('weekly_plan').select('*').order('weekday').order('position').throwOnError();
    assert.deepEqual(week.map(s => [s.weekday,s.activity,s.detail,s.day_id]), [
      [1,'gym','',plan[0].id],[1,'climbing','Técnica suave',null],[2,'climbing','Intensa',null],
      [3,'gym','',plan[1].id],[4,'climbing','Intensa',null],[5,'gym','',plan[2].id],[6,'climbing','Moderada',null],[7,'rest','',null],
    ]);
    // El reaprovisionamiento conserva incluso una edición posterior de la copia privada.
    const sql = `begin; update public.routine_days set name='Edición de prueba' where id='${plan[0].id}';
      select public.seed_routine_v1('${owner}');
      do $$ begin
        if not exists(select 1 from public.routine_days where id='${plan[0].id}' and name='Edición de prueba')
          or (select count(*) from public.routine_exercises where user_id='${owner}') <> 23
          then raise exception 'La plantilla ha sobrescrito la planificación'; end if;
      end $$; rollback;`;
    execFileSync('docker',['exec','-i','supabase_db_gymroutine','psql','-U','postgres','-v','ON_ERROR_STOP=1'],{ input:sql });
  }
});
