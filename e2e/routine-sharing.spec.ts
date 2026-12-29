import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { sharingFixture } from '../scripts/sharing-fixture.mjs';

test('comparte desde Mis rutinas, vuelve desde acceso e importa una copia offline', async ({page,browser,browserName,baseURL})=>{
  const {accounts,program}=await sharingFixture();
  const second=await browser.newContext({baseURL,viewport:{width:402,height:874}});
  await second.addInitScript(() => {
    const fetchRequest=window.fetch.bind(window);
    let loseReceipt=true;
    window.fetch=async (input,init) => {
      const response=await fetchRequest(input,init);
      if(loseReceipt && response.ok && response.url.endsWith('/rpc/import_routine_share')) {
        loseReceipt=false;
        throw new TypeError('Acuse interrumpido en QA');
      }
      return response;
    };
  });
  const receiver=await second.newPage();
  async function login(p:Page,i:number) {
    await p.getByLabel('Correo electrónico').fill(accounts[i].email);
    await p.getByLabel('Contraseña',{exact:true}).fill(accounts[i].password);
    await p.getByRole('button',{name:'Entrar',exact:true}).click();
  }
  async function inspect(p:Page,name:string) {
    for(const theme of ['dark','light'] as const) {
      await p.emulateMedia({colorScheme:theme});
      for(const width of [360,430,402]) {
        await p.setViewportSize({width,height:874});
        expect(await p.locator('main').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      }
      const root=process.env.GYMROUTINE_SCREENSHOTS;
      if(root) {
        const folder=root+'/'+browserName+'-'+theme+'-402';
        mkdirSync(folder,{recursive:true});
        await p.screenshot({path:folder+'/'+name+'.png',maskColor:theme === 'dark' ? '#30353d' : '#d8ded3',mask:[p.getByLabel('Enlace de la rutina')]});
      }
    }
  }
  try {
    await page.goto('/acceso');
    await login(page,0);
    await page.waitForURL('**/inicio');
    await page.goto('/entrenamientos?vista=rutinas');
    await page.getByRole('button',{name:'Acciones de '+program.name}).click();
    await inspect(page,'acciones-compartir');
    await page.getByRole('button',{name:'Compartir rutina'}).click();
    const prepared = page.getByLabel('Enlace de la rutina');
    const withoutWeek = await prepared.inputValue();
    await page.getByLabel('Incluir planificación semanal').check();
    await expect(prepared).not.toHaveValue(withoutWeek);
    const url=await page.getByLabel('Enlace de la rutina').inputValue();
    const shareButton=page.getByRole('button',{name:'Compartir enlace'});
    await shareButton.focus();
    await expect(shareButton).toBeFocused();
    expect((await shareButton.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await inspect(page,'compartir');
    await receiver.goto(url);
    await expect(receiver.getByLabel('Correo electrónico')).toBeVisible();
    await inspect(receiver,'acceso-compartida');
    await login(receiver,1);
    await expect(receiver.getByRole('heading',{name:program.name})).toBeVisible();
    await receiver.locator('summary').filter({hasText:'Tirón'}).click();
    await expect(receiver.getByText('Remo personal')).toBeVisible();
    await inspect(receiver,'previsualizar');
    await receiver.getByLabel('Incluir esta semana en mi copia').check();
    const importButton=receiver.getByRole('button',{name:'Añadir a mis rutinas'});
    await importButton.click();
    await expect(receiver.getByText(/No se pudo confirmar la importación/)).toBeVisible();

    await importButton.click();
    const open=receiver.getByRole('link',{name:'Abrir mi rutina'});
    await expect(open).toBeVisible({timeout:30000});
    await open.scrollIntoViewIfNeeded();
    await inspect(receiver,'copia-importada');
    await open.click();
    await receiver.waitForURL('**/entrenamientos?vista=rutinas*');
    await expect(receiver.locator('.training-row').filter({hasText:'Tirón'})).toBeVisible();
    await expect(receiver.getByRole('heading',{name:program.name})).toBeVisible();
    await expect.poll(()=>receiver.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
    await second.setOffline(true);
    await receiver.reload();
    await expect(receiver.getByRole('heading',{name:program.name})).toBeVisible();
    const card=receiver.locator('article').filter({has:receiver.getByRole('heading',{name:program.name})});
    await expect(receiver.locator('.training-row').filter({hasText:'Tirón'})).toBeVisible();
    await receiver.getByRole('button',{name:'Iniciar Tirón'}).click();
    await expect(receiver.locator('.active-session')).toContainText('Remo personal');
    await second.setOffline(false);
    const fresh=await browser.newContext({baseURL});
    try {
      const other=await fresh.newPage();
      await other.goto('/acceso');
      await login(other,1);
      await other.waitForURL('**/inicio');
      await other.goto('/entrenamientos?vista=rutinas');
      await expect(other.getByRole('heading',{name:program.name,exact:true})).toHaveCount(1);
    } finally { await fresh.close(); }
    await page.getByRole('link',{name:'Gestionar enlaces'}).click();
    await page.locator('section').filter({has:page.getByText(/Con planificación/)}).getByRole('button',{name:'Revocar enlace'}).click();
    await page.getByRole('button',{name:'Confirmar revocación'}).click();
    await expect(page.getByRole('heading',{name:/Revocado/})).toBeVisible();
    await receiver.goto(url);
    await expect(receiver.getByText(/Enlace inválido, revocado/)).toBeVisible();
    await receiver.goto('/perfil');
    await expect(receiver.getByText('Versión instalada · '+JSON.parse(readFileSync('package.json','utf8')).version,{exact:true}).first()).toBeVisible();
  } finally { await second.close(); }
});

test('comparte Gimnasio + escalada directamente desde el menú original', async ({page})=>{
  const accounts=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'));
  const account=accounts[0];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar',exact:true}).click();
  await page.waitForURL('**/inicio');
  await page.goto('/entrenamientos?vista=rutinas');
  await page.getByRole('button',{name:'Acciones de Gimnasio + escalada'}).click();
  await page.getByRole('button',{name:'Compartir rutina'}).click();
  const prepared = page.getByLabel('Enlace de la rutina');
  await expect(page.getByText('Las rutinas mixtas se comparten sin semana.')).toBeVisible();
  await expect(page.getByLabel('Incluir planificación semanal')).toHaveCount(0);
  await expect(prepared).toHaveValue(/\/r#/);
  await page.goto(await page.getByLabel('Enlace de la rutina').first().inputValue());
  await expect(page.getByRole('heading',{name:'Gimnasio + escalada'})).toBeVisible();
  await expect(page.getByText('3 sesiones · 23 ejercicios')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Planificación semanal'})).toHaveCount(0);
});
