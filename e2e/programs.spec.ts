import * as ui from './session-ui';
import { test, expect } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';

test('crea y realiza una rutina personal offline y recupera su histórico en otra instalación', async ({
  page,
  context,
  browser,
  baseURL,
  browserName,
}) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[17];
  async function capture(name: string, bottom = false) {
    const root = process.env.GYMROUTINE_SCREENSHOTS;
    if (!root) return;
    for (const width of [320, 360, 375, 390, 430, 480, 1024, 402]) {
      await page.setViewportSize({ width, height: 874 });
      for (const area of await page.locator('main,dialog[open]').all()) {
        expect(await area.evaluate(el => el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      }
    }
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await expect(page.locator('ion-app')).toHaveCSS(
        'color',
        theme === 'dark' ? 'rgb(240, 237, 228)' : 'rgb(37, 42, 37)',
      );
      await page.locator('main').evaluate((el,end) => {el.scrollTop=end ? el.scrollHeight : 0},bottom);
      const folder = root + '/' + browserName + '-' + theme + '-402';
      mkdirSync(folder, { recursive: true });
      await page.screenshot({ path: folder + '/' + name + '.png' });
    }
  }
  async function login(p: typeof page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  }
  await login(page);
  await capture('program-access');
  await expect(page.getByText('Elige o crea una', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: /Mis rutinas/ }).click();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.goto('/entrenamientos');
  await page.getByRole('link', { name: /Explorar ejercicios/ }).click();
  await page.getByRole('searchbox').fill('Pallof');
  const pallof = page.locator('.exercise-link').filter({ hasText: 'Press Pallof' });
  await pallof.click();
  await expect
    .poll(() =>
      page.locator('.plate img').evaluate((el) => (el as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(500);
  await expect
    .poll(() => pallof.locator('img.thumb').evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(100);
  await page.goto('/entrenamientos?vista=rutinas');
  await context.setOffline(true);
  await page.getByRole('button', { name: '+ Crear rutina', exact: true }).click();
  await page.getByLabel('Nombre de la rutina').fill('Fuerza personal');
  await capture('program-general');

  await page.getByRole('button', { name: '+ Día' }).click();
  await page.getByLabel('Nombre del entrenamiento').fill('Empuje personal');
  await page.reload();
  await capture('program-draft');
  await page.getByRole('button', { name: 'Continuar borrador' }).click();
  await page.getByRole('button', { name: 'Opciones de Empuje personal' }).click();
  await expect(page.getByLabel('Nombre del entrenamiento')).toHaveValue('Empuje personal');
  await page.getByRole('button', { name: 'Listo' }).click();
  await capture('program-days');


  await page.getByRole('button', { name: '+ Añadir ejercicio', exact: true }).click();
  await page.getByLabel('Buscar ejercicio').fill('Pallof');
  await capture('program-picker');
  await page.locator('.catalogrow .fullrow').filter({ hasText: 'Press Pallof' }).click();
  await expect(page.getByAltText('Demostración de Press Pallof')).toBeVisible();
  await capture('program-detail');
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Buscar ejercicio')).toHaveValue('Pallof');
  await page.getByRole('button', { name: 'Añadir Press Pallof' }).click();
  await page.getByRole('button', { name: 'Crear ejercicio personal' }).click();
  await page.getByLabel('Nombre del ejercicio').fill('Prueba de agarre');
  await page.getByLabel('Grupo muscular principal').fill('Antebrazos');
  await page.getByLabel('Equipo', { exact: true }).fill('Mancuerna');
  await page.getByLabel('Convención de carga').selectOption('machine');
  await page.getByRole('button', { name: 'Guardar ejercicio personal' }).click();
  await page.getByRole('button', { name: 'Listo' }).click();
  await capture('program-exercises');
  await page.locator('.item-line .grow').filter({hasText:'Prueba de agarre'}).click();
  const target = page.locator('dialog[open] app-program-target');
  await target.getByLabel('Series', { exact: true }).fill('4');
  await target.getByLabel('Descargas por serie').fill('1');
  await target.getByLabel('Peso objetivo').fill('5');
  await target.getByLabel('Notas personales').fill('Agarre neutro');
  await capture('program-target');
  await page.getByText('Organizar ejercicio', { exact: true }).click();
  await page.getByRole('button', { name: 'Subir ejercicio' }).click();
  await page.getByRole('button', { name: 'Listo' }).click();

  await page.getByRole('button', { name: 'Opciones de Empuje personal' }).click();
  await page.getByRole('button', { name: 'Duplicar', exact: true }).click();
  await page.getByRole('button', { name: 'Opciones de Empuje personal (copia)', exact: true }).click();
  await page.getByLabel('Nombre del entrenamiento').fill('Viernes libre');
  await page.getByRole('button', { name: 'Listo' }).click();
  await capture('program-days');

  await capture('program-overview');
  const weeks=page.locator('.week-button');await weeks.first().click();
  await page.getByRole('button', { name: 'Lunes', exact: true }).click();
  await expect(page.getByRole('button',{name:'Lunes',exact:true})).toHaveAttribute('aria-pressed','true');

  await page.getByRole('button', { name: 'Miércoles', exact: true }).click();
  await expect(page.getByRole('button',{name:'Miércoles',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.locator('.week-done:visible').click();await weeks.nth(1).click();await page.getByRole('button',{name:'Lunes',exact:true}).click();await page.locator('.week-done:visible').click();
  await expect(weeks).toHaveCount(2);
  await capture('program-week');

  await capture('program-summary');
  await capture('program-summary-save',true);
  await page.getByRole('checkbox', { name: 'Activar al guardar' }).click();
  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Fuerza personal', exact: true }) });
  await expect(card).toContainText(/Activa[\s\S]*2 entrenamientos · 4 ejercicios/);
  await capture('programs');
  await card.locator('.routine-name').click();
  await expect(page.locator('.training-row').filter({hasText:'Empuje personal'})).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar Empuje personal' }).click();
  const entry=await ui.register(page,0);
  const base = entry.locator('.work-line');
  await base.getByLabel('Peso (kg)').fill('5');
  await base.getByLabel('Repeticiones').fill('10');
  await ui.options(page);
  await page.getByRole('button',{name:/^Descargas/}).click();
  const drop=entry.locator('fieldset').first();
  await expect(drop).toContainText('Descarga 1');
  await drop.getByLabel('Peso (kg)').fill('3');
  await drop.getByLabel('Repeticiones').fill('6');
  await ui.closePanel(page);
  await entry.locator('.confirm-set').click();
  await ui.committed(page);
  await page.goto('/entrenamientos?vista=rutinas');
  await card.getByRole('button', { name: /Acciones de / }).click();
  await card.locator('[popover]').getByRole('button', { name: 'Editar rutina' }).click();


  await page.locator('.item-line .grow').filter({hasText:'Prueba de agarre'}).first().click();
  await page.locator('dialog[open] app-program-target').getByLabel('Series', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Listo' }).click();

  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: /Acciones de / }).click();
  await card.getByRole('button', { name: 'Duplicar rutina' }).click();
  await expect(page.getByRole('heading', { name: 'Fuerza personal (copia)', exact: true })).toBeVisible();
  await card.getByRole('button',{name:/Acciones de/}).click();  await card.getByRole('button', { name: 'Eliminar rutina…' }).click();
  await card.getByRole('button', { name: 'Confirmar eliminación' }).click();
  await expect(card).toHaveCount(0);
  await page.goto('/entrenamientos');
  await expect(page.locator('ol > li')).toHaveCount(2);
  await expect(page.locator('ol > li > button.exercise').first()).toContainText('4 ×');
  await ui.finishIncomplete(page);
  await expect(page.locator('.active-session')).toHaveCount(0);
  await context.setOffline(false);
  await page.goto('/perfil');
  await expect(page.getByText(/Sincronizado · 0 pendientes/)).toBeVisible({ timeout: 45000 });
  const second = await browser.newContext({ baseURL });
  try {
    const next = await second.newPage();
    await login(next);
    await next.goto('/entrenamientos?vista=rutinas');
    await expect(next.getByRole('heading', { name: 'Fuerza personal (copia)' })).toBeVisible();
    await next.goto('/calendario');
    const history = next.locator('app-session-history [data-session] button.toggle').filter({ hasText: 'Empuje personal' });
    await expect(history).toBeVisible({ timeout: 30000 });
    await history.click();
    await expect(next.locator('.history table')).toContainText('Descarga 1');
    await expect(next.locator('.history table')).toContainText('3 kg');
  } finally {
    await second.close();
  }
});
