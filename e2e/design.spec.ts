import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

test('ocho pantallas del sistema visual en móvil', async ({ page, browserName }) => {
  test.setTimeout(240000);
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[7];
  const root = process.env.GYMROUTINE_SCREENSHOTS;
  const markers = {
    home: '.hero', workouts: '.routine-tile', detail: '.actions', library: '.search',
    calendar: '.month-grid', progress: 'canvas', profile: '.sync', active: '.active-session ol li',
  } as const;
  const capture = async (name: keyof typeof markers) => {
    for (const [width, theme] of [
      [402, 'dark'],
      [360, 'light'],
      [430, 'dark'],
      [402, 'light'],
    ] as const) {
      await page.setViewportSize({ width, height: 874 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      // Cargar con el tema elegido reproduce la apertura de la PWA con esa preferencia
      // y evita capturar capas del tema anterior conservadas por el compositor de WebKit.
      if (browserName === 'webkit') {
        await page.reload();
        await page.locator(markers[name]).first().waitFor();
        if (name === 'active') {
          await page.locator('ol li summary').first().click();
          await page.locator('.set-line').first().waitFor();
        }
      }
      await page.locator('main').evaluate((e) => (e.scrollTop = 0));
      await page.evaluate(async () => {
        await document.fonts.ready;
        // WebKit actualiza las capas de texto y navegación tras el cambio de tema.
        for (let frame = 0; frame < 4; frame++)
          await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
      });
      await expect(page.locator('ion-app')).toHaveCSS(
        'color', theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(21, 25, 21)',
      );
      await expect
        .poll(() => page.locator('main').evaluate((e) => e.scrollWidth - e.clientWidth), {
          message: name + ' ' + width + 'px',
        })
        .toBeLessThanOrEqual(1);
      if (root) {
        const folder = root + '/' + browserName + '-' + theme + '-' + width;
        mkdirSync(folder, { recursive: true });
        await page.screenshot({ path: folder + '/' + name + '.png', animations: 'disabled' });
      }
    }
  };
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ver entrenamientos' }).waitFor();
  // Un registro de QA real produce las métricas de estas capturas.
  await page.goto('/entrenamientos');
  await page.getByRole('button', { name: 'Iniciar día 1' }).click();
  const row = page.locator('ol li').nth(1);
  await row.locator('summary').first().click();
  await row.getByText('Añadir serie', { exact: true }).click();
  await row.getByLabel('Peso (kg)', { exact: true }).fill('25');
  await row.getByLabel('Repeticiones', { exact: true }).fill('8');
  await row.getByRole('button', { name: 'Completar serie' }).click();
  await row.getByRole('button', { name: 'Desmarcar serie' }).waitFor();
  await page.getByRole('button', { name: 'Finalizar entrenamiento' }).click();
  await page.getByRole('button', { name: 'Confirmar cierre' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar día 1' })).toBeVisible();
  await page.goto('/inicio');
  await page.locator('.hero').waitFor();
  await capture('home');
  await page.goto('/entrenamientos');
  await page.locator('.routine-tile').first().waitFor();
  await capture('workouts');
  await page.locator('.routine-tile a').first().click();
  await page.locator('img.thumb').first().waitFor();
  await capture('detail');
  await page.goto('/entrenamientos?vista=biblioteca');
  await expect(page.locator('img.thumb')).toHaveCount(131);
  await capture('library');
  await page.goto('/calendario');
  await page.locator('.month-grid').waitFor();
  await capture('calendar');
  await page.goto('/progreso');
  await page.locator('canvas').first().waitFor();
  await capture('progress');
  await page.goto('/perfil');
  await page.locator('.sync').waitFor();
  await capture('profile');
  await page.goto('/entrenamientos');
  await page.getByRole('button', { name: 'Iniciar día 1' }).click();
  await page.locator('ol li summary').first().click();
  await page.getByRole('button', { name: 'Añadir serie' }).first().click();
  await page.locator('.set-line').first().waitFor();
  await capture('active');
});
