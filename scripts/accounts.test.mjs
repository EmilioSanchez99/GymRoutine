import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { localStack, localClient } from './local-stack.mjs';

test('cuatro cuentas privadas, autorización SQL y guardado atómico', async () => {
  const status = localStack();
  const create = () => localClient(status.API_URL, status.PUBLISHABLE_KEY || status.ANON_KEY);
  const accounts = JSON.parse(await readFile(process.env.GYMROUTINE_QA_ACCOUNTS, 'utf8'));
  assert.equal(accounts.length, 4);
  const anonymous = create();
  const signup = await anonymous.auth.signUp({ email: 'alta-' + randomUUID() + '@gymroutine.test', password: randomUUID() });
  assert.equal(signup.error?.code, 'signup_disabled');
  const clients = [];
  for (const account of accounts) {
    const client = create();
    const login = await client.auth.signInWithPassword(account);
    assert.ifError(login.error);
    const userId = login.data.user.id;
    const profile = await client.from('user_profiles').select('*').single();
    const prefs = await client.from('user_preferences').select('*').single();
    assert.ifError(profile.error);
    assert.ifError(prefs.error);
    assert.equal(profile.data.user_id, userId);
    assert.equal(prefs.data.profile_id, profile.data.id);
    clients.push({ client, profile: profile.data, prefs: prefs.data });
  }
  assert.equal(new Set(clients.map(c => c.profile.user_id)).size, 4);
  const [a, b] = clients;
  for (const table of ['user_profiles', 'user_preferences']) {
    const guest = await anonymous.from(table).select('*');
    assert.ok(guest.error || guest.data.length === 0);
    const other = await b.client.from(table).select('*').eq('user_id', a.profile.user_id);
    assert.ifError(other.error);
    assert.deepEqual(other.data, []);
    const field = table === 'user_profiles' ? { display_name: 'Prueba B' } : { weight_unit: 'lb' };
    assert.ok((await b.client.from(table).update(field).eq('user_id', a.profile.user_id)).error);
    assert.ok((await b.client.from(table).delete().eq('user_id', a.profile.user_id)).error);
  }
  assert.ok((await b.client.from('user_preferences').insert({
    user_id: b.profile.user_id, profile_id: a.profile.id,
  })).error);
  // Aislar la FK de los grants: la operación debe fallar incluso como administrador.
  const sql = `begin; do $$ begin
    update public.user_preferences set profile_id = '${a.profile.id}' where user_id = '${b.profile.user_id}';
    raise exception 'Falta validación de propietario';
    exception when foreign_key_violation then null; end $$; rollback;`;
  execFileSync('docker', ['exec', '-i', 'supabase_db_gymroutine', 'psql', '-U', 'postgres',
    '-d', 'postgres', '-v', 'ON_ERROR_STOP=1'], { input: sql });

  const args = { expected_version: a.profile.version, new_name: a.profile.display_name,
    new_goals: a.profile.goals, new_unit: a.prefs.weight_unit };
  assert.ok((await anonymous.rpc('save_account', args)).error);
  assert.ok((await a.client.rpc('save_account', { ...args, new_unit: 'inválida' })).error);
  assert.ifError((await a.client.rpc('save_account', args)).error);
  assert.equal((await a.client.rpc('save_account', args)).error?.code, '40001');
  const untouched = await b.client.from('user_profiles').select('*').single();
  assert.deepEqual(untouched.data, b.profile);
  for (const { client } of clients) assert.ifError((await client.auth.signOut({ scope: 'local' })).error);
});
