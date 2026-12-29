import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('añade y configura desde el catálogo sin alterar la guía ni imponer una semana', async ({ page }) => {
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[18];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  await page.getByRole('link', { name: /Mis rutinas/ }).click();
  await page.getByRole('button', { name: '+ Crear rutina', exact: true }).click();
  await page.getByLabel('Nombre de la rutina').fill('Sesiones libres');
  await page.getByRole('button', { name: '+ Día' }).click();
  await page.getByLabel('Nombre del entrenamiento').fill('Core');
  await page.getByRole('button', { name: 'Listo' }).click();
  await page.getByRole('button', { name: '+ Añadir ejercicio', exact: true }).click();
  await page.getByLabel('Buscar ejercicio').fill('Pallof');
  await page.getByRole('button', { name: 'Añadir Press Pallof' }).click();
  await page.getByRole('button', { name: 'Listo' }).click();
  await page.getByRole('checkbox', { name: 'Activar al guardar' }).click();
  await page.getByRole('button', { name: 'Guardar rutina', exact: true }).click();
  await expect(
    page.locator('article').filter({ has: page.getByRole('heading', { name: 'Sesiones libres' }) }),
  ).toContainText(/Activa[\s\S]*1 entrenamiento/);
  await page.getByRole('link', { name: '← Plan' }).click();
  await page.getByRole('link', { name: /Explorar ejercicios/ }).click();
  await page.getByRole('searchbox').fill('Plancha lateral');
  await page.getByRole('link', { name: /Añadir a mi rutina · Plancha lateral/ }).click();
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
  await routine.locator('.routine-name').click();await expect(page.locator('.routine-block').filter({hasText:'Sesiones libres'})).toContainText('Sin planificación semanal');await page.goto('/entrenamientos?vista=rutinas');
  await page.getByRole('link', { name: '← Plan' }).click();
  await page.locator('.routine-tile a').first().click();
  const card = page
    .locator('.exercise-link')
    .filter({hasText:'Plancha lateral'});
  await card.click();
  await expect(card).toContainText('45 s');
  await expect(page.locator('.exercise-sheet')).toContainText('Por lado');
});
