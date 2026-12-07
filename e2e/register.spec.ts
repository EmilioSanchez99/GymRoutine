import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [, , account, syncAccount] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'));
async function enter(page: Page, credentials = account) {
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(credentials.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(credentials.password);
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
  // La recomendación depende del plan semanal, no de la última sesión registrada.
  await page.getByRole('link', {name:'Inicio', exact:true}).click();
  await expect(page.locator('.hero .eyebrow')).toHaveText(/^Programado/);
  await expect(page.locator('.hero h2')).toHaveText(/\S+/);
  const plannedRecommendation = await page.locator('.hero h2').innerText();
  const plannedLabel = await page.locator('.hero .eyebrow').innerText();
  await page.getByRole('link',{name:'Entrenamientos',exact:true}).click();
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  let exercise = await openExercise(page,'Extensión de cuádriceps');
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  let form = exercise.locator('form');
  await form.getByText('Equipo y tipo de serie').click();
  await form.getByLabel('Máquina utilizada').fill('M1');
  await form.getByText('Esfuerzo percibido',{exact:true}).click();
  await expect(form.getByLabel('RPE opcional')).toHaveValue('');
  await form.getByLabel('RIR opcional').fill('0');
  await form.getByLabel('RPE opcional').fill('9');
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
  await form.getByText('Esfuerzo percibido',{exact:true}).click();
  await expect(form.getByLabel('RIR opcional')).toHaveValue('0');
  await expect(form.getByLabel('RPE opcional')).toHaveValue('9');
  await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.getByRole('button',{name:'Eliminar descarga 2'}).click();
  await expect(form.locator('fieldset')).toHaveCount(1);
  await form.getByRole('button',{name:'Completar serie'}).click();
  await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByRole('button',{name:/Incompleta/}).click();
  await page.getByText('Detalles de series',{exact:true}).click();
  await expect(page.getByText(/Volumen externo: 845 kg/)).toBeVisible();
  await expect(page.getByRole('row',{name:/Descarga 1.*40 kg 8 Completada/})).toBeVisible();
  await expect(page.locator('.month-grid').getByRole('button', {
    name: new RegExp('^' + new Date().toLocaleDateString('es-ES') + ' · .* · 1 sesiones registradas$'),
  })).toBeVisible();
  await page.getByRole('link', {name:'Inicio', exact:true}).click();
  await expect(page.getByRole('progressbar', {name:'Progreso semanal'})).toHaveAttribute('value', '1');
  // Cerrar una sesión incompleta cuenta en el progreso, pero no sustituye el plan.
  await expect(page.locator('.hero .eyebrow')).toHaveText(plannedLabel);
  await expect(page.locator('.hero h2')).toHaveText(plannedRecommendation);
  await page.getByRole('link',{name:'Entrenamientos',exact:true}).click();
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  exercise = await openExercise(page,'Extensión de cuádriceps');
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  form = exercise.locator('form');
  await form.getByText('Equipo y tipo de serie').click();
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

test('registra segundos por lado y conserva el estado de cierre elegido', async ({ page, browser, baseURL }) => {
  await enter(page);
  await expect(page.getByRole('button',{name:'Iniciar día 2'})).toBeVisible();
  await page.context().setOffline(true);
  await page.getByRole('button',{name:'Iniciar día 2'}).click();
  const exercise = await openExercise(page,'Plancha lateral');
  for (const [index, side] of ['izquierdo','derecho'].entries()) {
    await exercise.getByRole('button',{name:'Añadir serie'}).click();
    await expect(exercise.locator('form')).toHaveCount(index + 1);
    const form = exercise.locator('form').nth(index);
    await form.getByText('Equipo y tipo de serie').click();
    await form.getByRole('combobox',{name:'Lado',exact:true}).selectOption(side);
    await form.getByLabel('Segundos').fill('35');
    await form.getByRole('button',{name:'Completar serie'}).click();
    await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  }
  const lift = await openExercise(page,'Peso muerto rumano (mancuernas)');
  await lift.getByRole('button',{name:'Añadir serie'}).click();
  const row = lift.locator('form');
  await row.getByLabel('Kg por mancuerna').fill('12,5');
  await row.getByLabel('Repeticiones',{exact:true}).fill('8');
  await row.getByRole('button',{name:'Añadir descarga'}).click();
  await row.locator('fieldset').getByLabel('Kg por mancuerna').fill('10');
  await row.locator('fieldset').getByLabel('Repeticiones').fill('6');
  await row.getByRole('button',{name:'Completar serie'}).click();
  await expect(row.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();
  await page.getByLabel('Estado de cierre').selectOption('completed');
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await expect(page.getByRole('alert')).toContainText('Quedan series objetivo');
  await page.getByLabel('Estado de cierre').selectOption('cancelled');
  await page.getByRole('button',{name:'Confirmar cierre'}).click();
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByRole('button',{name:/Cancelada/}).click();
  await expect(page.getByRole('row',{name:/— 35 Completada/})).toHaveCount(2);
  await page.reload();
  await page.context().setOffline(false);
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
  await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible({timeout:30000});
  const fresh = await browser.newContext({baseURL});
  try {
    const second = await fresh.newPage();
    await enter(second);
    await second.getByRole('link',{name:'Calendario',exact:true}).click();
    await second.getByRole('button',{name:/Cancelada/}).click();
    await expect(second.getByRole('button',{name:/Cancelada/})).toHaveCount(1);
    await expect(second.getByRole('row',{name:/— 35 Completada/})).toHaveCount(2);
    await expect(second.getByRole('row',{name:/Descarga 1.*10 kg 6 Completada/})).toHaveCount(1);
    await expect(second.getByRole('row',{name:/12,5 kg 8 Completada/})).toHaveCount(1);
  } finally { await fresh.close(); }
});

for(const schema of [1,2,3])test(`actualiza Dexie v${schema} con sesión y cola pendientes y revierte una escritura fallida`, async ({ page, browser, context }) => {
  const migrationAccount = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[9];
  await enter(page, migrationAccount);
  await expect(page.getByRole('button',{name:'Iniciar día 1'})).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  await expect(page.getByText('Sesión activa · Pendiente de sincronizar')).toBeVisible();
  const backup = await page.evaluate(async schema => {
    const name = 'gymroutine-' + localStorage.getItem('gymroutine-last-account');
    const db = await new Promise<IDBDatabase>(resolve => {
      const req = indexedDB.open(name);
      req.onsuccess = () => resolve(req.result);
    });
    const names = ['routines','days','entries','catalog','week','sessions','snapshots','outbox','meta'];
    if(schema>=2)names.push('sets','drops');
    if(schema>=3)names.push('training');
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
    return {name,tables,schema};
  },schema);
  const upgraded = await browser.newContext({baseURL:new URL(page.url()).origin, serviceWorkers:'block'});
  try {
    await upgraded.route('**/rest/v1/workout_feed?*', route => route.abort());
    const next = await upgraded.newPage();
    await next.goto('/acceso');
    await next.evaluate(async backup => {
      const db = await new Promise<IDBDatabase>((resolve,reject) => {
        const req = indexedDB.open(backup.name,backup.schema*10);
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
    await next.getByLabel('Correo electrónico').fill(migrationAccount.email);
    await next.getByLabel('Contraseña',{exact:true}).fill(migrationAccount.password);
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
    expect(persisted.version).toBe(40);
    expect(persisted.ops).toHaveLength(2);
    const original = backup.tables.find(t=>t.name==='outbox')!.rows[0] as {id:string};
    expect(persisted.ops.find(op=>op.kind==='start_session')).toEqual(original);
    expect(persisted.ops.find(op=>op.kind==='add_set')?.dependsOn).toBe(original.id);
  } finally { await upgraded.close(); }
});

test('recupera una sesión offline en otra instalación aunque se pierda el acuse', async ({ page, context, browser, baseURL }) => {
  await page.addInitScript(() => {
    const request = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = String(input);
      if (url.includes('/rest/v1/workout_feed?') && sessionStorage.getItem('qa-expired'))
        return Response.json({code:'PGRST303',message:'JWT expired'}, {status:401});
      const response = await request(input, init);
      if (url.endsWith('/rpc/push_workout') && response.ok && sessionStorage.getItem('qa-ack')==='armed') {
        sessionStorage.setItem('qa-ack','lost');
        throw new TypeError('Acuse perdido en la prueba');
      }
      return response;
    };
  });
  await enter(page,syncAccount);
  await expect(page.getByRole('button',{name:'Iniciar día 1'})).toBeVisible();
  await context.setOffline(true);
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  const exercise = await openExercise(page,'Extensión de cuádriceps');
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  const form = exercise.locator('form');
  await form.getByLabel('Peso (kg)',{exact:true}).fill('42,5');
  await form.getByLabel('Repeticiones',{exact:true}).fill('7');
  await form.getByRole('button',{name:'Completar serie'}).click();
  await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
  await page.evaluate(() => sessionStorage.setItem('qa-ack','armed'));
  await context.setOffline(false);
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('qa-ack')), {timeout:20000}).toBe('lost');
  if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
  await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible({timeout:30000});
  const other = await browser.newContext({baseURL});
  try {
    const next = await other.newPage();
    await next.goto('/acceso');
    await next.getByLabel('Correo electrónico').fill(syncAccount.email);
    await next.getByLabel('Contraseña',{exact:true}).fill(syncAccount.password);
    await next.getByRole('button',{name:'Entrar'}).click();
    await next.getByRole('link',{name:'Continuar entrenamiento'}).click();
    const restored = await openExercise(next,'Extensión de cuádriceps');
    await expect(restored.locator('form')).toHaveCount(1);
    await expect(restored.getByLabel('Peso (kg)',{exact:true})).toHaveValue('42.5');
    await expect(restored.getByLabel('Repeticiones',{exact:true})).toHaveValue('7');
    await expect(restored.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
    await other.setOffline(true);
    await restored.getByLabel('Repeticiones',{exact:true}).fill('9');
    await context.setOffline(true);
    await page.getByRole('link',{name:'Entrenamientos',exact:true}).click();
    const first = await openExercise(page,'Extensión de cuádriceps');
    await first.getByLabel('Repeticiones',{exact:true}).fill('8');
    await page.getByRole('link',{name:'Perfil',exact:true}).click();
    await page.evaluate(() => sessionStorage.setItem('qa-expired','1'));
    await context.setOffline(false);
    await expect(page.getByText(/Inicia sesión para sincronizar · [1-9]/)).toBeVisible();
    await page.evaluate(() => sessionStorage.removeItem('qa-expired'));
    if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
    await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible();
    await other.setOffline(false);
    await next.getByRole('link',{name:'Perfil',exact:true}).click();
    await expect(next.getByText(/Conflicto pendiente · [1-9]/)).toBeVisible();
    await next.getByRole('link',{name:'Entrenamientos',exact:true}).click();
    const conflict = await openExercise(next,'Extensión de cuádriceps');
    await expect(conflict.getByLabel('Repeticiones',{exact:true})).toHaveValue('9');
  } finally { await other.close(); }
});
