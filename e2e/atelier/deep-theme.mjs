import { chromium, webkit } from 'playwright';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';

const outDir = 'dist/gymroutine/browser';
const csp = readFileSync(outDir+'/_headers','utf8').match(/Content-Security-Policy: (.+)/)[1].trim();
const shell = JSON.parse(readFileSync(outDir+'/ngsw.json')).assetGroups[0].urls;
const script = readFileSync('public/theme.js','utf8').replaceAll('\r\n','\n');
const server = await preview({build:{outDir},preview:{host:'127.0.0.1',port:4189,strictPort:true,
  headers:{'Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}}});
const origin='http://127.0.0.1:4189';
const deep='/compartir/00000000-0000-4000-8000-000000000002';
try {
  for (const engine of [chromium,webkit]) {
    const browser=await engine.launch(engine===chromium?{channel:'chrome'}:{});
    try {
      for (const mode of ['light','dark','system']) {
        const system = mode==='dark'?'light':'dark';
        const ctx=await browser.newContext({colorScheme:system});
        const page=await ctx.newPage();
        const errors=[];
        page.on('pageerror',err=>errors.push(err.message));
        await page.addInitScript(saved=>{
          if (!localStorage.getItem('gym-theme')) {
            localStorage.setItem('gym-theme',saved);
            for (const key of ['gym-sound','gym-vibration','gym-lock-screen-rest']) localStorage.setItem(key,'true');
          }
          window.policyErrors=[];
          document.addEventListener('securitypolicyviolation',e=>window.policyErrors.push(e.violatedDirective));
          requestAnimationFrame(()=>{window.initial=document.documentElement.dataset.theme||'system'});
        },mode);
        async function open(path,offline=false,reload=false) {
          const response=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/theme.js'),{timeout:10000});
          if (reload) {
            await page.evaluate(url=>history.replaceState(null,'',url),path);
            await page.reload();
          } else await page.goto(origin+path);
          const resource=await response;
          assert.equal(resource.url(),origin+'/theme.js');
          assert.equal(resource.status(),200);
          assert.match(resource.headers()['content-type'],/javascript/);
          assert.equal((await resource.text()).replaceAll('\r\n','\n'),script);
          if (offline) assert.ok(resource.fromServiceWorker());
          await page.locator('ion-app').waitFor({timeout:8000});
          await page.waitForFunction(()=>window.initial!==undefined);
          const state=await page.evaluate(()=>[window.initial,localStorage.getItem('gym-theme'),
            ...['gym-sound','gym-vibration','gym-lock-screen-rest'].map(k=>localStorage.getItem(k)),...window.policyErrors]);
          assert.deepEqual(state,[mode,mode,'true','true','true']);
          console.log(engine.name(),mode,path,offline?'offline':'online',reload?'reload':'direct',resource.status(),resource.fromServiceWorker(),state);
        }
        await open(deep);
        await open(deep,false,true);
        await page.waitForFunction(async urls=>navigator.serviceWorker.controller &&
          (await Promise.all(urls.map(url=>caches.match(url)))).every(Boolean),shell);
        const color=()=>page.locator('ion-app').evaluate(el=>getComputedStyle(el).color);
        const before=await color();
        await page.emulateMedia({colorScheme:system==='dark'?'light':'dark'});
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        assert.equal(before!==await color(),mode==='system');
        await ctx.setOffline(true);
        await open('/perfil',true);
        await open(deep,true,true);
        assert.deepEqual(errors,[]);
        await ctx.close();
      }
    } finally {await browser.close()}
  }
} finally {await server.close()}
