import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { localStack, localClient } from './local-stack.mjs';

const status = localStack();
const key = status.PUBLISHABLE_KEY || status.ANON_KEY;
if (!key) throw new Error('Falta la clave pública local.');
await writeFile('public/local-config.json', JSON.stringify({ url: status.API_URL, key }));
const admin = localClient(status.API_URL, status.SERVICE_ROLE_KEY || status.SECRET_KEY);
await mkdir('.local', { recursive: true });
const file = '.local/test-accounts.json';
let accounts;
try {
  accounts = JSON.parse(await readFile(file, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  accounts = Array.from({ length: 4 }, (_, i) => ({
    email: 'persona' + (i + 1) + '@gymroutine.test',
    password: randomBytes(24).toString('base64url'),
  }));
  await writeFile(file, JSON.stringify(accounts, null, 2), { flag: 'wx', mode: 0o600 });
}
const { data, error } = await admin.auth.admin.listUsers();
if (error) throw error;
for (const account of accounts) {
  if (data.users.some(user => user.email === account.email)) continue;
  const { error } = await admin.auth.admin.createUser({ ...account, email_confirm: true });
  if (error) throw error;
}
console.log('Configuración pública preparada. Credenciales de prueba en .local/test-accounts.json.');
