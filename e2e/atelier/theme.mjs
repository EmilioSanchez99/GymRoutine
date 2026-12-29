import { strict as assert } from 'node:assert';
import { chromium, webkit } from 'playwright';
import { preview } from 'vite';

const out = 'docs/redesign-2.0/verification/F02/v2/';
const expected = new Map();
for (const [label, outDir] of [['control','.local/f01-control/dist/gymroutine/browser'],['F02','dist/gymroutine/browser']]) {
  const server = await preview({build:{outDir},preview:{host:'127.0.0.1',port:4188,strictPort:true}});
  try {
    for (const engine of [chromium,webkit]) {
      const browser = await engine.launch(engine===chromium ? {channel:'chrome'} : {});
      try {
        for (const mode of ['light','dark','system','invalid','blocked']) {
          if (label==='control' && ['invalid','blocked'].includes(mode)) continue;
          const page = await browser.newPage({viewport:{width:402,height:874},colorScheme:mode==='dark'?'light':'dark'});
          const errors = [];
          page.on('pageerror',e=>errors.push(e.message));
          await page.addInitScript(saved=>{
            if (saved==='blocked') Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
            else localStorage.setItem('gym-theme',saved);
            requestAnimationFrame(()=>{window.firstTheme=document.documentElement.dataset.theme});
          },mode);
          await page.goto('http://127.0.0.1:4188/acceso');
          await page.getByRole('heading',{name:'Iniciar sesión'}).waitFor({timeout:8000});
          const state = await page.evaluate(()=>{
            const app = getComputedStyle(document.querySelector('ion-app'));
            return {first:window.firstTheme,mode:document.documentElement.dataset.theme,
              color:app.color,atelier:app.getPropertyValue('--at-background')};
          });
          console.log(label,engine.name(),mode,state,errors);
          const id=engine.name()+'-'+mode;
          assert.equal(state.atelier,'');
          if (label==='control') expected.set(id,state.color);
          else {
            if (expected.has(id)) assert.equal(state.color,expected.get(id));
            if (['light','dark'].includes(mode)) assert.equal(state.first,mode);
            if (['invalid','blocked'].includes(mode)) assert.equal(state.mode,'system');
            assert.deepEqual(errors,[]);
          }
          if (['light','dark'].includes(mode)) {
            await page.screenshot({path:out+'access-'+label+'-'+id+'.png',animations:'disabled'});
          }
          await page.close();
        }
      } finally {await browser.close()}
    }
  } finally {await server.close()}
}
