import { expect, test } from '@playwright/test';

const evidence = 'docs/redesign-2.0/verification/F03';
const axeScript = 'node_modules/axe-core/axe.min.js';

test('edición, error recuperable, confirmación y reordenación', async ({ page }) => {
  await page.goto('/');
  const weight = page.getByLabel('Peso (kg)', { exact: true });
  const register = page.getByRole('button', { name: 'Confirmar serie' });
  const technique = page.getByRole('button', { name: 'Técnica', exact: true });
  await technique.click();
  const cdkDialog = page.getByRole('dialog', { name: 'Técnica de jalón al pecho' });
  await expect(cdkDialog.getByRole('button', { name: 'Cerrar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(cdkDialog).toBeHidden();
  await expect(technique).toBeFocused();
  await weight.fill('');
  await register.click();
  await expect(page.getByRole('alert')).toContainText('Introduce un peso');

  const menu = page.getByRole('button', { name: 'Acciones de serie' });
  await menu.focus();
  await menu.press('ArrowDown');
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Opciones de serie' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Cerrar' })).toBeFocused();
  await dialog.getByLabel('Incremento de peso').selectOption({ label: '0,5 kg' });
  await dialog.getByLabel('Simular fallo al guardar').check();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await weight.fill('57,5');
  await page.getByRole('button', { name: 'Aumentar peso' }).click();
  await expect(weight).toHaveValue('58');
  await register.click();
  await expect(page.getByRole('alert')).toContainText('Error de guardado simulado');
  await expect(weight).toHaveValue('58');
  await weight.fill('0');
  await register.click();
  await expect(page.getByText('Serie confirmada', { exact: true })).toBeVisible();
  await expect(register).toBeDisabled();
  await page.getByRole('button', { name: 'Minimizar' }).click();
  await expect(register).toBeHidden();
  await page.getByRole('button', { name: 'Recuperar' }).click();
  await expect(register).toBeVisible();
  await page.getByRole('button', { name: 'Subir Remo sentado' }).click();
  await expect(page.getByRole('listitem').first()).toContainText('Remo sentado');
  await expect(page.getByText('Remo sentado, posición 1 de 3')).toBeVisible();
});

test('temas, tamaños, capturas y axe', async ({ page }, info) => {
  const viewports = [
    { width: 320, height: 700 }, { width: 360, height: 800 }, { width: 402, height: 874 },
    { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1440, height: 900 },
    { width: 874, height: 402 },
  ];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Tema oscuro' }).click();
    for (const size of viewports) {
      await page.setViewportSize(size);
      await expect(page.getByRole('button', { name: 'Confirmar serie' })).toBeInViewport();
      expect(await page.locator('main').evaluate((main) => main.scrollWidth)).toBeLessThanOrEqual(size.width);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      expect(await page.locator('.content').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await page.evaluate(() => ['Fraunces', 'Manrope'].every(family =>
        Array.from(document.fonts).some(face => face.family === family && face.status === 'loaded')))).toBe(true);
      await page.screenshot({ path: (evidence + '/' + 'atelier-' + info.project.name + '-' + theme + '-' + size.width + '.png') });
    }
    await page.setViewportSize({ width: 402, height: 874 });
    await page.addScriptTag({ path: axeScript });
    const violations = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: typeof import('axe-core') }).axe;
      return (await axe.run()).violations.filter(({ impact }) => impact === 'critical' || impact === 'serious');
    });
    expect(violations).toEqual([]);
  }
});

