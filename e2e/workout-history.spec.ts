import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type {ExerciseSnapshot, PlannedExercise, SessionSnapshot} from '../src/app/workouts/account-database';

test('historial compacto, ejercicios y descargas con sesiones aisladas', async ({page,context,browserName}) => {
  const account=JSON.parse(readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'))[10];
  await page.setViewportSize({width:402,height:874});
  await page.goto('/acceso');
  await page.getByLabel('Correo electrónico').fill(account.email);
  await page.getByLabel('Contraseña',{exact:true}).fill(account.password);
  await page.getByRole('button',{name:'Entrar'}).click();
  await page.getByRole('navigation').getByRole('link',{name:'Plan',exact:true}).click();
  await page.locator('.routine-tile a').nth(0).waitFor();
  await page.goto('/entrenamientos?vista=biblioteca');
  await expect(page.locator('img.thumb')).toHaveCount(131);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.evaluate(async () => {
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
    for (const ago of Array.from({length: 16}, (_, i) => i + 1)) {
      const date = new Date('2026-12-02T19:10:45Z');
      date.setDate(date.getDate() - ago);
      const localDate = date.toISOString().slice(0, 10);
      const session: SessionSnapshot = {
        id: crypto.randomUUID(),
        userId: owner!,
        routineId: 'qa',
        routineName: 'Gimnasio',
        dayId: selected[0].day_id,
        dayName: 'Empuje y estabilidad',
        startedAt: date.toISOString(),
        localDate,
        timeZone: 'Europe/Madrid',
        status: ago === 1 ? 'incomplete' : 'completed',
        finishedAt: new Date(+date + 2100000).toISOString(),
        durationSeconds: 2100,
      };
      tx.objectStore('sessions').add(session);
      for (const entry of [...selected, entries.find(e => !selected.some(s => s.exercise_id === e.exercise_id))!]) {
        const exercise = catalog.find((c) => c.id === entry.exercise_id)!;
        const snapshot = {
          ...entry,
          id: crypto.randomUUID(),
          plannedEntryId: entry.id,
          exercise: entry === timed ? { ...exercise, name: 'Plancha lateral con apoyo de antebrazo y extensión de la pierna superior' } : exercise,
          sessionId: session.id,
        };
        tx.objectStore('snapshots').add(snapshot);
        if (!selected.includes(entry)) continue;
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
          rpe: 9,
          pauses: isTimed ? [] : [{ seconds: 15, amount: 2 }],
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
    
  });
  await page.goto('/calendario');
  const history=page.locator('app-session-history');
  const cards=history.locator('[data-session] button.toggle');
  await expect(cards).toHaveCount(16);
  const root=process.env.GYM_HISTORY_REVIEW;
  for(const width of [402,360,430]) {
    for(const theme of ['dark','light'] as const) {
      await page.setViewportSize({width,height:874});
      await page.emulateMedia({colorScheme:theme});
      for(const state of ['plegado','abierto']) {
        if(state==='abierto') {
          await cards.first().click();
          await expect(history.getByText('Sin series registradas.',{exact:true})).toBeVisible();
        }
        await history.evaluate(el=>el.scrollIntoView({block:'start'}));
        expect(await page.locator('main').evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
        if(root) await page.screenshot({animations:'disabled',path:root+'/'+browserName+'-'+theme+'-'+width+'-'+state+'.png'});
      }
      await history.locator('#history-back').click();
    }
  }
  await expect(cards.nth(1)).toContainText('Completada');
  await cards.nth(1).click();await expect(history).toContainText('Completada');
  await expect(history.getByRole('table')).toHaveCount(2);
  await history.getByText('Detalles de series', {exact:true}).first().click();
  await expect(history.getByText(/Rest-Pause 15 s/)).toContainText('RPE 9');
  await expect(history.getByRole('row', {name:/Descarga 1.*20 kg 6 Completada/})).toBeVisible();
});
