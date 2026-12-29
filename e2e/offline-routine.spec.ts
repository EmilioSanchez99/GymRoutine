import * as ui from './session-ui';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [a,b] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!,'utf8'));
async function login(page: Page, account: { email: string; password: string }) {
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Tu entrenamiento', exact: true })).toBeVisible();
}

test('fallo atómico, inicio offline, reanudación y cambio de cuenta', async ({ page, context }) => {
  await login(page,a);
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  await expect(page.locator('.routine-tile a').nth(1)).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function(...args) {
      if (this.name === 'outbox') {
        IDBObjectStore.prototype.add = add;
        throw new DOMException('Fallo de prueba','QuotaExceededError');
      }
      return add.apply(this,args);
    };
  });
  await page.locator('.routine-tile a').nth(1).click();await page.locator('.day-actions .cta').click();
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar');
  await page.reload();
  await page.locator('.day-actions .cta').click();
  await expect(page.locator('.overview:visible').last()).toContainText('Pendiente de sincronizar');
  await expect(page.locator('li')).toHaveCount(7);
  await ui.selectExercise(page,'Plancha lateral');
  await expect(page.locator('.signature')).toContainText('2 × 30–45 s por lado · 60 s');

  // Cambiar la fuente local tras iniciar prueba la independencia del snapshot.
  const counts = await page.evaluate(async () => {
    const owner = localStorage.getItem('gymroutine-last-account');
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const req = indexedDB.open('gymroutine-'+owner);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const names = ['sessions','snapshots','outbox'];
    const tx = db.transaction([...names,'catalog'],'readwrite');
    const countRequests = names.map(name => tx.objectStore(name).count());
    const catalog = tx.objectStore('catalog');
    const all = catalog.getAll();
    all.onsuccess = () => { for (const row of all.result) catalog.put({ ...row, name:'Catálogo modificado' }); };
    await new Promise<void>((resolve,reject) => { tx.oncomplete=()=>resolve(); tx.onabort=()=>reject(tx.error); });
    db.close();
    return countRequests.map(req => req.result);
  });
  expect(counts).toEqual([1,7,1]);

  await page.goto('/inicio');
  await page.getByRole('link',{name:'Continuar entrenamiento'}).click();
  await expect(page.getByText('Plancha lateral',{exact:true})).toBeVisible();
  await ui.minimize(page);
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  await page.getByRole('button',{name:'Cerrar sesión'}).click();
  await page.goto('/entrenamientos');
  await expect(page).toHaveURL(/\/acceso$/);
  await context.setOffline(false);
  await login(page,b);
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  await expect(page.locator('.routine-tile a').nth(1)).toBeVisible();
  await expect(page.locator('.active-session')).toHaveCount(0);
});

test('reintenta una descarga incompleta y evita dos sesiones desde pestañas simultáneas', async ({ page, context }) => {
  await page.addInitScript(() => {
    const request = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (String(input).includes('/rest/v1/routine_exercises?') && !sessionStorage.getItem('qa-retry'))
        return Promise.resolve(Response.json({message:'Fallo de bootstrap de prueba'}, {status:400}));
      return request(input, init);
    };
  });
  await login(page, a);
  await expect(page.getByRole('alert')).toContainText('No se pudo preparar');
  await page.evaluate(() => sessionStorage.setItem('qa-retry','1'));
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  const other = await context.newPage();
  await other.goto('/entrenamientos');
  const first = page.locator('.routine-tile a').nth(0);
  const second = other.locator('.routine-tile a').nth(2);
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  await Promise.all([first.click(),second.click()]);await Promise.all([page.locator('.day-actions .cta').evaluate(button => (button as HTMLButtonElement).click()),
    other.locator('.day-actions .cta').evaluate(button => (button as HTMLButtonElement).click())]);
  for (const tab of [page, other]) {
    await expect(tab.locator('.overview > .kicker')).toContainText('Sesión activa');
    await expect(tab.locator('.overview').last()).toContainText(/Pendiente de sincronizar|Sincronizado/);
  }
  const title = await page.locator('.active-session .overview > .kicker').textContent();
  await expect(other.locator('.active-session .overview > .kicker')).toHaveText(title!);
});
