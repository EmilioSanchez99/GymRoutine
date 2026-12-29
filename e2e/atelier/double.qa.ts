import * as ui from '../session-ui';
import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

test('T03 · doble activación offline conserva una sesión y una confirmación', async ({page,context}) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[23];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  const start = page.locator('.routine-tile a').nth(0);
  await expect(start).toBeVisible();
  await context.setOffline(true);
  const twice = (button:HTMLButtonElement) => { button.click(); button.click(); };
  await start.click();await page.locator('.day-actions .cta').evaluate(twice);
  const read = () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const req = indexedDB.open('gymroutine-' + localStorage.getItem('gymroutine-last-account'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      return await Promise.all(['sessions','sets','outbox'].map(table => new Promise<string[]>((resolve,reject) => {
        const req = db.transaction(table).objectStore(table).getAllKeys();
        req.onsuccess = () => resolve(req.result.map(String));
        req.onerror = () => reject(req.error);
      })));
    } finally { db.close(); }
  });
  await expect(page.locator('.active-session')).toBeVisible();
  const initial = await read();
  expect(initial.map(x=>x.length)).toEqual([1,0,1]);
  const form=await ui.register(page,'Extensión de cuádriceps');
  await form.getByLabel('Peso (kg)',{exact:true}).fill('0');
  await form.getByLabel('Repeticiones',{exact:true}).fill('10');
  // Contar la confirmación solo tras el commit de ambas ediciones.
  await expect.poll(async () => (await read())[2].length).toBe(4);
  const before = await read();
  await form.getByRole('button',{name:'Completar serie'}).evaluate(twice);
  await expect(form.locator('.tabs button[aria-current]')).toContainText('02');
  await ui.committed(page);
  const after = await read();
  const actions = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const req = indexedDB.open('gymroutine-' + localStorage.getItem('gymroutine-last-account'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      return await new Promise<{kind:string; id:string}[]>((resolve,reject) => {
        const req = db.transaction('outbox').objectStore('outbox').getAll();
        req.onsuccess = () => resolve(req.result.map(({kind,id})=>({kind,id})));
        req.onerror = () => reject(req.error);
      });
    } finally { db.close(); }
  });
  const added = actions.filter(op => !before[2].includes(op.id));
  console.log('T03', JSON.stringify({sessions:after[0].length,sets:after[1].length,before:before[2].length,
    after:after[2].length,added:added.map(op=>op.kind),unique:new Set(added.map(op=>op.id)).size}));
  expect(after[0]).toEqual(initial[0]);
  expect(after[1]).toHaveLength(2);
  expect(after[2]).toHaveLength(before[2].length + 2);
  for (const id of after.flat()) expect(id).toMatch(/^[a-f0-9-]{36}$/i);
  expect(added.map(op=>op.kind).sort()).toEqual(['add_set','toggle_set']);
  expect(new Set(added.map(op=>op.id)).size).toBe(2);
  await ui.options(page);
  const undo = form.getByRole('button',{name:'Marcar como pendiente'});
  await undo.evaluate(twice);
  const complete = form.getByRole('button',{name:'Completar serie'});
  await expect(complete).toBeEnabled();
  const baseline = await read();
  expect(baseline[2]).toHaveLength(after[2].length + 1);
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function(...args) {
      if (this.name === 'outbox') {
        IDBObjectStore.prototype.add = original;
        throw new DOMException('Cuota de prueba','QuotaExceededError');
      }
      return original.apply(this,args);
    };
  });
  await page.waitForTimeout(500);
  await complete.evaluate(twice);
  await expect(form.locator('p[role=status]')).toContainText('No se pudo guardar');
  await expect(complete).toBeEnabled();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('0');
  await expect(form.getByLabel('Repeticiones',{exact:true})).toHaveValue('10');
  expect(await read()).toEqual(baseline);
  // El reintento es una activación nueva, fuera de la protección táctil de 450 ms.
  await page.waitForTimeout(500);
  await complete.click();
  await ui.committed(page);
  await ui.options(page);
  await expect(undo).toBeEnabled();
  const retried = await read();
  expect(retried[0]).toEqual(initial[0]);
  expect(retried[1]).toEqual(after[1]);
  expect(retried[2]).toHaveLength(baseline[2].length + 1);
  console.log('T07 rollback íntegro y reintento único',baseline[2].length,retried[2].length);
});