test('tiempos locales de diálogo y confirmación de muestra', async ({ page }, info) => {
  const durations: { dialog: number; simulatedConfirmation: number }[] = [];
  for (let repetition = 0; repetition < 5; repetition++) {
    await page.goto('/');
    const measure = await page.evaluate(async () => {
      const byText = (text: string) => Array.from(document.querySelectorAll('button'))
        .find((button) => button.textContent?.trim() === text)!;
      const waitFor = (condition: () => boolean) => new Promise<number>((resolve) => {
        function frame(): void {
          if (condition()) resolve(performance.now());
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });

      const dialogStart = performance.now();
      byText('Técnica').click();
      const dialogEnd = await waitFor(() => Boolean(document.querySelector('cdk-dialog-container')));
      document.querySelector<HTMLButtonElement>('cdk-dialog-container button')!.click();

      const confirmationStart = performance.now();
      byText('Confirmar serie').click();
      const confirmationEnd = await waitFor(() => document.body.textContent!.includes('Serie confirmada'));
      return { dialog: dialogEnd - dialogStart, simulatedConfirmation: confirmationEnd - confirmationStart };
    });
    durations.push(measure);
  }
  console.info(info.project.name + ' ' + JSON.stringify(durations));
});


test('Atrás, foco, menú, valores inválidos y estados con axe', async ({ page }, info) => {
  await page.setViewportSize({width: 402, height: 874});
  await page.goto('/?qa=serie');
  await page.addScriptTag({path: axeScript});
  const audit = async (name: string) => {
    await page.screenshot({path: (evidence + '/' + info.project.name + '-' + name + '.png')});
    const issues = await page.evaluate(async () => {
      const axe = (window as unknown as { axe: typeof import('axe-core') }).axe;
      return (await axe.run()).violations.filter(v => ['serious','critical'].includes(v.impact ?? ''))
        .map(v => [v.id, v.nodes.map(n => n.target)]);
    });
    expect.soft(issues, name).toEqual([]);
  };
  const button = (name: string) => page.getByRole('button', {name, exact: true});
  const dialog = page.getByRole('dialog');
  const menu = button('Acciones de serie');
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await button('Tema oscuro').click();
    await button('Técnica').click();
    await expect(dialog).toBeVisible();
    await audit('dialog-' + theme);
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(button('Técnica')).toBeFocused();
    await menu.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(menu).toBeFocused();
    await menu.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
    await audit('menu-' + theme);
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem').last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('menuitem').first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await audit('sheet-' + theme);
    await page.goBack();
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
    await button('Minimizar').click();
    await page.goBack();
    await expect(button('Recuperar')).toBeHidden();
    await expect(button('Confirmar serie')).toBeVisible();
    await page.locator('#weight').fill('12x');
    await button('Confirmar serie').click();
    await expect(page.getByRole('alert')).toBeVisible();
    await audit('error-' + theme);
    await page.locator('#weight').fill('57.5');
    await button('Aumentar peso').click();
    await expect(page.locator('#weight')).toHaveValue('60');
  }
  await page.evaluate(() => document.documentElement.style.fontSize = '200%');
  await expect(button('Confirmar serie')).toBeInViewport();
  expect(await page.locator('.content').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
});

for (let run = 1; run <= Number((globalThis as typeof globalThis & { process: { env: Record<string,string> } }).process.env['FOCUS_RUNS'] ?? 1); run++) {
test('arrastre con ratón, foco y orden ' + run, async ({page, browser}, info) => {
  const events: string[] = [];
  page.on('console', msg => { if (msg.text().startsWith('order:')) events.push(msg.text()); });
  await page.addInitScript(() => {
    let trigger: Element | null = null;
    const record = (event: string) => {
      const current = document.activeElement;
      console.log('order:', event, current?.getAttribute('aria-label') ?? current?.tagName,
        trigger?.isConnected, Array.from(document.querySelectorAll('li')).map(row => row.textContent).join('/'));
    };
    document.addEventListener('keydown', e => {
      trigger = document.activeElement;
      record(e.key);
      requestAnimationFrame(() => record('frame'));
    }, true);
    for (const event of ['focusin','focusout','click']) document.addEventListener(event, () => record(event), true);
    new MutationObserver(() => { if (trigger) record('render'); }).observe(document, {childList:true, subtree:true});
  });
  try {
  await page.goto('/');
  const rows = page.getByRole('listitem');
  await rows.last().scrollIntoViewIfNeeded();
  const first = (await page.locator('.handle').first().boundingBox())!;
  const last = (await rows.last().boundingBox())!;
  await page.mouse.move(first.x + 12, first.y + 15);
  await page.mouse.down();
  await page.mouse.move(first.x + 12, last.y + 28, {steps: 16});
  await page.mouse.up();
  await expect(rows.last()).toContainText('Jalón al pecho');
  const up = page.getByRole('button', {name: 'Subir Jalón al pecho'});
  await up.press('Enter');
  await expect(up).toBeFocused();
  await expect(rows.nth(1)).toContainText('Jalón al pecho');
  await expect(page.locator('app-exercise-order [role=status]')).toHaveText('Jalón al pecho, posición 2 de 3');
  await expect(up).toBeFocused();
  await expect(rows).toHaveText([/Remo sentado/, /Jalón al pecho/, /Press de hombro/]);
  } finally {
    console.log(JSON.stringify({run, engine: info.project.name, version: browser.version(), events,
      focus: await page.evaluate(() => document.activeElement?.getAttribute('aria-label')),
      order: await page.locator('li').allTextContents(), announcement: await page.locator('app-exercise-order [role=status]').textContent()}));
  }
});
}

test('arrastre táctil emulado', async ({page, browserName}) => {
  test.skip(browserName !== 'chromium', 'La inyección CDP requiere Chromium');
  await page.setViewportSize({width: 402, height: 874});
  await page.goto('/');
  const rows = page.getByRole('listitem');
  await rows.last().scrollIntoViewIfNeeded();
  const first = (await page.locator('.handle').first().boundingBox())!;
  const last = (await rows.last().boundingBox())!;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', {enabled: true});
  const x = first.x + 15;
  const y = first.y + 15;
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y: y + (last.y + 25 - y) * i / 12}]});
  }
  await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
  await expect(rows.last()).toContainText('Jalón al pecho');
});


