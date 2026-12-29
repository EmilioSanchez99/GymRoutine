import { chromium, webkit } from 'playwright';
import { preview } from 'vite';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const root = '.local/b-sw/browser';
const server = await preview({build:{outDir:root}, preview:{host:'127.0.0.1',port:4188,strictPort:true}});
const origin = 'http://127.0.0.1:4188';
const assets = JSON.parse(readFileSync(root+'/ngsw.json')).assetGroups[0].urls;
const out = 'docs/redesign-2.0/verification/F03/';
try {
  for(const engine of [chromium,webkit]){
    const browser = await engine.launch(engine===chromium?{channel:'chrome'}:{});
    try {
      for(const colorScheme of ['light','dark']){
        const context=await browser.newContext({colorScheme,locale:'es-ES',reducedMotion:'reduce'});
        const page=await context.newPage();
        await page.goto(origin);
        await page.evaluate(()=>navigator.serviceWorker.register('/ngsw-worker.js').then(()=>true));
        await page.waitForFunction(async urls=>navigator.serviceWorker.controller &&
          (await Promise.all(urls.map(url=>caches.match(url)))).every(Boolean),assets);
        for(const view of ['','?catalog=loading','?catalog=validation','?catalog=set','?catalog=syncError']){
          await page.goto(origin+'/'+view);
          await page.locator('main').waitFor();
          await page.evaluate(()=>document.fonts.ready);
          for(const [width,height] of [[390,844],[320,700],[360,800],[430,932],[874,402]]){
            await page.setViewportSize({width,height});
            const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
            assert.ok(overflow<=0,JSON.stringify({view,width,overflow}));
            if(width===390 && !view) await page.screenshot({path:out+'registro-'+engine.name()+'-'+colorScheme+'-390.png'});
          }
          await page.setViewportSize({width:640,height:1100});
          await page.evaluate(()=>document.documentElement.style.zoom='2');
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
          if(!view){
            const entry=page.locator('#weight');
            await entry.focus();
            await entry.scrollIntoViewIfNeeded();
            await page.screenshot({path:out+'foco-'+engine.name()+'-'+colorScheme+'-200.png'});
          }
          console.log(engine.name(),colorScheme,view||'registro','reflow y zoom OK');
        }
        await context.setOffline(true);
        const response=await page.goto(origin+'/?fundamentos').catch(()=>null);
        console.log('INC-05',engine.name(),colorScheme,response?.status(),await page.locator('.proof').count());
        await context.close();
      }
    } finally {await browser.close()}
  }
} finally {await server.close()}
