import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { localStack, localClient } from '../scripts/local-stack.mjs';

const accounts = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8')) as { email: string; password: string }[];

test('el cierre de sesión bloquea las dos pestañas y la ruta privada anterior', async ({ page, context }) => {
  await page.goto('/perfil');
  await expect(page).toHaveURL(/\/acceso$/);
  await page.getByLabel('Correo electrónico').fill(accounts[1].email);
  await page.getByLabel('Contraseña', { exact: true }).fill(accounts[1].password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Perfil', exact: true }).click();
  const save = page.getByRole('button', { name: 'Guardar perfil' });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.locator('form').getByRole('status')).toHaveText('Perfil guardado.');
  const other = await context.newPage();
  await other.goto('/perfil');
  await expect(other.getByRole('button', { name: 'Guardar perfil' })).toBeEnabled();
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page).toHaveURL(/\/acceso$/);
  await expect(other).toHaveURL(/\/acceso$/);
  await page.goBack();
  await expect(page.getByRole('navigation')).toHaveCount(0);
});

test('recupera la contraseña con el código enviado al buzón local', async ({ page, request }) => {
  const account = accounts[3];
  const mailbox = 'http://127.0.0.1:54324/api/v1';
  const previous = await (await request.get(mailbox + '/messages')).json();
  const seen = new Set(previous.messages.map((item: { ID: string }) => item.ID));
  const status = localStack();
  const admin = localClient(status.API_URL, status.SERVICE_ROLE_KEY || status.SECRET_KEY);
  const { data } = await admin.auth.admin.listUsers();
  const target = data.users.find((user: { email: string }) => user.email === account.email);
  if (!target) throw new Error('Cuenta local de prueba ausente.');
  const temporary = randomUUID();
  try {
    await page.goto('/recuperar');
    await page.getByLabel('Correo electrónico').fill(account.email);
    await page.getByRole('button', { name: 'Enviar código' }).click();
    let token = '';
    await expect.poll(async () => {
      const inbox = await (await request.get(mailbox + '/messages')).json();
      const message = inbox.messages.find((m: { ID: string; To: { Address: string }[] }) =>
        !seen.has(m.ID) && m.To.some(recipient => recipient.Address === account.email));
      if (!message) return false;
      const content = await (await request.get(mailbox + '/message/' + message.ID)).json();
      token = content.Text.match(/\b\d{6,10}\b/)?.[0] ?? '';
      return Boolean(token);
    }).toBe(true);
    await page.getByLabel('Código del correo').fill(token);
    await page.getByLabel('Nueva contraseña').fill(temporary);
    await page.getByRole('button', { name: 'Cambiar contraseña' }).click();
    await expect(page).toHaveURL(/\/acceso$/);
    await page.getByLabel('Correo electrónico').fill(account.email);
    await page.getByLabel('Contraseña', { exact: true }).fill(temporary);
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/inicio$/);
  } finally {
    const result = await admin.auth.admin.updateUserById(target.id, { password: account.password });
    if (result.error) throw result.error;
  }
});
