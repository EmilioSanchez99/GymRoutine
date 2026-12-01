import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

test('dos instalaciones resuelven una corrección incompatible y restauran el mismo registro', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(120000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[12];
  async function enter(p: Page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
  }
  async function synced(p: Page) {
    await p.goto('/perfil');
    await expect(p.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
  }
  await enter(page);
  await page.getByRole('switch', { name: 'Escalada y recuperación' }).check();
  await page.getByText('Salud y recuperación').waitFor();
  await page.goto('/entrenamientos?modulo=registro');
  await page.getByLabel('Duración (minutos)').fill('30');
  await page.getByRole('button', { name: 'Guardar sesión' }).click();
  await page.getByText('Corregir sesión').waitFor();
  const detail = page.url();
  await synced(page);
  const second = await browser.newContext({ baseURL });
  try {
    const b = await second.newPage();
    await enter(b);
    await synced(b);
    for (const p of [page, b]) {
      await p.goto(detail);
      await p.getByText('Corregir sesión').click();
      await p.getByLabel('Duración (minutos)').waitFor();
    }
    await second.setOffline(true);
    for (const [p, value] of [
      [page, '40'],
      [b, '50'],
    ] as const) {
      await p.getByLabel('Duración (minutos)').fill(value);
      await p.getByRole('button', { name: 'Guardar sesión' }).click();
      await p.getByText('Corregir sesión').waitFor();
    }
    await synced(page);
    await second.setOffline(false);
    await b.goto('/perfil');
    await b.locator('.sync summary').click();
    await expect(b.getByText('Dos cambios en el mismo registro')).toBeVisible({
      timeout: 30000,
    });
    await b.getByRole('button', { name: 'Conservar mi cambio' }).click();
    await expect(b.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
    const fresh = await browser.newContext({ baseURL });
    try {
      const c = await fresh.newPage();
      await enter(c);
      await synced(c);
      for (const p of [page, b, c]) {
        await p.goto('/perfil');
        await p.locator('.sync summary').click();
        await p.getByRole('button', { name: 'Sincronizar ahora' }).click();
        await p.goto(detail);
        await expect(p.getByText('50 min', { exact: true })).toBeVisible({
          timeout: 30000,
        });
        await p.goto('/entrenamientos?modulo=escalada');
        await expect(p.locator('app-training-page a.tile')).toHaveCount(1);
      }
    } finally {
      await fresh.close();
    }
  } finally {
    await second.close();
  }
});

test('dos gimnasios offline conservan sus sesiones y una edición concurrente se recupera como copia', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(150000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[12];
  const second = await browser.newContext({ baseURL });
  try {
    const b = await second.newPage();
    for (const p of [page, b]) {
      await p.goto('/acceso');
      await p.getByLabel('Correo electrónico').fill(account.email);
      await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
      await p.getByRole('button', { name: 'Entrar' }).click();
      await p.getByRole('link', { name: 'Ver entrenamientos' }).click();
      await expect(
        p.getByRole('button', { name: 'Iniciar día 1' }),
      ).toBeVisible();
      await p.evaluate(() => navigator.serviceWorker.ready);
      await p.context().setOffline(true);
    }
    for (const [p, day] of [
      [page, 1],
      [b, 2],
    ] as const) {
      await p.getByRole('button', { name: 'Iniciar día ' + day }).click();
      await p.locator('.active-session').waitFor();
      await p.context().setOffline(false);
      await p.goto('/perfil');
      await expect(p.locator('.sync summary')).toContainText(
        'Sincronizado · 0 pendientes',
        { timeout: 30000 },
      );
    }
    for (const p of [page, b]) {
      await p.goto('/entrenamientos');
      await p
        .getByRole('heading', { name: 'Sesiones en curso' })
        .waitFor({ timeout: 30000 });
      await p.getByRole('button', { name: /Empuje.*cuádriceps/ }).click();
      await expect(p.locator('.active-session h1')).toContainText('Empuje');
      await p.locator('ol li').first().locator('summary').first().click();
      await p.context().setOffline(true);
      await p
        .locator('ol li')
        .first()
        .getByText('Añadir serie', { exact: true })
        .click();
      await expect(p.locator('ol li').first().locator('form')).toHaveCount(1);
    }
    await page.getByRole('button', { name: 'Finalizar entrenamiento' }).click();
    await page.getByRole('button', { name: 'Confirmar cierre' }).click();
    await expect(page.locator('.active-session h1')).toContainText('Pierna');
    for (const p of [page, b]) {
      await p.context().setOffline(false);
      await p.goto('/perfil');
      await expect(p.locator('.sync summary')).toContainText(
        p === page ? 'Sincronizado · 0 pendientes' : 'Conflicto pendiente',
        { timeout: 30000 },
      );
    }
    await b.locator('.sync summary').click();
    await b.getByText('Conservar ambas sesiones', { exact: true }).click();
    await expect(b.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
    await b.goto('/entrenamientos');
    await expect(
      b.getByRole('button', { name: /Empuje.*cuádriceps/ }),
    ).toHaveCount(1);
  } finally {
    await second.close();
  }
});

test('dos instalaciones corrigen la planificación y una instalación nueva restaura la elección', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(100000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[12];
  async function edit(p: Page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Ver entrenamientos' }).waitFor();
    await p.goto('/calendario');
    await p.getByText('Editar distribución semanal').click();
    return p.locator('app-routine-panel select').first();
  }
  const other = await browser.newContext({ baseURL });
  try {
    const b = await other.newPage();
    const aField = await edit(page),
      bField = await edit(b);
    await b.context().setOffline(true);
    const slot = (await aField
      .locator('xpath=..')
      .evaluate((e) => e.firstChild?.textContent?.trim()))!;
    const start = await aField.inputValue(),
      first = String((Number(start) % 7) + 1),
      second = String((Number(first) % 7) + 1);
    await bField.selectOption(second);
    await aField.selectOption(first);
    await page.getByRole('link', { name: 'Perfil', exact: true }).click();
    await expect(page.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
    await b.context().setOffline(false);
    await b.getByRole('link', { name: 'Perfil', exact: true }).click();
    await b.locator('.sync summary').click();
    await b
      .getByRole('button', { name: 'Aplicar mi cambio' })
      .click({ timeout: 30000 });
    await expect(b.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
    const fresh = await browser.newContext({ baseURL });
    try {
      const c = await fresh.newPage();
      await edit(c);
      await expect(c.getByLabel(slot, { exact: false }).first()).toHaveValue(
        second,
      );
    } finally {
      await fresh.close();
    }
  } finally {
    await other.close();
  }
});

test('una descarga offline sobre una serie eliminada se recupera en otra sesión sin resucitar la serie', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(120000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[14];
  async function login(p: Page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Entrenamientos', exact: true }).click();
  }
  async function firstExercise(p: Page) {
    const exercise = p.locator('.active-session ol li').first();
    await exercise.locator('summary').first().click();
    return exercise;
  }
  async function synced(p: Page) {
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
    await expect(p.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
  }
  async function contents(p: Page) {
    return p.evaluate(async () => {
      const db = await new Promise<IDBDatabase>((ok, fail) => {
        const req = indexedDB.open(
          'gymroutine-' + localStorage.getItem('gymroutine-last-account'),
        );
        req.onsuccess = () => ok(req.result);
        req.onerror = () => fail(req.error);
      });
      try {
        const tx = db.transaction(['sessions', 'sets', 'drops']);
        return await Promise.all(
          ['sessions', 'sets', 'drops'].map(
            (name) =>
              new Promise<unknown[]>((ok, fail) => {
                const req = tx.objectStore(name).getAll();
                req.onsuccess = () => ok(req.result);
                req.onerror = () => fail(req.error);
              }),
          ),
        );
      } finally {
        db.close();
      }
    });
  }
  await login(page);
  await page.getByRole('button', { name: 'Iniciar día 1' }).click();
  const exercise = await firstExercise(page);
  await exercise.getByRole('button', { name: 'Añadir serie' }).click();
  await expect(exercise.locator('form')).toHaveCount(1);
  await synced(page);
  const original = await contents(page);
  const second = await browser.newContext({ baseURL }),
    fresh = await browser.newContext({ baseURL });
  try {
    const b = await second.newPage();
    await login(b);
    const other = await firstExercise(b);
    await expect(other.locator('form')).toHaveCount(1);
    await second.setOffline(true);
    await other.getByRole('button', { name: 'Añadir descarga' }).click();
    await expect(
      other.locator('fieldset legend').filter({ hasText: 'Descarga 1' }),
    ).toBeVisible();
    await page.goto('/entrenamientos');
    const remote = await firstExercise(page);
    await remote.getByRole('button', { name: 'Eliminar serie' }).click();
    await remote.getByRole('button', { name: 'Confirmar eliminación' }).click();
    await expect(remote.locator('form')).toHaveCount(0);
    await synced(page);
    await second.setOffline(false);
    await b.goto('/perfil');
    await b.locator('.sync summary').click();
    await b
      .getByRole('button', { name: 'Conservar ambas sesiones' })
      .click({ timeout: 30000 });
    await expect(b.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
    const result = await contents(b);
    expect(result.map((rows) => rows.length)).toEqual([2, 1, 1]);
    expect(result[1][0]).not.toMatchObject({
      id: (original[1][0] as { id: string }).id,
    });
    expect(result[2][0]).toMatchObject({
      setId: (result[1][0] as { id: string }).id,
    });
    const c = await fresh.newPage();
    await login(c);
    await expect.poll(() => contents(c), { timeout: 30000 }).toEqual(result);
    await page.reload();
    await expect.poll(() => contents(page), { timeout: 30000 }).toEqual(result);
  } finally {
    await second.close();
    await fresh.close();
  }
});

test('la elección de perfil conserva un objetivo editado en el otro dispositivo', async ({
  page,
  browser,
  baseURL,
}) => {
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[14];
  const second = await browser.newContext({ baseURL });
  try {
    const b = await second.newPage();
    for (const p of [page, b]) {
      await p.goto('/acceso');
      await p.getByLabel('Correo electrónico').fill(account.email);
      await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
      await p.getByRole('button', { name: 'Entrar' }).click();
      await p.getByRole('link', { name: 'Perfil', exact: true }).click();
      await p
        .getByRole('button', { name: /Datos personales y objetivos/ })
        .click();
      await expect(
        p.getByRole('button', { name: 'Guardar perfil' }),
      ).toBeEnabled();
    }
    await page
      .getByLabel('Objetivos', { exact: true })
      .fill('Escalar los jueves');
    await page.getByRole('button', { name: 'Guardar perfil' }).click();
    await page.getByText('Perfil guardado.').waitFor();
    await b.getByLabel('Nombre', { exact: true }).fill('Cuenta de ensayo');
    await b.getByRole('button', { name: 'Guardar perfil' }).click();
    await b.getByRole('button', { name: 'Aplicar mi propuesta' }).click();
    await b.getByText('Perfil guardado.').waitFor();
    await page.reload();
    await page
      .getByRole('button', { name: /Datos personales y objetivos/ })
      .click();
    await expect(page.getByLabel('Nombre', { exact: true })).toHaveValue(
      'Cuenta de ensayo',
    );
    await expect(page.getByLabel('Objetivos', { exact: true })).toHaveValue(
      'Escalar los jueves',
    );
  } finally {
    await second.close();
  }
});

test('fusiona sin intervención series distintas de una misma sesión', async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(100000);
  const account = JSON.parse(
    readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
  )[15];
  async function enter(p: Page) {
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Entrenamientos', exact: true }).click();
  }
  async function sync(p: Page) {
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
    await expect(p.locator('.sync summary')).toContainText(
      'Sincronizado · 0 pendientes',
      { timeout: 30000 },
    );
  }
  const second = await browser.newContext({ baseURL });
  try {
    await enter(page);
    await page.getByRole('button', { name: 'Iniciar día 1' }).click();
    await page.locator('.active-session').waitFor();
    await sync(page);
    const b = await second.newPage();
    await enter(b);
    await b.locator('.active-session').waitFor();
    await page.goto('/entrenamientos');
    for (const [p, index] of [
      [page, 0],
      [b, 1],
    ] as const) {
      const exercise = p.locator('.active-session ol li').nth(index);
      await exercise.locator('summary').first().click();
      await p.context().setOffline(true);
      await exercise.getByRole('button', { name: 'Añadir serie' }).click();
      await exercise
        .getByLabel('Repeticiones', { exact: true })
        .fill(String(7 + index));
      await exercise.getByRole('button', { name: 'Añadir serie' }).focus();
    }
    for (const p of [page, b]) {
      await p.context().setOffline(false);
      await sync(p);
    }
    for (const p of [page, b]) {
      await p.goto('/entrenamientos');
      for (const index of [0, 1]) {
        const exercise = p.locator('.active-session ol li').nth(index);
        await exercise.locator('summary').first().click();
        await expect(exercise.locator('form')).toHaveCount(1, {
          timeout: 30000,
        });
        await expect(
          exercise.getByLabel('Repeticiones', { exact: true }),
        ).toHaveValue(String(7 + index));
      }
    }
  } finally {
    await second.close();
  }
});
