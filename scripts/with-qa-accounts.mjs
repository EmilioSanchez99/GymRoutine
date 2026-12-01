import { mkdtemp, writeFile, rm, rmdir } from 'node:fs/promises';
import { randomBytes, randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { localClient, localStack } from './local-stack.mjs';

const suites = {
  accounts: ['--test', 'scripts/accounts.test.mjs'],
  routines: ['--test', 'scripts/routines.test.mjs','scripts/training.test.mjs'],
  browser: [createRequire(import.meta.url).resolve('@playwright/test/cli'), 'test', ...process.argv.slice(3)],
};
const args = suites[process.argv[2]];
if (!args) throw new Error('Suite de pruebas desconocida.');
const status = localStack();
const admin = localClient(status.API_URL, status.SERVICE_ROLE_KEY || status.SECRET_KEY);
const directory = await mkdtemp(join(tmpdir(), 'gymroutine-qa-'));
const path = join(directory, 'accounts.json');
const created = [];
try {
  const accounts = [];
  for (let i = 0; i < (process.argv[2] === 'browser' ? 16 : 4); i++) {
    const account = { email: 'qa-' + randomUUID() + '@gymroutine.test', password: randomBytes(24).toString('base64url') };
    const result = await admin.auth.admin.createUser({ ...account, email_confirm: true });
    if (result.error) throw result.error;
    created.push(result.data.user.id);
    accounts.push(account);
  }
  await writeFile(path, JSON.stringify(accounts), { mode: 0o600 });
  const result = spawnSync(process.execPath, args, { stdio: 'inherit', env: { ...process.env, GYMROUTINE_QA_ACCOUNTS: path } });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  const errors = [];
  for (const id of created) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (!error || error.status === 404) break;
      if (attempt === 2 || (error.status && error.status < 500)) {
        errors.push(error);
        break;
      }
      await delay(500 * (attempt + 1));
    }
  }
  await rm(path, { force: true });
  await rmdir(directory);
  if (errors.length) throw new AggregateError(errors,'No se pudieron limpiar todas las cuentas temporales.');
}
