import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { localClient, localStack } from '../scripts/local-stack.mjs';

test('dos invitaciones privadas, enlace caducado y rechazo de reutilización', async ({ page, request, browserName }) => {
  test.setTimeout(90000);
  const stack = localStack();
  const admin = localClient(stack.API_URL, stack.SERVICE_ROLE_KEY || stack.SECRET_KEY);
  const created: string[] = [];
  const mailbox = 'http://127.0.0.1:54324/api/v1';

  async function invite() {
    const email = 'invite-' + randomUUID() + '@gymroutine.test';
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email);
    if (error) throw error;
    created.push(data.user.id);
    let path = '';
    await expect.poll(async () => {
      const inbox = await (await request.get(mailbox + '/messages')).json();
      const letter = inbox.messages.find((m: { To: { Address: string }[] }) =>
        m.To.some(recipient => recipient.Address === email));
      if (!letter) return false;
      const content = await (await request.get(mailbox + '/message/' + letter.ID)).json();
      const href = content.HTML.match(/href="([^"]+)"/i)?.[1];
      if (!href) return false;
      const link = new URL(href);
      expect(link.origin).toBe('http://localhost:4200');
      expect(link.pathname).toBe('/activar');
      path = link.pathname + link.hash;
      return true;
    }).toBe(true);
    return { email, id: data.user.id, path };
  }

  try {
    const first = await invite();
    const second = await invite();
    for (const account of [first, second]) {
      const password = randomUUID();
      await page.goto(account.path);
      await expect(page.getByLabel('Nueva contraseña')).toBeVisible();
      await expect(page).toHaveURL(/\/activar$/);
      if (account === first) {
        for (const width of [360, 402, 430]) {
          await page.setViewportSize({ width, height: 874 });
          for (const theme of ['light', 'dark'] as const) {
            await page.emulateMedia({ colorScheme: theme });
            expect(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
            if (process.env.GYMROUTINE_SCREENSHOTS) {
              await page.screenshot({ path: process.env.GYMROUTINE_SCREENSHOTS + '/' + browserName + '-' + theme + '-' + width + '/invitacion.png' });
            }
          }
        }
      }
      await page.getByLabel('Nueva contraseña').fill(password);
      await page.getByRole('button', { name: 'Activar mi cuenta' }).click();
      await expect(page.getByRole('status')).toContainText('Cuenta activada');
      await page.getByRole('link', { name: 'Iniciar sesión' }).click();
      await page.getByLabel('Correo electrónico').fill(account.email);
      await page.getByLabel('Contraseña', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Entrar' }).click();
      await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
      await expect(page.getByText('Elige o crea una',{exact:false})).toBeVisible();
      await page.getByRole('link',{name:/Mis rutinas/}).click();
      await page.getByRole('button',{name:'Acciones de Gimnasio + escalada'}).click();
      await page.getByRole('button',{name:'Activar rutina',exact:true}).click();
      await page.getByRole('button',{name:'Acciones de Gimnasio + escalada'}).click();await expect(page.getByRole('button',{name:'Desactivar rutina',exact:true})).toBeVisible();
      await page.getByRole('button',{name:'Cerrar acciones'}).click();
      await page.getByRole('link',{name:'← Plan'}).click();
      await expect(page.locator('.routine-tile')).toHaveCount(3);
      const client = localClient(stack.API_URL, stack.PUBLISHABLE_KEY || stack.ANON_KEY);
      const login = await client.auth.signInWithPassword({ email: account.email, password });
      if (login.error) throw login.error;
      const profiles = await client.from('user_profiles').select('user_id');
      expect(profiles.error).toBeNull();
      expect(profiles.data).toEqual([{ user_id: account.id }]);
      await page.getByRole('link', { name: 'Perfil', exact: true }).click();
      await page.getByRole('button', { name: 'Cerrar sesión' }).click();
      await expect(page).toHaveURL(/\/acceso$/);await page.getByLabel('Correo electrónico').waitFor();await page.waitForLoadState('domcontentloaded');
    }

    const expired = await invite();
    // Envejecer únicamente el envío de la identidad efímera creada para este caso.
    execFileSync('docker', ['exec', 'supabase_db_gymroutine', 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c',
      "update auth.users set confirmation_sent_at = now() - interval '7 days' where id = '" + expired.id + "'"]);
    for (const account of [first, expired]) {
      await page.goto(account.path);
      await page.getByLabel('Nueva contraseña').fill(randomUUID());
      await page.getByRole('button', { name: 'Activar mi cuenta' }).click();
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByRole('navigation')).toHaveCount(0);
    }
  } finally {
    for (const id of created) {
      const result = await admin.auth.admin.deleteUser(id);
      if (result.error) throw result.error;
    }
  }
});
