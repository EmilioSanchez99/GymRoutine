import * as ui from './session-ui';
import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

test('actualiza el catálogo de una instalación preparada y conserva la sesión pendiente', async ({page, context, browserName}) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[16];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', {exact:true}).fill(account.password);
  await page.getByRole('button', {name:'Entrar'}).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  await expect(page.locator('.routine-tile a').nth(0)).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.getByRole('link',{name:/Explorar ejercicios/}).click();
  const thumbnails = page.locator('.exercise-link img.thumb');
  await expect(thumbnails).toHaveCount(131);
  const coverage = await thumbnails.evaluateAll(async elements => {
    const urls = elements.map(el => (el as HTMLImageElement).src);
    for (const thumbnail of urls) {
      for (const url of [thumbnail, thumbnail.replace('/miniatura.webp', '/movimiento.webp')]) {
        const image = new Image();
        image.src = url;
        await image.decode();
        if (image.naturalWidth < 100) throw Error(url);
      }
    }
    return new Set(urls).size;
  });
  expect(coverage).toBe(131);
  await page.getByRole('searchbox').fill('Pallof');
  const pallof = page.locator('.exercise-link').filter({hasText:'Press Pallof'});
  await expect(page.locator('.exercise-link')).toHaveCount(1);
  await pallof.click();
  const plate = page.locator('.plate img');
  await expect.poll(() => plate.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  await page.keyboard.press('Escape');await page.locator('.plan-detail>a:first-child').click();
  await context.setOffline(true);
  await page.locator('.routine-tile a').nth(0).click();await page.locator('.day-actions .cta').click();
  await expect(page.locator('ol > li')).toHaveCount(7);
  // Reproduce el contenido de la réplica v1.0.0 con el protocolo y el esquema Dexie vigentes.
  const sessionId = await page.evaluate(async () => {
    const request = indexedDB.open('gymroutine-' + localStorage.getItem('gymroutine-last-account'));
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const tx = db.transaction(['catalog','meta','sessions','outbox'], 'readwrite');
    const session = tx.objectStore('sessions').getAllKeys();
    const pending = tx.objectStore('outbox').count();
    tx.objectStore('meta').delete('catalog-v2');
    const cursor = tx.objectStore('catalog').openCursor();
    cursor.onsuccess = () => {
      const current = cursor.result;
      if (!current) return;
      if (current.value.source_page == null) current.delete();
      else {
        const row = current.value;
        delete row.catalog_details;
        current.update(row);
      }
      current.continue();
    };
    await new Promise<void>((resolve,reject) => {tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error);});
    db.close();
    if (pending.result !== 1 || session.result.length !== 1) throw Error('Falta la sesión de prueba pendiente');
    return String(session.result[0]);
  });
  await page.reload();
  await expect(page.locator('ol > li')).toHaveCount(7);
  await context.setOffline(false);
  await expect.poll(() => page.evaluate(() => new Promise<number>((resolve,reject) => {
    const req = indexedDB.open('gymroutine-'+localStorage.getItem('gymroutine-last-account'));
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result;
      const count = db.transaction('catalog').objectStore('catalog').count();
      count.onsuccess = () => { db.close(); resolve(count.result); };
    };
  })), {timeout:30000}).toBe(131);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('ol > li')).toHaveCount(7);
  await ui.finishIncomplete(page);
  await page.getByRole('link',{name:/Explorar ejercicios/}).click();
  await expect(page.locator('.exercise-link')).toHaveCount(131);
  const search = page.getByRole('searchbox');
  await search.fill('gemelos sentado');
  await expect(page.locator('.exercise-link')).toHaveCount(1);
  await expect(page.locator('.exercise-link').first()).toContainText('Elevaciones de gemelos');
  await search.fill('dumbbell bench press');
  await expect(page.locator('.exercise-link')).toHaveCount(1);
  await expect(page.locator('.exercise-link').first()).toContainText('Press de banca plano con mancuernas');
  await page.getByRole('searchbox').fill('Pallof');
  const card = page.locator('.exercise-link').filter({hasText:'Press Pallof'});
  await expect(card).toHaveCount(1);
  await pallof.press('Enter');
  await expect(plate).toBeVisible();await page.locator('.plate').click();await expect(page.locator('.viewer[open] img')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('.plate')).toBeFocused();
  await expect.poll(() => plate.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(500);
  for (const width of [360,402,430]) {
    for (const theme of ['light','dark'] as const) {
      await page.setViewportSize({width,height:874});
      await page.emulateMedia({colorScheme:theme, reducedMotion:'reduce'});
      await expect(page.locator('ion-app')).toHaveCSS('color', theme === 'dark' ? 'rgb(240, 237, 228)' : 'rgb(37, 42, 37)');
      await expect(page.getByRole('navigation',{name:'Navegación principal'})).toBeVisible();
      expect((await card.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect.poll(() => page.locator('main').evaluate(el => el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      const directory = process.env.GYMROUTINE_SCREENSHOTS;
      if (directory && width === 402) {
        const folder = directory+'/'+browserName+'-'+theme+'-402';
        mkdirSync(folder,{recursive:true});
        await page.screenshot({path:folder+'/catalog.png'});
        await search.fill('');
        await search.blur();
        await expect(page.locator('.exercise-link')).toHaveCount(131);
        await expect(page.locator('img.thumb')).toHaveCount(131);
        await page.screenshot({path:folder+'/library.png'});
        await search.fill('Pallof');
        await expect(pallof).toBeVisible();
        if (!await card.evaluate(el => (el as HTMLDetailsElement).open)) await pallof.press('Enter');
      }
    }
  }
  expect(await page.evaluate(async id => {
    const names = await indexedDB.databases();
    const name = 'gymroutine-'+localStorage.getItem('gymroutine-last-account');
    if (!names.some(n=>n.name===name)) return false;
    return new Promise<boolean>((resolve,reject) => {
      const req = indexedDB.open(name);
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result;
        const session=db.transaction('sessions').objectStore('sessions').get(id);
        session.onsuccess=()=>{db.close();resolve(['completed','incomplete'].includes(session.result?.status));};
      };
    });
  }, sessionId)).toBe(true);
});
