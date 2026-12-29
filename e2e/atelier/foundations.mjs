import { chromium, webkit } from 'playwright';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { preview } from 'vite';

const out = 'docs/redesign-2.0/verification/F02/v2/';
const spec = JSON.parse(readFileSync('docs/redesign-2.0/design-tokens.json'));
const server = await preview({build:{outDir:'.local/f02-sw/browser'},preview:{host:'127.0.0.1',port:4186,strictPort:true}});
const sizes = {home:[402,874], compact:[320,700], tablet:[768,1024], desktop:[1440,900],
  narrow:[360,780], wide:[430,932], landscape:[874,402]};
const origin = 'http://127.0.0.1:4186';
const values = {};
function flatten(obj, prefix = '') {
  for (const [key,v] of Object.entries(obj)) {
    const name = prefix + key.replace(/[A-Z]/g, c => '-' + c.toLowerCase());
    if (typeof v === 'object') flatten(v, name + '-');
    else if (key === 'safeArea') {
      for (const side of ['top','right','bottom','left']) values[name+'-'+side] = v.replace('*',side);
    } else values[name] = String(v) + (typeof v !== 'number' || /weight|line-height/.test(name) ? '' : name.startsWith('motion-') ? 'ms' : 'px');
  }
}
for (const k of ['brand','font','space','radius','stroke','size','elevation','motion','layout']) flatten({[k]:spec[k]});
function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map(x => parseInt(x,16)/255)
    .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  return rgb[0]*.2126 + rgb[1]*.7152 + rgb[2]*.0722;
}
for (const [theme, palette] of Object.entries(spec.color)) {
  for (const [fg,bg] of [['foreground','background'],['muted','background'],['danger','background'],
    ['warning','background'],['success','background'],['onAccent','accent'],['onDanger','danger'],
    ['controlBorder','background'],['focus','background'],['foreground','selected'],['foreground','surface'],['muted','surface'],['focus','selected'],['focus','surface'],['accent','selected'],['controlBorder','surface'],['warning','selected'],['controlBorder','selected']]) {
    const pair = [fg,bg].map(k => luminance(palette[k])+.05);
    const ratio = Math.max(...pair)/Math.min(...pair);
    console.log(theme,fg,bg,ratio.toFixed(2));
    if (bg==='selected' && ['warning','controlBorder'].includes(fg)) {
      console.log('Restringido para F03',theme,fg,ratio);
      continue;
    }
    assert.ok(ratio >= (['controlBorder','focus'].includes(fg) ? 3 : 4.5));
  }
}
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch(engine === chromium ? {channel:'chrome'} : {});
    try {
      const ctx = await browser.newContext({colorScheme:'light',reducedMotion:'reduce'});
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(origin+'/?fundamentos');
      await page.locator('.proof').waitFor();
      for (const theme of ['light','dark']) {
        await page.emulateMedia({colorScheme:theme});
        flatten(spec.color[theme]);
        for (const [id,[width,height]] of Object.entries(sizes)) {
          await page.setViewportSize({width,height});
          await page.evaluate(async () => {await document.fonts.ready});
          const result = await page.evaluate(expected => {
            const css = getComputedStyle(document.documentElement);
            const differences = Object.entries(expected).filter(([key,v]) => {
              const actual = css.getPropertyValue('--at-'+key).trim();
              if (key.startsWith('layout-safe-area-')) return !/^\d+(\.\d+)?px$/.test(actual);
              if (/^\d+ms$/.test(v)) return parseFloat(actual)*(actual.endsWith('ms')?1:1000)!==parseFloat(v);
              const normalize = s => s.toLowerCase().replace(/\s/g,'').replace(/#ffffff/g,'#fff');
              return normalize(actual)!==normalize(v);
            });
            return {differences, overflow:document.documentElement.scrollWidth>innerWidth,
              icon:getComputedStyle(document.querySelector('svg')).width,
              fonts:[...document.fonts].map(f=>[f.family,f.status]),
              heading:document.querySelector('h1').getBoundingClientRect().height};
          },values);
          console.log(engine.name(),theme,id,JSON.stringify(result));
          assert.deepEqual(result.differences,[]);
          assert.equal(result.overflow,false);
          assert.equal(result.icon,'21px');
          assert.equal(result.fonts.filter(f=>f[1]==='loaded').length,2);
          await page.screenshot({path:out+engine.name()+'-'+id+'-'+theme+'.png'});
        }
        await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
        const audit = await page.evaluate(async () => (await window.axe.run()).violations.map(v=>[v.id,v.impact]));
        console.log('axe',theme,audit);
        assert.ok(!audit.some(v=>['critical','serious'].includes(v[1])));
      }
      await page.locator('header button').click();
      await page.waitForSelector('html[data-theme=light]');
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
      await page.locator('.proof').waitFor();
      await page.evaluate(async () => {
        await navigator.serviceWorker.register('/ngsw-worker.js');
        await navigator.serviceWorker.ready;
      });
      const assets = JSON.parse(readFileSync('.local/f02-sw/browser/ngsw.json')).assetGroups[0].urls;
      await page.waitForFunction(async urls => (await Promise.all(urls.map(url=>caches.match(url)))).every(Boolean),assets);
      await page.goto(origin+'/');
      await page.locator('.stepper').first().waitFor();
      for (const mode of ['light','dark']) {
        await page.evaluate(theme=>document.documentElement.dataset.theme=theme,mode);
        const row = await page.locator('.series').evaluate(el=>{
          const button = getComputedStyle(el.querySelector('button'));
          return {background:getComputedStyle(el).backgroundColor,border:button.borderStyle,
            warning:el.querySelectorAll('.warning').length,button:button.backgroundColor};
        });
        console.log('selected',engine.name(),mode,row);
        assert.equal(row.warning,0);
        assert.equal(row.border,'none');
      }
      await page.evaluate(()=>document.documentElement.dataset.theme='light');
      const served = [];
      page.on('response', r => {
        if (r.url().endsWith('.woff2')) served.push([new URL(r.url()).pathname,r.fromServiceWorker()]);
      });
      await ctx.setOffline(true);
      await page.waitForSelector('html[data-theme=light]');
      await page.reload();
      await page.locator('.stepper').first().waitFor();
      const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family);
      });
      console.log(engine.name(),'offline',assets.length,fonts,errors);
      console.log('SW responses',served);
      assert.equal(fonts.length,2);
      assert.equal(served.length,2);
      assert.ok(served.every(([,worker])=>worker));
      await page.getByRole('button',{name:'Técnica',exact:true}).click();
      const panel = page.locator('.technique');
      await panel.waitFor();
      const light = await panel.evaluate(el=>getComputedStyle(el).backgroundColor);
      await page.evaluate(()=>document.documentElement.dataset.theme='dark');
      const dark = await panel.evaluate(el=>getComputedStyle(el).backgroundColor);
      assert.notEqual(light,dark);
      await page.keyboard.press('Escape');
      await panel.waitFor({state:'hidden'});
      assert.equal(await page.locator('.technique').count(),0);
      console.log('Overlay',light,dark);
      assert.deepEqual(errors,[]);
      await ctx.close();
      const blocked = await browser.newPage();
      await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}}));
      await blocked.goto(origin+'/?fundamentos');
      await blocked.locator('header button').click();
      await blocked.waitForSelector('html[data-theme=dark]');
      console.log(engine.name(),'storage blocked OK');
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