test('viewport reducido, cierre explícito y confirmación única', async ({page}, info) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/');
  const weight = page.locator('#weight');
  await expect(weight).toHaveAttribute('inputmode','decimal');
  await expect(page.locator('#reps')).toHaveAttribute('inputmode','numeric');
  await weight.focus();
  await page.setViewportSize({width: 360, height: 390});
  await expect(weight).toBeInViewport({ratio: 0.99});
  await expect(page.locator('.primary')).toBeInViewport();
  await page.screenshot({path: (evidence + '/' + info.project.name + '-reduced.png')});
  await page.setViewportSize({width: 360, height: 800});
  await page.getByRole('button', {name:'Técnica'}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Tab');
  await expect.poll(() => dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  await dialog.getByRole('button', {name:'Cerrar'}).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', {name:'Acciones de serie'}).press('Space');
  await page.getByRole('menuitem').first().press('Space');
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', {name:'Cerrar'}).click();
  await expect(dialog).toBeHidden();
  await page.locator('#reps').fill('1.5');
  await page.locator('.primary').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.locator('#reps').fill('10');
  await page.locator('.primary').evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(page.locator('.primary')).toBeDisabled();
  await expect(page.getByText('Serie confirmada', {exact:true})).toBeVisible();
  await expect(weight).toBeDisabled();
});

test('desplazamiento y memoria de laboratorio', async ({page}, info) => {
  await page.setViewportSize({width:360,height:500});
  await page.goto('/');
  await page.locator('.primary').waitFor();
  const samples = await page.locator('.content').evaluate(async el => {
    await document.fonts.ready;
    const frame = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
    const data = [];
    for (let run = 0; run < 5; run++) {
      const travel = el.scrollHeight - el.clientHeight;
      let previous = await frame();
      const intervals = [];
      for (let i = 1; i <= 30; i++) {
        el.scrollTop = travel * i / 30;
        const now = await frame();
        intervals.push(now - previous);
        previous = now;
      }
      const memory = (performance as Performance & {memory?: {usedJSHeapSize: number}}).memory;
      data.push({travel, maxFrame: Math.max(...intervals), slow: intervals.filter(v => v > 32).length,
        heap: memory?.usedJSHeapSize});
      el.scrollTop = 0;
    }
    return data;
  });
  expect(samples.every(s => s.travel > 0)).toBe(true);
  console.info(info.project.name + ' scroll ' + JSON.stringify(samples));
});

test('orden con límites, teclado, dos arrastres y anuncio', async ({page}) => {
  await page.goto('/');
  const rows = page.getByRole('listitem');
  const status = page.locator('app-exercise-order [role=status]');
  for (const [direction, index] of [['Subir',0],['Bajar',1],['Bajar',2],['Bajar',2],['Subir',1],['Subir',0]] as const) {
    const button = page.getByRole('button', {name: direction + ' Jalón al pecho'});
    await button.press('Space');
    await expect(rows.nth(index)).toContainText('Jalón al pecho');
    await expect(button).toBeFocused();
    if (direction !== 'Subir' || await status.textContent()) {
      await expect(status).toHaveText('Jalón al pecho, posición ' + (index + 1) + ' de 3');
    }
  }
  for (const name of ['Jalón al pecho','Remo sentado']) {
    await rows.last().scrollIntoViewIfNeeded();
    const first = (await page.locator('.handle').first().boundingBox())!;
    const last = (await rows.last().boundingBox())!;
    await page.mouse.move(first.x + 12, first.y + 15);
    await page.mouse.down();
    await page.mouse.move(first.x + 12, last.y + 28, {steps: 16});
    await page.mouse.up();
    await expect(rows.last()).toContainText(name);
    await expect(status).toHaveText(name + ', posición 3 de 3');
  }
});

test('catálogo enrutado, controles, estados, axe y retorno', async ({page},info) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  for (const theme of ['light','dark'] as const) {
    await page.emulateMedia({colorScheme:theme, reducedMotion:'reduce'});
    await page.setViewportSize({width:402,height:874});
    await page.goto('/?catalog=loading');
    const capture = async (id:string) => {
      await page.evaluate(async () => {await document.fonts.ready;});
      await page.screenshot({path:evidence+'/'+id+'-'+theme+'-'+info.project.name+'-402.png'});
      await page.addScriptTag({path:axeScript});
      const issues = await page.evaluate(async () => {
        const axe = (window as unknown as {axe:typeof import('axe-core')}).axe;
        return (await axe.run()).violations.map(v => [v.id,v.impact,v.nodes.map(n => n.target)]);
      });
      console.log(JSON.stringify({theme,id,issues}));
      expect.soft(issues.filter(v => v[1]==='critical'||v[1]==='serious')).toEqual([]);
    };
    const primary = page.getByRole('button',{name:'Confirmar',exact:true});
    await expect(primary).toBeVisible();
    await capture('loading');
    await primary.click();
    await expect(primary).toBeDisabled();
    await page.getByText('Restablecer ejemplo').click();
    await page.getByRole('link',{name:'Campos'}).click();
    await expect(page.locator('#count')).toHaveAttribute('aria-invalid','true');
    await capture('validation');
    await page.locator('#count').fill('12');
    await expect(page.locator('#load')).toHaveValue('60');
    await expect(page.locator('#count')).not.toHaveAttribute('aria-invalid','true');
    await page.getByRole('switch').check();
    await page.getByRole('slider').press('ArrowRight');
    await page.getByRole('link',{name:'Series'}).click();
    await expect(page.getByRole('table')).toBeVisible();
    await capture('table');
    await page.getByRole('button',{name:'Pendiente',exact:true}).click();
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByRole('link',{name:'Error',exact:true}).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await capture('syncError');
    await page.goBack();
    await expect(page.getByRole('table')).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('alert')).toBeVisible();
    await page.goto('/');
    await expect(page.locator('#weight')).toBeVisible();
    await capture('set');
    await page.getByText('Acciones de serie').click();
    await page.getByRole('menuitem',{name:'Opciones de serie'}).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await capture('tech');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  expect(errors).toEqual([]);
});

test('capas en Router, doble apertura, Atrás, Adelante y Escape', async ({page}) => {
  await page.goto('/?catalog=loading');
  const launch = page.getByRole('button',{name:'Eliminar',exact:true});
  await launch.evaluate(button => { (button as HTMLButtonElement).click(); (button as HTMLButtonElement).click(); });
  const first = page.getByRole('dialog',{name:'Confirmar eliminación'});
  await expect(first).toBeVisible();
  const details = first.getByText('Ver detalles');
  await details.click();
  await expect(page.getByRole('dialog',{name:'Detalles'})).toBeVisible();
  await page.goBack();
  await expect(details).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(launch).toBeFocused();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.goForward();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('link',{name:'Campos'}).click();
  await expect(page.locator('#load')).toBeVisible();
});
