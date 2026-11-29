import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const [account] = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'));

test('navega, abre y cierra el modal y recupera el shell sin conexión', async ({ page, context }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/acceso$/);
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu entrenamiento');
  for (const title of ['Entrenamientos', 'Calendario', 'Progreso', 'Perfil']) {
    await page.getByRole('navigation').getByRole('link', { name: title, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title==='Progreso'?'Tu progreso':title);
    await expect(page.getByRole('link', { name: title, exact: true })).toHaveAttribute('aria-current', 'page');
  }
  await page.getByRole('button', { name: 'Acerca de GymRoutine' }).click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await expect(modal).toBeHidden();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    await fetch('/ngsw/state');
  });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Perfil');
  await page.getByRole('link', { name: 'Inicio', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu entrenamiento');
});
