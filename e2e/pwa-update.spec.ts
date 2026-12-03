import { chromium, expect, test } from '@playwright/test';
import { createServer } from 'node:https';
import { request } from 'node:http';
import {
  mkdtempSync,
  readFileSync,
  existsSync,
  mkdirSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';

test('dos builds HTTPS aplazan la actualización, confirman el arranque y permiten rollback', async ({
  browser,
  browserName,
}) => {
  test.setTimeout(200000);
  const directory = mkdtempSync(join(tmpdir(), 'gymroutine-https-'));
  const next = '.local/update-next-' + browserName;
  const baseline = process.env.GYMROUTINE_RELEASE_BASELINE;
  const current = process.env.GYMROUTINE_QA_BUILD || 'dist/gymroutine/browser';
  const roots = baseline ? [baseline, current] : [current, next + '/browser'];
  const cert = join(directory, 'cert.pem'),
    key = join(directory, 'key.pem');
  const openssl =
    process.platform === 'win32'
      ? 'C:/Program Files/Git/usr/bin/openssl.exe'
      : 'openssl';
  execFileSync(
    openssl,
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-addext',
      'subjectAltName=IP:127.0.0.1,DNS:localhost',
      '-keyout',
      key,
      '-out',
      cert,
    ],
    { stdio: 'ignore' },
  );
  if (!baseline) execFileSync(process.execPath, ['scripts/build.mjs', next, '--qa-next'], {
    stdio: 'pipe',
  });
  let version = 0,
    origin = '',
    broken = false,
    holdGym = false;
  const manifest = roots.map((root) =>
    JSON.parse(readFileSync(join(root, 'ngsw.json'), 'utf8')),
  );
  const [previous, target] = manifest.map(m => m.appData);
  if (baseline) {
    expect(previous.version).not.toBe(target.version);
    expect(target.version).toBe(JSON.parse(readFileSync('package.json', 'utf8')).version);
  }
  const server = createServer(
    { cert: readFileSync(cert), key: readFileSync(key) },
    (req, res) => {
      const path = new URL(req.url!, 'https://localhost').pathname;
      const headersFile = join(roots[version], '_headers');
      if (existsSync(headersFile)) {
        const policy = readFileSync(headersFile, 'utf8').match(
          /Content-Security-Policy: (.+)/,
        )?.[1];
        if (policy) res.setHeader('Content-Security-Policy', policy.trim());
      }
      if (holdGym && path === '/rest/v1/rpc/push_workout') {
        res.writeHead(503);
        res.end();
        return;
      }
      if (/^\/(auth|rest)\/v1\//.test(path)) {
        const upstream = request(
          {
            hostname: '127.0.0.1',
            port: 54321,
            path: req.url,
            method: req.method,
            headers: { ...req.headers, host: '127.0.0.1:54321' },
          },
          (r) => {
            res.writeHead(r.statusCode!, r.headers);
            r.pipe(res);
          },
        );
        upstream.on('error', () => {
          res.writeHead(502);
          res.end();
        });
        req.pipe(upstream);
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      const config = JSON.stringify({
        ...JSON.parse(readFileSync('public/local-config.json', 'utf8')),
        url: origin,
      });
      if (path === '/ngsw.json') {
        if (broken) {
          res.writeHead(503);
          res.end();
          return;
        }
        const m = manifest[version];
        m.hashTable['/local-config.json'] = createHash('sha1')
          .update(config)
          .digest('hex');
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(m));
        return;
      }
      if (path === '/local-config.json') {
        res.setHeader('Content-Type', 'application/json');
        res.end(config);
        return;
      }
      const name = basename(path);
      let file = join(roots[version], name);
      if (!existsSync(file) && name.includes('.'))
        file = join(roots[1 - version], name);
      if (!name || !name.includes('.'))
        file = join(roots[version], 'index.html');
      if (!existsSync(file)) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.setHeader(
        'Content-Type',
        file.endsWith('.js')
          ? 'application/javascript'
          : file.endsWith('.css')
            ? 'text/css'
            : file.endsWith('.png')
              ? 'image/png'
              : file.endsWith('.html')
                ? 'text/html'
                : 'application/json',
      );
      res.end(readFileSync(file));
    },
  );
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  origin = 'https://127.0.0.1:' + (server.address() as { port: number }).port;
  const pin = createHash('sha256')
    .update(
      new X509Certificate(readFileSync(cert)).publicKey.export({
        type: 'spki',
        format: 'der',
      }),
    )
    .digest('base64');
  const engine =
    browserName === 'chromium'
      ? await chromium.launch({
          args: ['--ignore-certificate-errors-spki-list=' + pin],
        })
      : browser;
  const context = await engine.newContext({
    baseURL: origin,
    ignoreHTTPSErrors: true,
    viewport: { width: 402, height: 874 },
  });
  const p = await context.newPage();
  p.on('pageerror', (err) => console.error(err.name));
  p.setDefaultTimeout(18000);
  async function shot(name: string) {
    const folder = (baseline ? 'docs/design/reviews/release-' + target.version + '/' : 'docs/design/reviews/f5/') + browserName;
    mkdirSync(folder, { recursive: true });
    for (const theme of ['light', 'dark'] as const) {
      await p.emulateMedia({ colorScheme: theme });
      for (const width of [360, 430, 402]) {
        await p.setViewportSize({ width, height: 874 });
        expect(
          await p
            .locator('app-updates .update-card')
            .first()
            .evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBe(true);
      }
      await p
        .locator('app-updates .update-card')
        .first()
        .scrollIntoViewIfNeeded();
      const controls = p.locator('app-updates .update-card').first().locator('button:visible, a:visible, summary:visible');
      const touchSizes = await controls.evaluateAll(items=>items.map(item=>item.getBoundingClientRect().height));
      expect(touchSizes.every(height=>height>=44)).toBe(true);
      await p.screenshot({
        path: resolve(folder, name + '-' + theme + '.png'),
        animations: 'disabled',
      });
    }
  }
  try {
    const account = JSON.parse(
      readFileSync(process.env.GYMROUTINE_QA_ACCOUNTS!, 'utf8'),
    )[13];
    await p.goto('/acceso');
    await p.getByLabel('Correo electrónico').fill(account.email);
    await p.getByLabel('Contraseña', { exact: true }).fill(account.password);
    await p.getByRole('button', { name: 'Entrar' }).click();
    await p.getByRole('link', { name: 'Ver entrenamientos' }).click();
    await expect
      .poll(
        () =>
          p.evaluate(
            async () =>
              !!(await navigator.serviceWorker.getRegistration())?.active,
          ),
        { timeout: 15000 },
      )
      .toBe(true);
    const other = await context.newPage();
    await other.goto('/perfil');
    await other
      .getByText('Versión instalada · ' + previous.version, { exact: true }).first()
      .waitFor();
    await p.bringToFront();
    holdGym = true;
    await p.getByRole('button', { name: 'Iniciar día 1' }).click();
    await p.locator('.active-session').waitFor();
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
    version = 1;
    await p.getByRole('button', { name: 'Buscar actualizaciones' }).click();
    await p.getByText('Actualización pendiente', { exact: true }).waitFor();
    await shot('aplazada');
    await expect(
      p.getByRole('button', { name: 'Actualizar ahora' }),
    ).toHaveCount(0);
    await p.getByRole('link', { name: 'Entrenamientos', exact: true }).click();
    const exercise = p.locator('.active-session ol li').filter({has:p.getByText('Extensión de cuádriceps',{exact:true})}).first();
    await exercise.locator('summary').first().click();
    await exercise.getByRole('button', { name: 'Añadir serie' }).click();
    await exercise.getByLabel('Peso (kg)', { exact: true }).fill('30');
    await exercise.getByLabel('Repeticiones', { exact: true }).fill('8');
    await exercise.getByRole('button', { name: 'Completar serie' }).click();
    await expect(
      exercise.getByRole('button', { name: 'Desmarcar serie' }),
    ).toBeVisible();
    await p.getByRole('button', { name: 'Finalizar entrenamiento' }).click();
    await p.getByRole('button', { name: 'Confirmar cierre' }).click();
    await expect(
      p.getByRole('button', { name: 'Iniciar día 1' }),
    ).toBeVisible();
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
    await p.getByText('Nueva versión disponible', { exact: true }).waitFor();
    await expect(p.getByText('Versión ' + target.version, { exact: true }).first()).toBeVisible();
    await expect(p.getByText(target.notes[0], { exact: true }).first()).toBeVisible();
    await shot('disponible');
    await p.getByRole('button', { name: 'Más tarde' }).click();
    await p.getByRole('link', { name: 'Inicio', exact: true }).click();
    await expect(p.locator('app-updates .update-card')).toHaveCount(0);
    await p.getByRole('link', { name: 'Perfil', exact: true }).click();
    await p.getByRole('button', { name: 'Actualizar ahora' }).waitFor();
    const durable = () =>
      p.evaluate(async () => {
        const owner = localStorage.getItem('gymroutine-last-account');
        const db = await new Promise<IDBDatabase>((ok, fail) => {
          const req = indexedDB.open('gymroutine-' + owner);
          req.onsuccess = () => ok(req.result);
          req.onerror = () => fail(req.error);
        });
        try {
          const tx = db.transaction([
            'sessions',
            'snapshots',
            'sets',
            'drops',
            'outbox',
            'training',
          ]);
          return await Promise.all(
            Array.from(tx.objectStoreNames).map(
              (name) =>
                new Promise((ok, fail) => {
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
    const cachesAndQuota = await p.evaluate(async () => {
      const urls = (
        await Promise.all(
          (await caches.keys()).map(async (key) =>
            (await (await caches.open(key)).keys()).map(
              (req) => new URL(req.url).pathname,
            ),
          ),
        )
      ).flat();
      const storage = await navigator.storage.estimate();
      return {
        privateResponse: urls.some((path) => /^\/(rest|auth)\/v1\//.test(path)),
        quota: storage.quota,
        usage: storage.usage,
      };
    });
    expect(cachesAndQuota.privateResponse).toBe(false);
    expect(cachesAndQuota.quota).toBeGreaterThan(0);
    const before = await durable();
    const prefs = () =>
      p.evaluate(() =>
        ['gym-theme', 'gym-sound', 'gym-vibration'].map((key) =>
          localStorage.getItem(key),
        ),
      );
    const previousPrefs = await prefs();
    await p.getByRole('button', { name: 'Actualizar ahora' }).click();
    await p.getByText('¡Estás al día!', { exact: true }).waitFor();
    await shot('completada');
    expect(await prefs()).toEqual(previousPrefs);
    await expect(
      other.getByText('Versión instalada · ' + previous.version, { exact: true }).first(),
    ).toBeVisible();
    expect(await durable()).toEqual(before);
    await expect(p.getByText('Versión instalada · ' + target.version, { exact: true }).first()).toBeVisible();
    await p.getByRole('button', { name: 'Entendido' }).click();
    if (baseline) {
      await p.getByText('Novedades de la versión', { exact: true }).click();
      await expect(p.getByText(target.notes[0].split(': ')[0], { exact: true })).toBeVisible();
      await shot('perfil');
      if (target.notes.length > 3) await p.getByText('Ver todas las novedades', { exact: true }).click();
      await expect(p.getByText(target.notes.at(-1).split(': ')[0], { exact: true })).toBeVisible();
      const reopened = await context.newPage();
      try {
        await reopened.goto('/perfil');
        await expect(reopened.getByText('Versión instalada · ' + target.version, { exact: true })).toBeVisible();
        await reopened.getByRole('button', { name: 'Buscar actualizaciones' }).click();
        await expect(reopened.getByText('Tienes la última versión disponible.')).toBeVisible();
      } finally {
        await reopened.close();
      }
    }
    await context.setOffline(true);
    await p.getByRole('button', { name: 'Buscar actualizaciones' }).click();
    await p.getByText(/Sin conexión. Puedes seguir/).waitFor();
    await shot('sin-conexion');
    broken = true;
    await context.setOffline(false);
    await p.getByRole('button', { name: 'Buscar actualizaciones' }).click();
    await p
      .getByRole('status')
      .filter({ hasText: /No se pudo/ })
      .waitFor();
    await shot('error');
    broken = false;
    manifest[0].timestamp = Date.now();
    version = 0;
    await p.getByRole('button', { name: 'Buscar actualizaciones' }).click();
    await p.getByRole('button', { name: 'Actualizar ahora' }).click();
    await p.getByText('¡Estás al día!', { exact: true }).waitFor();
    await expect(p.getByText('Versión instalada · ' + target.version, { exact: true })).toHaveCount(0);
    expect(await durable()).toEqual(before);
    holdGym = false;
    await p.goto('/calendario');
    await expect(p.locator('app-session-history')).toContainText('Empuje');
  } finally {
    await context.close();
    if (engine !== browser) await engine.close();
    server.closeAllConnections();
    await new Promise<void>((ok) => server.close(() => ok()));
    rmSync(directory, { recursive: true, force: true });
  }
});

test('un arranque interrumpido permite reintentar sin borrar el almacenamiento',async({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,serviceWorkers:'block'});
  try {
    const p=await ctx.newPage();
    await ctx.route('**/main-*.js',route=>route.abort());
    await p.goto('/acceso');
    await p.evaluate(()=>localStorage.setItem('qa-boot-retry','preservar'));
    const retry=p.getByRole('button',{name:'Reintentar'});
    await expect(retry).toBeVisible({timeout:20000});
    await ctx.unroute('**/main-*.js');
    await retry.click();await p.getByLabel('Correo electrónico').waitFor();
    expect(await p.evaluate(()=>localStorage.getItem('qa-boot-retry'))).toBe('preservar');
  } finally {await ctx.close();}
});
