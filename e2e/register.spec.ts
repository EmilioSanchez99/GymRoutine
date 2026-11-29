import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [account] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'));
async function enter(page: Page) {
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('link',{name:'Ver entrenamientos'}).click();
}
async function openExercise(page: Page, name: string) {
  const summary = page.locator('summary').filter({has:page.getByText(name,{exact:true})});
  await summary.click();
  return summary.locator('..');
}

test('registra, edita y recupera un Drop-Set offline y reutiliza la referencia solo por elección', async ({ page, context }) => {
  await enter(page);
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  let exercise = await openExercise(page,'Extensión de cuádriceps');
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  let form = exercise.locator('form');
  await form.getByLabel('Máquina utilizada').fill('M1');
  await form.getByLabel('Peso (kg)',{exact:true}).fill('52,5');
  await form.getByLabel('Repeticiones',{exact:true}).fill('10');
  await form.getByRole('button',{name:'Completar serie'}).click();
  await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await form.getByRole('button',{name:'Desmarcar serie'}).click();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.locator('fieldset').getByLabel('Peso (kg)').fill('40');
  await form.locator('fieldset').getByLabel('Repeticiones').fill('8');
  await form.getByRole('button',{name:'Completar descarga 1'}).click();
  await form.getByRole('button',{name:'Desmarcar descarga 1'}).click();
  await expect(form.getByRole('button',{name:'Completar descarga 1'})).toBeVisible();
  await form.getByRole('button',{name:'Completar serie'}).click();
  await expect(form.getByText(/Volumen externo: 845 kg/)).toBeVisible();
  await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await page.reload();
  exercise = await openExercise(page,'Extensión de cuádriceps');
  form = exercise.locator('form');
  await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.getByRole('button',{name:'Eliminar descarga 2'}).click();
  await expect(form.locator('fieldset')).toHaveCount(1);
  await form.getByRole('button',{name:'Completar serie'}).click();
  await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByRole('button',{name:/Incompleta/}).click();
  await expect(page.getByText(/Volumen externo: 845 kg/)).toBeVisible();
  await expect(page.getByText(/Descarga 1 · 40 kg × 8 reps/)).toBeVisible();
  await page.getByRole('link',{name:'Entrenamientos',exact:true}).click();
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  exercise = await openExercise(page,'Extensión de cuádriceps');
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  form = exercise.locator('form');
  await form.getByLabel('Máquina utilizada').fill('M1');
  await expect(form.getByRole('button',{name:'Usar valores anteriores'})).toBeVisible();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('');
  await form.getByRole('button',{name:'Usar valores anteriores'}).click();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('52.5');
  await expect(form.getByRole('button',{name:'Completar serie'})).toBeVisible();
  await form.getByRole('button',{name:'Eliminar serie'}).click();
  await form.getByRole('button',{name:'Confirmar eliminación'}).click();
  await expect(form).toHaveCount(0);
});

test('registra segundos por lado y conserva el estado de cierre elegido', async ({ page }) => {
  await enter(page);
  await page.getByRole('button',{name:'Iniciar día 2'}).click();
  const exercise = await openExercise(page,'Plancha lateral');
  for (const [index, side] of ['izquierdo','derecho'].entries()) {
    await exercise.getByRole('button',{name:'Añadir serie'}).click();
    await expect(exercise.locator('form')).toHaveCount(index + 1);
    const form = exercise.locator('form').nth(index);
    await form.getByRole('combobox',{name:'Lado',exact:true}).selectOption(side);
    await form.getByLabel('Segundos').fill('35');
    await form.getByRole('button',{name:'Completar serie'}).click();
    await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  }
  await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();
  await page.getByLabel('Estado de cierre').selectOption('completed');
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await expect(page.getByRole('alert')).toContainText('Quedan series objetivo');
  await page.getByLabel('Estado de cierre').selectOption('cancelled');
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByRole('button',{name:/Cancelada/}).click();
  await expect(page.getByText(/Sin carga registrada × 35 s/)).toHaveCount(2);
});

test('actualiza una base F1.3 con sesión y cola pendientes y revierte una escritura fallida', async ({ page, browser }) => {
  await enter(page);
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  await expect(page.getByText('Sesión activa · Pendiente de sincronizar')).toBeVisible();
  const backup = await page.evaluate(async () => {
    const name = 'gymroutine-' + localStorage.getItem('gymroutine-last-account');
    const db = await new Promise<IDBDatabase>(resolve => {
      const req = indexedDB.open(name);
      req.onsuccess = () => resolve(req.result);
    });
    const names = ['routines','days','entries','catalog','week','sessions','snapshots','outbox','meta'];
    const tx = db.transaction(names);
    const tables = await Promise.all(names.map(async name => {
      const store = tx.objectStore(name);
      const key = store.keyPath!;
      const indexes = Array.from(store.indexNames, idx => ({name:idx,key:store.index(idx).keyPath}));
      const rows = await new Promise<object[]>(resolve => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
      });
      return {name,key,indexes,rows};
    }));
    db.close();
    return {name,tables};
  });
  const upgraded = await browser.newContext({baseURL:'http://127.0.0.1:4173'});
  try {
    const next = await upgraded.newPage();
    await next.goto('/acceso');
    await next.evaluate(async backup => {
      const db = await new Promise<IDBDatabase>((resolve,reject) => {
        const req = indexedDB.open(backup.name,10); // Dexie version(1).
        req.onupgradeneeded = () => {
          for (const table of backup.tables) {
            const store = req.result.createObjectStore(table.name,{keyPath:table.key});
            for (const idx of table.indexes) store.createIndex(idx.name,idx.key);
            for (const row of table.rows) store.add(row);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      db.close();
    }, backup);
    await next.getByLabel('Correo electrónico').fill(account.email);
    await next.getByLabel('Contraseña',{exact:true}).fill(account.password);
    await next.getByRole('button',{name:'Entrar'}).click();
    await next.getByRole('link',{name:'Continuar entrenamiento'}).click();
    const exercise = await openExercise(next,'Prensa de piernas');
    await next.evaluate(() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function(...args) {
        if(this.name === 'outbox') {
          IDBObjectStore.prototype.add = add;
          throw new DOMException('Fallo de prueba','QuotaExceededError');
        }
        return add.apply(this,args);
      };
    });
    await exercise.getByRole('button',{name:'Añadir serie'}).click();
    await expect(next.getByRole('alert')).toContainText('No se pudo guardar');
    await expect(exercise.locator('form')).toHaveCount(0);
    await next.getByRole('button',{name:'Reintentar'}).click();
    await expect(exercise.locator('form')).toHaveCount(1);
    const persisted = await next.evaluate(async name => {
      const db = await new Promise<IDBDatabase>(resolve => {
        const req = indexedDB.open(name);
        req.onsuccess = () => resolve(req.result);
      });
      const ops = await new Promise<Array<{id:string;kind:string;dependsOn?:string}>>(resolve => {
        const req = db.transaction('outbox').objectStore('outbox').getAll();
        req.onsuccess = () => resolve(req.result);
      });
      db.close();
      return {version: db.version, ops};
    },backup.name);
    expect(persisted.version).toBe(20);
    expect(persisted.ops).toHaveLength(2);
    const original = backup.tables.find(t=>t.name==='outbox')!.rows[0] as {id:string};
    expect(persisted.ops.find(op=>op.kind==='start_session')).toEqual(original);
    expect(persisted.ops.find(op=>op.kind==='add_set')?.dependsOn).toBe(original.id);
  } finally { await upgraded.close(); }
});
