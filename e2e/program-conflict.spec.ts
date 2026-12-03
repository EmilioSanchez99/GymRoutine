import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('dos instalaciones conservan una edición de rutina incompatible hasta elegir una versión', async ({
  page,
  browser,
  baseURL,
  context,
}) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[19];
  const open = async (p: Page) => {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Ver entrenamientos' }).click();
    await p.getByRole('link', { name: /Mis rutinas/ }).click();
  };
  const confirmed = async (p: Page) => {
    await p.goto('/perfil');
    await expect(p.getByText('Sincronizado · 0 pendientes')).toBeVisible({ timeout: 45000 });
  };
  const card = (p: Page, name: string) =>
    p.locator('article').filter({ has: p.getByRole('heading', { name, exact: true }) });
  const rename = async (p: Page, name: string) => {
    const original = card(p, 'Gimnasio + escalada (copia)');
    await original.getByRole('button',{name:/Acciones de /}).click();
    await original.getByRole('button', { name: 'Editar rutina' }).click();
    await p.getByLabel('Nombre de la rutina').fill(name);
    await p.getByRole('button', { name: '5. Resumen' }).click();
    await p.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
    await expect(card(p, name)).toBeVisible();
  };
  await open(page);
  await card(page, 'Gimnasio + escalada').getByRole('button',{name:/Acciones de /}).click();
  await page.getByRole('button', { name: 'Duplicar rutina' }).click();
  await expect(card(page, 'Gimnasio + escalada (copia)')).toBeVisible();
  await confirmed(page);
  const remote = await browser.newContext({ baseURL });
  try {
    const second = await remote.newPage();
    await open(second);
    await expect(card(second, 'Gimnasio + escalada (copia)')).toBeVisible();
    await page.goto('/entrenamientos?vista=rutinas');
    await context.setOffline(true);
    await remote.setOffline(true);
    await rename(page, 'Fuerza A');
    await rename(second, 'Fuerza B');
    await context.setOffline(false);
    await confirmed(page);
    await remote.setOffline(false);
    await expect(second.getByRole('heading', { name: 'Edición simultánea' })).toBeVisible({ timeout: 45000 });
    await expect(card(second, 'Fuerza B')).toBeVisible();
    await second.getByRole('button', { name: 'Usar la versión recibida' }).click();
    await expect(card(second, 'Fuerza A')).toBeVisible();
    await confirmed(second);
  } finally {
    await remote.close();
  }
});
