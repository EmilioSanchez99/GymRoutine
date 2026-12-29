import * as ui from './session-ui';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [, , account, syncAccount, cancelAccount] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'));
async function enter(page: Page, credentials = account) {
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(credentials.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(credentials.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
}

test('registra, edita y recupera un Drop-Set offline y reutiliza la referencia solo por elección', async ({ page, context }) => {
  await enter(page);
  // La recomendación depende del plan semanal, no de la última sesión registrada.
  await page.getByRole('link', {name:'Hoy', exact:true}).click();
  await expect(page.locator('.hero .eyebrow')).toHaveText(/^Programado/);
  await expect(page.locator('.hero h2')).toHaveText(/\S+/);
  const plannedRecommendation = await page.locator('.hero h2').innerText();
  const plannedLabel = await page.locator('.hero .eyebrow').innerText();
  await page.getByRole('link',{name:'Plan',exact:true}).click();
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  const form=await ui.register(page,'Extensión de cuádriceps');
  await ui.options(page);
  await form.getByLabel('Máquina utilizada').fill('M1');
  await expect(form.getByLabel('RPE opcional')).toHaveValue('');
  await form.getByLabel('RIR opcional').fill('0');
  await form.getByLabel('RPE opcional').fill('9');
  await ui.closePanel(page);
  await form.getByLabel('Peso (kg)',{exact:true}).fill('52,5');
  await form.getByLabel('Repeticiones',{exact:true}).fill('10');
  await form.getByRole('button',{name:'Completar serie'}).click();
  await expect(form.locator('.tabs button[aria-current]')).toContainText('02');
  await ui.committed(page);
  await ui.options(page);
  await ui.button(page,'Marcar como pendiente').click();
  await expect(ui.button(page,'Completar serie')).toBeVisible();
  await ui.options(page);
  await form.getByRole('button',{name:/^Descargas/}).click();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.locator('fieldset').getByLabel('Peso (kg)').fill('40');
  await form.locator('fieldset').getByLabel('Repeticiones').fill('8');
  await form.getByRole('button',{name:'Completar descarga 1'}).click();
  await form.getByRole('button',{name:'Desmarcar descarga 1'}).click();
  await expect(form.getByRole('button',{name:'Completar descarga 1'})).toBeVisible();
  await ui.closePanel(page);
  await ui.button(page,'Completar serie').click();
  await expect(form.locator('.tabs button[aria-current]')).toContainText('02');
  await ui.committed(page);
  await ui.options(page);
  await form.getByRole('button',{name:/^Descargas/}).click();
  await expect(form.getByText(/Volumen externo: 845 kg/)).toBeVisible();
  await expect(form.locator('.tabs button').first()).toContainText('Completada');
  await ui.closePanel(page);
  await page.reload();
  await ui.committed(page);
  await ui.options(page);
  await expect(form.getByLabel('RIR opcional')).toHaveValue('0');
  await expect(form.getByLabel('RPE opcional')).toHaveValue('9');
  await expect(ui.button(page,'Marcar como pendiente')).toBeVisible();
  await form.getByRole('button',{name:/^Descargas/}).click();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.getByRole('button',{name:'Eliminar descarga 2'}).click();
  await expect(form.locator('fieldset')).toHaveCount(1);
  await ui.closePanel(page);
  await ui.button(page,'Completar serie').click();
  await ui.committed(page);
  await ui.finishIncomplete(page);
  await page.getByRole('link',{name:'Diario',exact:true}).click();
  await page.locator('.toggle').filter({hasText:'Incompleta'}).first().click();
  await page.getByText('Detalles de series',{exact:true}).click();
  await expect(page.getByText(/Volumen externo: 845 kg/)).toBeVisible();
  await expect(page.getByRole('row',{name:/Descarga 1.*40 kg 8 Completada/})).toBeVisible();
  await page.locator('#history-back').click();
  await expect(page.locator('.dates').getByRole('button', {
    name: new RegExp('^' + new Date().toLocaleDateString('es-ES') + ' · .* · 1 sesiones registradas$'),
  })).toBeVisible();
  await page.getByRole('link', {name:'Hoy', exact:true}).click();
  await expect(page.getByRole('progressbar', {name:'Progreso semanal'})).toHaveAttribute('value', '1');
  // Cerrar una sesión incompleta cuenta en el progreso, pero no sustituye el plan.
  await expect(page.locator('.hero .eyebrow')).toHaveText(plannedLabel, { useInnerText: true });
  await expect(page.locator('.hero h2')).toHaveText(plannedRecommendation, { useInnerText: true });
  await page.getByRole('link',{name:'Plan',exact:true}).click();
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await ui.register(page,'Extensión de cuádriceps');
  await ui.options(page);
  await form.getByLabel('Máquina utilizada').fill('M1');
  await ui.closePanel(page);
  await expect(form.getByRole('button',{name:'Usar valores anteriores'})).toBeVisible();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('');
  await form.getByRole('button',{name:'Usar valores anteriores'}).click();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('52.5');
  await expect(form.getByRole('button',{name:'Completar serie'})).toBeVisible();
  // La copia actualiza primero el input. Esperar la nueva revisión antes de solicitar el borrado.
  await expect.poll(()=>page.evaluate(async()=>{
    const db=await new Promise<IDBDatabase>((resolve,reject)=>{
      const req=indexedDB.open('gymroutine-'+localStorage.getItem('gymroutine-last-account'));
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    });
    try {
      return await new Promise<boolean>((resolve,reject)=>{
        const req=db.transaction('sets').objectStore('sets').getAll();
        req.onsuccess=()=>resolve(req.result.some(row=>!row.completedAt&&row.grams===52500&&row.amount===10&&row.equipment==='M1'));
        req.onerror=()=>reject(req.error);
      });
    } finally {db.close();}
  })).toBe(true);
  await page.reload();
  await expect(form.getByLabel('Peso (kg)',{exact:true})).toHaveValue('52.5');
  await ui.options(page);
  await ui.button(page,'Eliminar serie').click();
  await form.getByRole('button',{name:'Confirmar eliminación'}).click();
  await expect(form).toHaveCount(0);
});

test('descarta segundos por lado y descargas al cancelar sin conexión', async ({ page, browser, baseURL }) => {
  await enter(page,cancelAccount);
  await expect(page.locator('.routine-tile a').nth(1)).toBeVisible();
  await page.context().setOffline(true);
  await page.locator('.routine-tile a').nth(1).click();await page.locator('.day-actions .cta').click();
  const form=await ui.register(page,'Plancha lateral');
  for (const [index, side] of ['izquierdo','derecho'].entries()) {
    await expect(form.locator('.tabs button[aria-current]')).toContainText('0'+(index+1));
    await ui.options(page);
    await form.getByRole('combobox',{name:'Lado',exact:true}).selectOption(side);
    await ui.closePanel(page);
    await form.getByLabel('Segundos').fill('35');
    await form.getByRole('button',{name:'Completar serie'}).click();
    await expect(form.locator('.tabs button').nth(index)).toContainText('Completada');
  }
  await expect(form.locator('.tabs button[aria-current]')).toContainText('03');
  await ui.overview(page);
  const row=await ui.register(page,'Peso muerto rumano (mancuernas)');
  await row.getByLabel('Kg por mancuerna').fill('12,5');
  await row.getByLabel('Repeticiones',{exact:true}).fill('8');
  await ui.options(page);
  await row.getByRole('button',{name:/^Descargas/}).click();
  await row.getByRole('button',{name:/Añadir descarga/}).click();
  await row.locator('fieldset').getByLabel('Kg por mancuerna').fill('10');
  await row.locator('fieldset').getByLabel('Repeticiones').fill('6');
  await ui.closePanel(page);
  await ui.button(page,'Completar serie').click();
  await ui.committed(page);
  await ui.overview(page);
  await ui.button(page,'Finalizar sesión').click();
  await page.getByRole('button',{name:/Guardar como completado/}).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Quedan series objetivo');
  await ui.button(page,'Cancelar y eliminar sesión').click();
  await ui.button(page,'Confirmar eliminación').click();
  await expect(page.locator('.active-session')).toHaveCount(0);
  await page.getByRole('link',{name:'Diario',exact:true}).click();
  await expect(page.locator('app-session-history')).toBeVisible();
  await expect(page.getByRole('button',{name:/Cancelada/})).toHaveCount(0);
  await page.reload();
  await page.context().setOffline(false);
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
  await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible({timeout:30000});
  const fresh = await browser.newContext({baseURL});
  try {
    const second = await fresh.newPage();
    await enter(second,cancelAccount);
    await second.getByRole('link',{name:'Diario',exact:true}).click();
    await expect(second.locator('app-session-history')).toBeVisible();
    await expect(second.getByRole('button',{name:/Cancelada/})).toHaveCount(0);
    await expect(second.getByRole('row',{name:/Descarga 1.*10 kg 6 Completada/})).toHaveCount(0);
  } finally { await fresh.close(); }
});

for(const schema of [1,2,3])test(`actualiza Dexie v${schema} con sesión y cola pendientes y revierte una escritura fallida`, async ({ page, browser, context }) => {
  const migrationAccount = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[8+schema];
  await enter(page, migrationAccount);
  await expect(page.locator('.routine-tile a').nth(0)).toBeVisible();
  await context.setOffline(true);
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await expect(page.locator('.overview > .kicker')).toContainText('Sesión activa');
  await expect(page.locator('.overview').last()).toContainText('Pendiente de sincronizar');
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
    await ui.selectExercise(next,'Prensa de piernas');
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
    await next.getByRole('button',{name:/Registrar serie/}).click();
    await expect(next.getByRole('alert')).toContainText('No se pudo guardar');
    await expect(ui.editor(next)).toHaveCount(0);
    await next.getByRole('button',{name:'Reintentar'}).click();
    await ui.button(next,'Menú de sesión').click();
    await ui.button(next,'Tabla de series').click();
    await expect(next.locator('dialog[open] tbody tr')).toHaveCount(1);
    await ui.button(next,'Editar serie 1').click();
    await expect(ui.editor(next)).toHaveCount(1);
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
  await expect(page.locator('.routine-tile a').nth(0)).toBeVisible();
  await context.setOffline(true);
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  const form=await ui.register(page,'Extensión de cuádriceps');
  await form.getByLabel('Peso (kg)',{exact:true}).fill('42,5');
  await form.getByLabel('Repeticiones',{exact:true}).fill('7');
  await form.getByRole('button',{name:'Completar serie'}).click();
  await ui.committed(page);
  await ui.minimize(page);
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
    const restored=await ui.register(next,'Extensión de cuádriceps');
    await ui.committed(next);
    await expect(restored).toHaveCount(1);
    await expect(restored.getByLabel('Peso (kg)',{exact:true})).toHaveValue('42.5');
    await expect(restored.getByLabel('Repeticiones',{exact:true})).toHaveValue('7');
    await expect(restored.locator('.tabs button').first()).toContainText('Completada');
    await other.setOffline(true);
    await restored.getByLabel('Repeticiones',{exact:true}).fill('9');
    await context.setOffline(true);
    await page.getByRole('link',{name:'Plan',exact:true}).click();
    const first=await ui.register(page,'Extensión de cuádriceps');
    await ui.committed(page);
    await expect(first).toHaveCount(1);
    await first.getByLabel('Repeticiones',{exact:true}).fill('8');
    await ui.minimize(page);
    await page.getByRole('link',{name:'Perfil',exact:true}).click();
    await page.evaluate(() => sessionStorage.setItem('qa-expired','1'));
    await context.setOffline(false);
    await expect(page.getByText(/Inicia sesión para sincronizar · [1-9]/)).toBeVisible();
    await page.evaluate(() => sessionStorage.removeItem('qa-expired'));
    if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
    await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible();
    await other.setOffline(false);
    await ui.minimize(next);
    await next.getByRole('link',{name:'Perfil',exact:true}).click();
    await expect(next.getByText(/Conflicto pendiente · [1-9]/)).toBeVisible();
    await next.getByRole('link',{name:'Plan',exact:true}).click();
    const conflict=await ui.register(next,'Extensión de cuádriceps');
    await conflict.locator('.tabs button').first().click();
    await expect(conflict).toHaveCount(1);
    await expect(conflict.getByLabel('Repeticiones',{exact:true})).toHaveValue('9');
  } finally { await other.close(); }
});
