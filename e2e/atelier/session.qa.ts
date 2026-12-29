import * as ui from '../session-ui';
import {createRequire} from 'node:module';
import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

test('F04 · sesión, navegación, capas y recuperación offline', async ({page,context,browserName}) => {
  test.setTimeout(180000);
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  const account=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[22];
  const snapshot = () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const req = indexedDB.open('gymroutine-' + localStorage.getItem('gymroutine-last-account'));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    try {
      return await Promise.all(['sessions','snapshots','sets','outbox','meta'].map(table=>new Promise<unknown[]>((resolve,reject)=>{
        const req=db.transaction(table).objectStore(table).getAll();
        req.onsuccess=()=>resolve(table==='meta'?req.result.filter(r=>r.key==='rest-clock'):req.result);
        req.onerror=()=>reject(req.error);
      })));
    } finally {db.close();}
  });
  const button=(name:string)=>page.getByRole('button',{name,exact:true});
  const link=(name:string)=>page.getByRole('link',{name,exact:true});
  const capture=async (id:string,width=402,height=874)=>{
    for (const theme of ['light','dark'] as const){
      await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
      await page.setViewportSize({width,height});
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width===402 && !['desktop','tablet'].includes(id)) {
        await page.addScriptTag({path:createRequire(process.cwd()+'/package.json').resolve('axe-core/axe.min.js')});
        const issues=await page.evaluate(async () => {
          const axe=(window as unknown as {axe:typeof import('axe-core')}).axe;
          return (await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target)]);
        });
        console.log('axe',id,theme,JSON.stringify(issues));
        expect.soft(issues.filter(row=>row[1]==='critical'||row[1]==='serious')).toEqual([]);
      }
      await page.screenshot({mask:[page.getByText(/@[^ ]+\./)],path:(process.env.GYMROUTINE_SCREENSHOTS??test.info().outputDir)+'/'+id+'-'+theme+'-'+browserName+'-'+width+'.png'});
    }
  };
  await page.goto('/acceso');
  await expect(button('Entrar')).toBeVisible();
  await capture('access');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await button('Entrar').click();
  await expect(page.locator('.hero h2')).toBeVisible();
  await expect(page.locator('nav a')).toHaveText(['Hoy','Plan','Diario','Evolución']);
  await capture('home');
  for(const [w,h] of [[320,700],[360,800],[390,844],[430,932],[874,402]]) await capture('home',w,h);
  await capture('tablet',768,1024);
  await capture('desktop',1440,900);
  await capture('tablet');
  await capture('desktop');
  await link('Perfil').click();
  await expect(button('Cerrar sesión')).toBeVisible();
  await capture('profile');
  await link('Plan').click();
  await expect(page.locator('.routine-tile a').first()).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  const assets=await page.evaluate(async()=>{
    const manifest=await (await fetch('/ngsw.json')).json();
    const images:string[]=manifest.assetGroups[1].urls.filter((url:string)=>/00000000010[1-7]\/miniatura/.test(url));
    for(const url of images) {
      const img=new Image();
      img.src=url;
      await img.decode();
    }
    return {images,shell:manifest.assetGroups[0].urls as string[]};
  });
  expect(assets.images).toHaveLength(7);
  await expect.poll(()=>page.evaluate(async urls=>{
    const cached=await Promise.all(urls.map(url=>caches.match(url)));
    return cached.filter(response=>!response?.ok).length;
  },[...assets.shell,...assets.images])).toBe(0);
  await context.setOffline(true);
  expect(await page.evaluate(async images=>{
    for(const url of images) {
      const response=await caches.match(url);
      if(!response?.ok)return false;
      const img=new Image();
      img.src=URL.createObjectURL(await response.blob());
      try {await img.decode(); if(img.naturalWidth<100)return false;}
      finally {URL.revokeObjectURL(img.src);}
    }
    return true;
  },assets.images)).toBe(true);
  await page.locator('.routine-tile a').first().click();await page.locator('.day-actions .cta').click();
  await capture('session');
  const form=await ui.register(page,'Extensión de cuádriceps');
  await capture('set');
  const weight=form.getByLabel('Peso (kg)',{exact:true});
  await weight.fill('52,5');
  await form.getByLabel('Repeticiones',{exact:true}).fill('10');
  await button('Completar serie').click();
  await expect(form.locator('.tabs button[aria-current]')).toContainText('02');
  await ui.committed(page);
  await capture('confirmed');
  await ui.overview(page);
  const before=await snapshot();
  expect(before[0]).toHaveLength(1);
  expect(before[2]).toHaveLength(2);
  expect(before[2].filter(r=>(r as {completedAt?:string}).completedAt)).toHaveLength(1);
  expect(before[3].length).toBeGreaterThan(0);
  await button('Menú de sesión').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await capture('sessionMenu');
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(button('Menú de sesión')).toBeFocused();
  await page.goForward();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await button('Menú de sesión').click();
  await button('Cancelar entrenamiento').click();
  await expect(page.getByRole('dialog',{name:'¿Cancelar entrenamiento?'})).toBeVisible();
  await expect(button('Confirmar eliminación')).toBeVisible();
  await button('Seguir entrenando').click();
  await button('Minimizar sesión').click();
  await expect(page.locator('.mini-session')).toBeVisible();
  await expect(page.locator('.hero h2')).toBeVisible();
  await capture('resume');
  await link('Diario').click();
  await expect(page.locator('.dates')).toBeVisible();
  await link('Perfil').click();
  await page.locator('.mini-session').click();
  await expect(page.locator('nav')).toHaveCount(0);
  await ui.register(page,'Extensión de cuádriceps');
  await ui.committed(page);
  expect(await snapshot()).toEqual(before);
  await page.reload();
  await expect(page.locator('.active-session')).toBeVisible();
  await ui.committed(page);
  expect(await snapshot()).toEqual(before);
  await expect(weight).toHaveValue('52.5');
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>['Fraunces','Manrope'].every(name=>
    Array.from(document.fonts).some(face=>face.family===name && face.status==='loaded')))).toBe(true);
  await weight.fill('52,,');
  await expect(weight).toHaveJSProperty('validationMessage','Utiliza kg con hasta tres decimales.');
  await ui.minimize(page);
  await page.locator('.mini-session').click();
  await ui.register(page,'Extensión de cuádriceps');
  const draft=form.locator('.tabs button').first();
  await expect(draft).toContainText('Borrador');
  await draft.click();
  await expect(weight).toHaveValue('52,,');
  expect(await snapshot()).toEqual(before);
  await context.setOffline(false);
  await expect.poll(async()=> (await snapshot())[3].length,{timeout:45000}).toBe(0);
  await ui.minimize(page);
  await link('Perfil').click();
  await button('Cerrar sesión').click();
  await expect(page.locator('.mini-session')).toHaveCount(0);
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.goBack();
  await expect(page.locator('.active-session')).toHaveCount(0);
  await page.goto('/acceso');
  const other=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[24];
  await page.getByLabel('Correo electrónico').fill(other.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(other.password);
  await button('Entrar').click();
  await expect(page.locator('.hero h2')).toBeVisible();
  expect((await snapshot())[0]).toHaveLength(0);
  await link('Plan').click();
  await expect(page.locator('.routine-tile a').first()).toBeVisible();
  await expect(page.locator('.mini-session,.active-session,dialog[open]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
