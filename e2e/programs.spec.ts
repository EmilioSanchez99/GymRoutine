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
  async function login(p: typeof page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Ver entrenamientos' }).click();
  }
  await login(page);
  await expect(page.getByText('Elige una rutina', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: /Mis rutinas/ }).click();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Crear rutina', exact: true }).click();
  await page.getByLabel('Nombre de la rutina').fill('Fuerza personal');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Añadir entrenamiento' }).click();
  await page.getByLabel('Nombre del entrenamiento').fill('Empuje personal');
  await page.reload();
  await page.getByRole('button', { name: 'Continuar borrador' }).click();
  await expect(page.getByLabel('Nombre del entrenamiento')).toHaveValue('Empuje personal');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByLabel('Buscar ejercicio').fill('Pallof');
  await page.getByRole('checkbox', { name: 'Press Pallof' }).check();
  await page.getByRole('button', { name: /Añadir seleccionados/ }).click();
  await page.getByRole('button', { name: 'Crear ejercicio personal' }).click();
  await page.getByLabel('Nombre del ejercicio').fill('Prueba de agarre');
  await page.getByLabel('Grupo muscular principal').fill('Antebrazos');
  await page.getByLabel('Equipo', { exact: true }).fill('Mancuerna');
  await page.getByLabel('Convención de carga').selectOption('machine');
  await page.getByRole('button', { name: 'Guardar ejercicio personal' }).click();
  await page.getByRole('button', { name: /Añadir seleccionados \(1\)/ }).click();
  await page.locator('summary').filter({ hasText: '2. Prueba de agarre' }).click();
  const target = page.locator('details[open] app-program-target');
  await target.getByLabel('Series', { exact: true }).fill('4');
  await target.getByLabel('Descargas por serie').fill('1');
  await target.getByLabel('Peso objetivo').fill('5');
  await target.getByLabel('Notas personales').fill('Agarre neutro');
  await page.getByRole('button', { name: 'Subir ejercicio' }).click();
  await page.getByRole('button', { name: '2. Entrenamientos' }).click();
  await page.getByRole('button', { name: 'Duplicar', exact: true }).click();
  await page.getByLabel('Nombre del entrenamiento').nth(1).fill('Viernes libre');
  await page.getByRole('button', { name: '4. Semana' }).click();
  await page.getByRole('checkbox', { name: 'Empuje personal' }).first().check();
  await page.getByRole('checkbox', { name: 'Empuje personal' }).nth(2).check();
  await page.getByRole('checkbox', { name: 'Viernes libre' }).first().check();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  if (process.env.GYMROUTINE_SCREENSHOTS) {
    await page.setViewportSize({ width: 402, height: 874 });
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      const folder = process.env.GYMROUTINE_SCREENSHOTS + '/' + browserName + '-' + theme + '-402';
      mkdirSync(folder, { recursive: true });
      await page.screenshot({ path: folder + '/program-wizard.png' });
    }
  }
  await page.getByRole('checkbox', { name: 'Activar al guardar' }).check();
  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  const card = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Fuerza personal', exact: true }) });
  await expect(card).toContainText('Activa · 2 entrenamientos · 4 ejercicios');
  for (const width of [360, 402, 430, 1024]) {
    await page.setViewportSize({ width, height: 874 });
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      expect(
        await page.locator('main').evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      const root = process.env.GYMROUTINE_SCREENSHOTS;
      if (root && width === 402) {
        const folder = root + '/' + browserName + '-' + theme + '-402';
        mkdirSync(folder, { recursive: true });
        await page.screenshot({ path: folder + '/programs.png' });
      }
    }
  }
  await card.locator('summary').first().click();
  await card.locator('summary').filter({ hasText: 'Empuje personal' }).click();
  await card.getByRole('button', { name: 'Iniciar Empuje personal' }).click();
  const entry = page.locator('ol > li').first();
  await entry.locator('summary').first().click();
  await entry.getByRole('button', { name: 'Añadir serie' }).click();
  await expect(entry.getByText('Descarga 1', { exact: true })).toBeVisible();
  const base = entry.locator('.set-line');
  await base.getByLabel('Peso (kg)').fill('5');
  await base.getByLabel('Repeticiones').fill('10');
  const drop = entry.locator('fieldset').filter({ has: page.getByText('Descarga 1', { exact: true }) });
  await drop.getByLabel('Peso (kg)').fill('3');
  await drop.getByLabel('Repeticiones').fill('6');
  await entry.getByRole('button', { name: 'Completar serie', exact: true }).click();
  await expect(entry.getByRole('button', { name: 'Desmarcar serie', exact: true })).toBeVisible();
  await page.goto('/entrenamientos?vista=rutinas');
  await card.locator('summary').first().click();
  await card.getByRole('button', { name: 'Editar rutina' }).click();
  await page.getByRole('button', { name: '3. Ejercicios' }).click();
  await page.locator('summary').filter({ hasText: '1. Prueba de agarre' }).click();
  await page.locator('details[open] app-program-target').getByLabel('Series', { exact: true }).fill('2');
  await page.getByRole('button', { name: '5. Resumen' }).click();
  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  await expect(card).toBeVisible();
  await card.locator('summary').first().click();
  await card.getByRole('button', { name: 'Duplicar rutina' }).click();
  await expect(page.getByRole('heading', { name: 'Fuerza personal (copia)', exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Eliminar rutina…' }).click();
  await card.getByRole('button', { name: 'Confirmar eliminación' }).click();
  await expect(card).toHaveCount(0);
  await page.goto('/entrenamientos');
  await expect(page.locator('ol > li')).toHaveCount(2);
  await expect(page.locator('ol > li > details > summary').first()).toContainText('4 ×');
  await page.getByRole('button', { name: 'Finalizar entrenamiento' }).click();
  await page.getByRole('button', { name: 'Confirmar cierre' }).click();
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
    const history = next.locator('.history').getByRole('button', { name: /Empuje personal/ });
    await expect(history).toBeVisible({ timeout: 30000 });
    await history.click();
    await expect(next.locator('.history table')).toContainText('Descarga 1');
    await expect(next.locator('.history table')).toContainText('3 kg');
  } finally {
    await second.close();
  }
});
