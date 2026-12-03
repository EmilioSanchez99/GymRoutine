import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { localStack, localClient } from './local-stack.mjs';

test('rutinas privadas, recibo idempotente, conflicto y rollback de activación', async () => {
  const stack = localStack(),
    accounts = JSON.parse(await readFile(process.env.GYMROUTINE_QA_ACCOUNTS, 'utf8'));
  const sessions = [];
  for (const account of accounts.slice(0, 2)) {
    const client = localClient(stack.API_URL, stack.PUBLISHABLE_KEY || stack.ANON_KEY);
    const { data, error } = await client.auth.signInWithPassword(account);
    assert.ifError(error);
    sessions.push({ client, owner: data.user.id });
  }
  const [a, b] = sessions,
    id = randomUUID(),
    exercise = {
      id,
      name: 'Prueba privada',
      muscles: 'Core',
      technique: '',
      common_errors: '',
      weight_convention: 'bodyweight',
      source_page: null,
      source_position: null,
      catalog_details: { personal: true, muscle_group: 'Core', measure: 'seconds' },
    };
  const item = {
    id,
    version: 1,
    operation: randomUUID(),
    value: { kind: 'exercise', exercise, archived: false },
  };
  const push = (c, ...changes) => c.rpc('write_routine_batch', { changes });
  const bad = {
    id: a.owner,
    version: 1,
    operation: randomUUID(),
    value: { kind: 'active', selected: randomUUID() },
  };
  assert.ok((await push(a.client, item, bad)).error);
  assert.equal((await a.client.from('routine_changes').select('seq').eq('entity', id)).data.length, 0);
  assert.ifError((await push(a.client, item)).error);
  assert.ifError((await push(a.client, item)).error);
  assert.equal((await a.client.from('routine_changes').select('seq').eq('entity', id)).data.length, 1);
  assert.equal((await push(a.client, { ...item, operation: randomUUID() })).error.code, '40001');
  assert.equal((await b.client.from('routine_changes').select('*').eq('owner', a.owner)).data.length, 0);
  const program = randomUUID(),
    day = randomUUID(),
    entry = randomUUID();
  const definition = {
    id: program,
    name: 'Test',
    description: '',
    goal: '',
    week: [],
    days: [
      {
        id: day,
        routine_id: program,
        user_id: b.owner,
        name: 'Día',
        position: 1,
        entries: [
          {
            id: entry,
            user_id: b.owner,
            day_id: day,
            exercise_id: id,
            min_reps: null,
            max_reps: null,
            min_seconds: 15,
            max_seconds: 15,
            min_sets: 1,
            max_sets: 1,
            min_rest: 0,
            max_rest: 0,
          },
        ],
      },
    ],
  };
  assert.ok(
    (
      await push(b.client, {
        id: program,
        version: 1,
        operation: randomUUID(),
        value: { kind: 'program', program: definition, archived: false },
      })
    ).error,
  );
  assert.equal((await a.client.from('exercises').select('id').eq('id', id)).data.length, 0);
});
