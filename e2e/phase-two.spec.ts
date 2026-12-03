import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('edita el plan offline y conserva fotos, técnicas y descanso al reabrir',async({page,context})=>{
  const account=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!,'utf8'))[4];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('link',{name:'Ver entrenamientos'}).click();
  await page.getByRole('link',{name:/Explorar ejercicios/}).click();
  await expect(page.locator('img.thumb')).toHaveCount(131);
  for(const img of await page.locator('img.thumb').all()){
    expect(await img.evaluate(async e=>{const image=new Image();image.src=e.getAttribute('src')!;await image.decode();return image.width;})).toBeGreaterThan(100);
  }
  await context.setOffline(true);
  await page.locator('app-routine-panel>a').click();
  await page.locator('.routine-tile a').first().click();
  await page.getByRole('button',{name:'Editar',exact:true}).click();
  const first=page.locator('app-routine-panel');
  await first.getByLabel('Series planificadas').first().fill('5');
  await first.getByRole('button',{name:'Guardar series'}).first().click();
  await first.getByRole('button',{name:'Subir ejercicio'}).first().click();
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByText('Editar distribución semanal').click();
  await page.locator('app-routine-panel select').first().selectOption('2');
  await page.getByRole('button',{name:'Mes siguiente'}).click();
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  await page.getByLabel('Apariencia').selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await context.setOffline(false);
  if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
  await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible({timeout:25000});
  await page.getByRole('link',{name:'Entrenamientos',exact:true}).click();
  await page.getByRole('button',{name:'Iniciar día 1'}).click();
  const exercise=page.locator('ol > li').first();
  await expect(exercise.locator('strong').first()).toHaveText('Prensa de piernas');
  await exercise.locator('summary').first().click();
  await exercise.getByRole('button',{name:'Añadir serie'}).click();
  const form=exercise.locator('form');
  await form.getByLabel('Peso (kg)',{exact:true}).fill('25');
  await form.getByLabel('Repeticiones',{exact:true}).fill('8');
  await exercise.getByText('Ficha técnica · Prensa de piernas').click();
  await expect(exercise.getByRole('img')).toBeVisible();
  await expect(form.getByLabel('Repeticiones',{exact:true})).toHaveValue('8');
  await form.getByText('Técnicas de intensidad').click();
  await form.getByLabel('AMRAP').check();
  await form.getByLabel('Superserie con').selectOption({index:1});
  await form.getByLabel('Pausa (s)',{exact:true}).fill('10');
  await form.getByLabel('Trabajo tras pausa (reps)').fill('3');
  await form.getByRole('button',{name:'Añadir tramo Rest-Pause'}).click();
  await expect(form.getByText('Rest-Pause · 10 s de pausa · 3 reps',{exact:false})).toBeVisible();
  await form.getByRole('button',{name:'Añadir descarga'}).click();
  await form.locator('fieldset').getByLabel('Peso (kg)').fill('15');
  await form.locator('fieldset').getByLabel('Repeticiones').fill('6');
  await expect(page.getByRole('timer')).toHaveCount(0);
  await form.getByRole('button',{name:'Completar serie'}).click();
  await page.getByRole('button',{name:'Pausar',exact:true}).click();
  await expect(page.getByRole('button',{name:'Reanudar',exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:'Reanudar',exact:true})).toBeVisible();
  await page.getByLabel('Duración manual (s)').fill('1');
  await page.getByRole('button',{name:'Aplicar duración'}).click();
  await page.getByRole('button',{name:'Reanudar'}).click();
  await expect(page.getByText('Descanso terminado',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  await page.getByLabel('Apariencia').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
});

