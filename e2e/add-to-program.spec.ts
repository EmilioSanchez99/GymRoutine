import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('añade y configura desde el catálogo sin alterar la guía ni imponer una semana', async ({ page }) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[18];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('link', { name: 'Ver entrenamientos' }).click();
  await page.getByRole('link', { name: /Mis rutinas/ }).click();
  await page.getByRole('button', { name: 'Crear rutina', exact: true }).click();
  await page.getByLabel('Nombre de la rutina').fill('Sesiones libres');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Añadir entrenamiento' }).click();
  await page.getByLabel('Nombre del entrenamiento').fill('Core');
  await page.getByRole('button', { name: 'Listo' }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('button', { name: 'Configurar ejercicios' }).click();
  await page.getByRole('button', { name: 'Añadir ejercicio', exact: true }).click();
  await page.getByLabel('Buscar ejercicio').fill('Pallof');
  await page.getByRole('button', { name: 'Añadir Press Pallof' }).click();
  await page.getByRole('button', { name: 'Listo' }).click();
  await page.getByRole('button', { name: '5. Resumen' }).click();
  await page.getByRole('switch', { name: 'Activar al guardar' }).click();
  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  await expect(
    page.locator('article').filter({ has: page.getByRole('heading', { name: 'Sesiones libres' }) }),
  ).toContainText('Activa · 1 entrenamiento');
  await page.getByRole('link', { name: '‹ Entrenamientos' }).click();
  await page.getByRole('link', { name: /Explorar ejercicios/ }).click();
  await page.getByRole('searchbox').fill('Plancha lateral');
  await page.locator('.exercise-card > summary').filter({ hasText: 'Plancha lateral' }).click();
  await page.getByRole('link', { name: 'Añadir a mi rutina' }).click();
  await expect(page.getByLabel('Rutina de destino').locator('option:checked')).toHaveText('Sesiones libres');
  await page.getByLabel('Segundos mínimos').clear();
  await page.getByLabel('Segundos máximos').clear();
  await page.getByLabel('Segundos máximos').fill('45');
  await page.getByLabel('Segundos mínimos').fill('45');
  await page.getByLabel('Notas personales').fill('Por lado');
  await page.getByRole('button', { name: 'Confirmar incorporación' }).click();
  const routine = page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Sesiones libres' }) });
  await expect(routine).toContainText('2 ejercicios');
  await expect(routine).toContainText('Sin planificación semanal');
  await page.getByRole('link', { name: '‹ Entrenamientos' }).click();
  await page.locator('.routine-tile a').first().click();
  const card = page
    .locator('.exercise-card')
    .filter({ has: page.getByText('Plancha lateral', { exact: true }) });
  await card.locator('summary').first().click();
  await expect(card).toContainText('45 s');
  await expect(card).toContainText('Por lado');
});
