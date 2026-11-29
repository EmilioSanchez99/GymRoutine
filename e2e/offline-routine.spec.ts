import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [a,b] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!,'utf8'));
async function login(page: Page, account: { email: string; password: string }) {
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Inicio', exact: true })).toBeVisible();
}

test('fallo atómico, inicio offline, reanudación y cambio de cuenta', async ({ page, context }) => {
  await login(page,a);
  await page.getByRole('link',{name:'Ver entrenamientos'}).click();
  await expect(page.getByRole('button',{name:'Iniciar día 2'})).toBeVisible();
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
  await page.getByRole('button',{name:'Iniciar día 2'}).click();
  await expect(page.getByRole('alert')).toContainText('No se pudo guardar');
  await page.reload();
  await page.getByRole('button',{name:'Iniciar día 2'}).click();
  await expect(page.getByText('Sesión activa · Pendiente de sincronizar')).toBeVisible();
  await expect(page.locator('li')).toHaveCount(7);
  await expect(page.getByText('2 × 30–45 s por lado · Descanso 60 s')).toBeVisible();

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
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  await page.getByRole('button',{name:'Cerrar sesión'}).click();
  await page.goto('/entrenamientos');
  await expect(page).toHaveURL(/\/acceso$/);
  await context.setOffline(false);
  await login(page,b);
  await page.getByRole('link',{name:'Ver entrenamientos'}).click();
  await expect(page.getByRole('button',{name:'Iniciar día 2'})).toBeVisible();
  await expect(page.getByText('Sesión activa · Pendiente de sincronizar')).toHaveCount(0);
});

test('reintenta una descarga incompleta y evita dos sesiones desde pestañas simultáneas', async ({ page, context }) => {
  await context.route('**/rest/v1/routine_exercises?*', route => route.fulfill({
    status: 400, contentType: 'application/json', body: JSON.stringify({ message: 'Fallo de bootstrap de prueba' }),
  }));
  await login(page, a);
  await expect(page.getByRole('alert')).toContainText('No se pudo preparar');
  await context.unroute('**/rest/v1/routine_exercises?*');
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await page.getByRole('link', { name: 'Ver entrenamientos' }).click();
  const other = await context.newPage();
  await other.goto('/entrenamientos');
  const first = page.getByRole('button', { name: 'Iniciar día 1' });
  const second = other.getByRole('button', { name: 'Iniciar día 3' });
  await expect(first).toBeVisible();
  await expect(second).toBeVisible();
  await Promise.all([first.evaluate(button => (button as HTMLButtonElement).click()),
    second.evaluate(button => (button as HTMLButtonElement).click())]);
  for (const tab of [page, other]) {
    await expect(tab.getByText('Sesión activa · Pendiente de sincronizar')).toBeVisible();
  }
  const title = await page.getByRole('heading', { level: 2 }).innerText();
  await expect(other.getByRole('heading', { level: 2 })).toHaveText(title);
});
