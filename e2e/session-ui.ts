import {expect, type Page} from '@playwright/test';

export const editor=(page:Page)=>page.locator('app-set-editor form');
export const button=(page:Page,name:string)=>page.getByRole('button',{name,exact:true});
export async function overview(page:Page){
  if(await editor(page).isVisible())await button(page,'Volver a la sesión').click();
  await expect(page.locator('.signature')).toBeVisible();
}
export async function selectExercise(page:Page,exercise:string|number){
  const list=page.locator('.active-session ol button.exercise');
  const target=typeof exercise==='number'?list.nth(exercise):list.filter({has:page.getByText(exercise,{exact:true})});
  const name=await target.locator('b').innerText();
  await target.click();
  await expect(page.locator('.signature h1:visible,app-set-editor .heading .kicker:visible')).toContainText(name,{ignoreCase:true});
}
export async function register(page:Page,exercise:string|number){
  await selectExercise(page,exercise);
  if(!await editor(page).isVisible())await page.getByRole('button',{name:/^Registrar serie/}).click();
  await expect(editor(page)).toBeVisible();
  return editor(page);
}
export async function options(page:Page){
  await editor(page).locator('button.tech').click();
  await expect(page.getByRole('dialog',{name:'Opciones de serie'})).toBeVisible();
}
export async function closePanel(page:Page){
  await button(page,'Cerrar').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}
export async function committed(page:Page,index=0){
  const tab=editor(page).locator('.tabs button').nth(index);
  await expect(tab).toContainText('Completada');
  await tab.click();
  await expect(tab).toHaveAttribute('aria-current','step');
  await expect(editor(page).locator('h1')).toHaveText('Serie completada.');
}
export async function finishIncomplete(page:Page){
  await overview(page);
  await button(page,'Finalizar sesión').click();
  await button(page,'Guardar como incompleto').click();
  await expect(page.locator('.result')).toBeVisible();
  await button(page,'Volver a Plan').click();
}
export async function minimize(page:Page){
  await overview(page);
  await button(page,'Minimizar sesión').click();
  await expect(page.locator('.mini-session')).toBeVisible();
}
