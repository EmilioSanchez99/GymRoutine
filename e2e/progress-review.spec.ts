import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type {
  ExerciseSnapshot,
  PlannedExercise,
  SessionSnapshot,
} from '../src/app/workouts/account-database';
test('revisa el resumen y el detalle por variante con historial local aislado', async ({
  page,
  context,
  browserName,
}) => {
  test.setTimeout(180000);
  const root = process.env.GYMROUTINE_PROGRESS_REVIEW;
  const account = JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[10];
  async function capture(name: string) {
    await expect
      .poll(() => page.locator('main').evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
    if (root) {
      mkdirSync(root, { recursive: true });
      await page.screenshot({ path: join(root, browserName + '-' + name + '.png'), animations: 'disabled' });
    }
  }
  await page.setViewportSize({ width: 402, height: 874 });
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña', { exact: true }).fill(account.password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).waitFor();
  await page.goto('/progreso');
  await expect(
    page.getByText('Todavía no hay entrenamientos registrados para esta selección.'),
  ).toBeVisible();
  await capture('vacio');
  await page.goto('/entrenamientos?vista=biblioteca');
  await expect(page.locator('img.thumb')).toHaveCount(131);
  await page.goto('/progreso');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  const ids = await page.evaluate(async () => {
    const owner = localStorage.getItem('gymroutine-last-account');
    const req = indexedDB.open('gymroutine-' + owner);
    const db = await new Promise<IDBDatabase>((ok, fail) => {
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error);
    });
    const read = <T>(table: string) =>
      new Promise<T[]>((ok, fail) => {
        const r = db.transaction(table).objectStore(table).getAll();
        r.onsuccess = () => ok(r.result);
        r.onerror = () => fail(r.error);
      });
    const entries = await read<PlannedExercise>('entries'),
      catalog = await read<ExerciseSnapshot['exercise']>('catalog');
    const chest = catalog.find((c) => c.weight_convention === 'variant')!,
      timed = entries.find((e) => e.min_seconds !== null)!;
    const selected = [entries.find((e) => e.exercise_id === chest.id)!, timed];
    const tx = db.transaction(['sessions', 'snapshots', 'sets', 'drops'], 'readwrite');
    for (const ago of [80, 48, 25, 12, 1]) {
      const date = new Date();
      date.setDate(date.getDate() - ago);
      const localDate = date.toISOString().slice(0, 10);
      const session: SessionSnapshot = {
        id: crypto.randomUUID(),
        userId: owner!,
        routineId: 'qa',
        routineName: 'Gimnasio',
        dayId: selected[0].day_id,
        dayName: 'Entrenamiento de gimnasio',
        startedAt: date.toISOString(),
        localDate,
        timeZone: 'Europe/Madrid',
        status: 'completed',
        finishedAt: new Date(+date + 2100000).toISOString(),
        durationSeconds: 2100,
      };
      tx.objectStore('sessions').add(session);
      for (const entry of selected) {
        const exercise = catalog.find((c) => c.id === entry.exercise_id)!;
        const snapshot = {
          ...entry,
          id: crypto.randomUUID(),
          plannedEntryId: entry.id,
          exercise,
          sessionId: session.id,
        };
        tx.objectStore('snapshots').add(snapshot);
        const isTimed = entry === timed;
        const row = {
          id: crypto.randomUUID(),
          sessionId: session.id,
          snapshotId: snapshot.id,
          exerciseId: exercise.id,
          position: 1,
          category: 'normal',
          convention: isTimed ? exercise.weight_convention : ago === 12 ? 'machine' : 'bar',
          equipment: ago === 12 ? 'Máquina A' : '',
          side: entry.per_side ? 'derecho' : '',
          dumbbells: 1,
          grams: isTimed ? null : (80 - ago) * 250 + 30000,
          amount: isTimed ? 35 : 8,
          completedAt: date.toISOString(),
          failure: false,
          rir: 2,
          rpe: null,
        };
        tx.objectStore('sets').add(row);
        if (!isTimed)
          tx.objectStore('drops').add({
            id: crypto.randomUUID(),
            setId: row.id,
            position: 1,
            grams: 20000,
            amount: 6,
            failure: false,
            completedAt: row.completedAt,
          });
      }
    }
    await new Promise<void>((ok, fail) => {
      tx.oncomplete = () => ok();
      tx.onabort = () => fail(tx.error);
    });
    db.close();
    return [chest.id, timed.exercise_id];
  });
  await page.reload();
  await page.getByRole('button', { name: 'Todo', exact: true }).click();
  for (const width of [375, 390, 402, 430, 1280])
    for (const theme of ['dark', 'light'] as const) {
      await page.setViewportSize({ width, height: 874 });
      await page.emulateMedia({ colorScheme: theme });
      await page.locator('canvas').first().waitFor();
      await capture('resumen-' + width + '-' + theme);
    }
  await page.setViewportSize({ width: 402, height: 874 });
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const heading of ['Grupos musculares', 'Récords personales', 'Estadísticas detalladas']) {
    await page
      .getByText(heading, { exact: true })
      .first()
      .evaluate((el) => el.scrollIntoView({ block: 'start' }));
    if (heading === 'Estadísticas detalladas') {
      await page.getByText(heading, { exact: true }).click();
      const charts = page.locator('app-progress > details[open] > app-progress-chart');
      await expect(charts.nth(1)).toHaveCSS('margin-block-start', '12px');
      await expect(page.locator('.record + details.panel')).toHaveCSS('margin-block-start', '12px');
    }
    await capture(heading.split(' ')[0]);
  }
  for (const [i, id] of ids.entries()) {
    await page.goto('/progreso?ejercicio=' + id);
    await page.locator('.exercise h2').waitFor();
    await capture(i ? 'isometrico' : 'ejercicio');
    if (!i) {
      await expect(page.getByRole('group',{name:'Equipo y lado'}).getByRole('radio')).toHaveCount(2);
      await page.getByRole('button', { name: '1RM', exact: true }).click();
    }
    await page.getByText('Historial cronológico de series').click();
    await page.getByText('Ver entrenamiento completo').first().click();
    await capture('historial-' + i);
  }
});