test('abre las 23 fichas en sesión, completa con teclado y conserva el histórico al editar el plan',async({page,browser,baseURL})=>{
  const account=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!,'utf8'))[5];
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('link',{name:'Ver entrenamientos'}).click();
  await page.getByRole('link',{name:/Explorar ejercicios/}).click();
  await expect(page.locator('img.thumb')).toHaveCount(131);
  await page.locator('app-routine-panel>a').click();
  let seen=0;
  for(const day of [1,2,3]){
    await page.getByRole('button',{name:'Iniciar día '+day}).click();
    const entries=page.locator('ol > li');
    const n=[7,7,9][day-1];
    await expect(entries).toHaveCount(n);
    for(let i=0;i<n;i++){
      const entry=entries.nth(i);
      await entry.locator('summary').first().focus();
      await page.keyboard.press('Enter');
      const card=entry.getByText(/^Ficha técnica · /);
      await card.focus();
      await page.keyboard.press('Enter');
      await expect(entry.getByRole('img')).toBeVisible();
      seen++;
    }
    if(day===1){
      const lift=entries.nth(1);
      await page.evaluate(()=>document.documentElement.style.zoom='2');
      await lift.getByRole('button',{name:'Añadir serie'}).focus();
      await page.keyboard.press('Enter');
      const form=lift.locator('form');
      await form.getByLabel('Peso (kg)',{exact:true}).fill('15');
      await form.getByLabel('Repeticiones',{exact:true}).fill('6');
      expect(await form.ariaSnapshot()).toContain('Completar serie');
      await form.getByRole('button',{name:'Completar serie'}).focus();
      await page.keyboard.press('Enter');
      await expect(form.getByRole('button',{name:'Desmarcar serie'})).toBeVisible();
      await page.evaluate(()=>document.documentElement.style.zoom='1');
    }
    await page.getByRole('button',{name:'Finalizar entrenamiento'}).click();
    await page.getByRole('button',{name:'Confirmar cierre'}).click();
  }
  expect(seen).toBe(23);
  await page.getByRole('link',{name:'Calendario',exact:true}).click();
  await page.getByText('Editar distribución semanal').click();
  await page.locator('app-routine-panel select').first().selectOption('2');
  const session=page.locator('app-session-history button').filter({hasText:/Empuje/i}).first();
  await session.click();
  await expect(page.getByRole('row',{name:/15 kg 6 Completada/})).toBeVisible();
  await page.context().setOffline(true);
  await page.locator('app-session-history article a').nth(1).click();
  await expect(page.getByRole('heading',{name:'Prensa de piernas',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Volumen',exact:true}).click();
  await expect(page.getByText('Volumen por sesión',{exact:true}).first()).toBeVisible();
  await page.getByText('Historial cronológico de series').click();
  await expect(page.locator('details[open]').getByText(/15 kg × 6 reps/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Prensa de piernas',exact:true})).toBeVisible();
  await page.context().setOffline(false);
  await page.getByRole('link',{name:'Perfil',exact:true}).click();
  if(!await page.locator('details.sync').getAttribute('open') && !await page.getByRole('button',{name:'Sincronizar ahora'}).isVisible()) await page.locator('details.sync summary').click();
  await page.getByRole('button',{name:'Sincronizar ahora'}).click();
  await expect(page.getByText('Sincronizado · 0 pendientes')).toBeVisible({timeout:30000});
  const fresh=await browser.newContext({baseURL,viewport:{width:390,height:844}});
  try {
    const phone=await fresh.newPage();
    const login=async(credentials:typeof account)=>{
      await phone.getByLabel('Correo electrónico').fill(credentials.email);
      await phone.getByLabel('Contraseña',{exact:true}).fill(credentials.password);
      await phone.getByRole('button',{name:'Entrar'}).click();
      await phone.getByRole('link',{name:'Progreso',exact:true}).click();
    };
    await phone.goto('/acceso');
    await login(account);
    // En una instalación nueva la vista local se abre antes de terminar la primera descarga del historial.
    await expect(phone.locator('.cards article').filter({hasText:'Volumen externo'})).toContainText('90 kg', {timeout:30000});
    await expect(phone.locator('.cards article').filter({hasText:'Series efectivas'}).locator('strong')).toHaveText('1');
    await phone.getByRole('link',{name:'Perfil',exact:true}).click();
    await phone.getByRole('button',{name:'Cerrar sesión'}).click();
    await expect(phone).toHaveURL(/\/acceso$/);
    await expect(phone.getByRole('navigation',{name:'Navegación principal'})).toHaveCount(0);
    await login(JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!,'utf8'))[6]);
    await expect(phone.getByText('Todavía no hay entrenamientos registrados para esta selección.')).toBeVisible();
    await expect(phone.locator('.cards article').filter({hasText:'Series efectivas'}).locator('strong')).toHaveText('0');
  } finally {await fresh.close();}});
