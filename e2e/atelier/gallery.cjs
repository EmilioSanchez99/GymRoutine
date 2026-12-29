const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),pw=require('playwright');
const d='docs/redesign-2.0/verification/F02/v2/';
const refs=d+'../../../references/mockups/';
const images={};
for(const name of fs.readdirSync(d).filter(n=>n.endsWith('.png')))images[name]='data:image/png;base64,'+fs.readFileSync(d+name).toString('base64');
for(const id of ['home','compact','tablet','desktop','set'])for(const theme of ['light','dark']){
 const name=id+'-'+theme+'.webp';
 images[name]='data:image/webp;base64,'+fs.readFileSync(refs+name).toString('base64');
}
const html=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GymRoutine. · F02</title>
<style>
*{box-sizing:border-box}body{background:#ece8dd;color:#252a25;margin:auto;padding:2vw 4vw;font:15px/1.5 system-ui}
header{display:flex;justify-content:space-between;border-bottom:1px solid #777d70;align-items:center}h1{font:400 2.4rem Georgia;letter-spacing:-.05em;margin:.4em 0}
small,figcaption{font-size:.77rem;letter-spacing:.08em;text-transform:uppercase;font-weight:650}
nav{display:flex;flex-wrap:wrap;gap:12px;padding:20px 0}label{display:grid;gap:5px;font-size:.85rem}select,button{background:transparent;color:inherit;border:1px solid #777d70;padding:10px;font:inherit;min-height:44px}
button{align-self:end;background:#344733;color:white;cursor:pointer}main{display:flex;gap:2vw;justify-content:center;align-items:flex-start;overflow:auto}
figure{margin:0;min-width:0;flex:0 1 auto}img{display:block;width:100%;height:auto;border:1px solid #c3bfb1}figcaption{padding:10px 0}
main.actual{justify-content:flex-start}main.actual figure{flex:none}main.actual img{width:100%}p{max-width:85ch}
@media(max-width:650px){main{display:block}figure{margin:auto}img{max-width:100%}main.actual img{max-width:none}h1{font-size:1.75rem}}
</style>
<header><h1>GymRoutine.</h1><small>FORM Atelier / F02</small></header>
<nav><label>Muestra<select id="view"><option value="home">Hoy · 402 × 874</option><option value="compact">Registro · 320 × 700</option><option value="compactHome">Hoy · 320 × 700</option><option value="tablet">Tablet · 768 × 1024</option><option value="desktop">Escritorio · 1440 × 900</option><option value="narrow">360 × 780</option><option value="wide">430 × 932</option><option value="landscape">Horizontal</option><option value="access">Acceso · antes y después</option><option value="set">Registro de serie</option><option value="dialog">Diálogo y foco</option><option value="menu">Menú</option><option value="sheet">Panel inferior</option><option value="error">Error</option><option value="reduced">Altura reducida</option></select></label>
<label>Motor<select id="engine"><option value="chromium">Chromium</option><option value="webkit">WebKit</option></select></label>
<label>Tema<select id="theme"><option value="light">Claro</option><option value="dark">Oscuro</option></select></label>
<label id="size">Ancho del registro<select id="widths">${[402,320,360,430,768,874,1440].map(n=>'<option>'+n+'</option>').join('')}</select></label>
<button id="zoom">Escala CSS 1:1</button></nav>
<p id="note"></p><main></main>
<script>const images=${JSON.stringify(images)};
const $=id=>document.getElementById(id), main=document.querySelector('main');
function render(){
 const id=$('view').value,t=$('theme').value,e=$('engine').value,w=$('widths').value;
 const proof=['home','compactHome','tablet','desktop','narrow','wide','landscape'].includes(id);
 $('size').style.display=id==='set'?'grid':'none';$('theme').disabled=id==='reduced';
 const ref=(id==='set'&&w==='320'?'compact':id)+'-'+t+'.webp';
 const shot=engine=>id==='compact'?'atelier-'+engine+'-'+t+'-320.png':id==='compactHome'?engine+'-compact-'+t+'.png':id==='set'?'atelier-'+engine+'-'+t+'-'+w+'.png':engine+'-'+id+(id==='reduced'?'':'-'+t)+'.png';
 const compare=images[ref]&&(id!=='set'||w==='402'||w==='320');
 const pair=id==='access'?[[ 'access-control-'+e+'-'+t+'.png','Control 1.4.0'],['access-F02-'+e+'-'+t+'.png','F02']]:compare?[[ref,'Referencia aprobada'],[shot(e),e+' · F02']]:[[shot(e),e],[shot(e==='webkit'?'chromium':'webkit'),e==='webkit'?'Chromium':'WebKit']];
 $('note').textContent=id==='access'?'Acceso al producto en el mismo motor y tema. Compara los colores y las dimensiones de los campos.':proof?'Compara el encabezado, la sesión y la acción principal. La muestra sustituye el contenido inferior por estados y un campo decimal. Fraunces y Manrope cambian el ancho de los glifos frente a las fuentes de sustitución del atlas.':'Laboratorio con datos sintéticos. Revisa foco, legibilidad de cifras y áreas táctiles.';
 main.innerHTML=pair.map(([file,label])=>'<figure><figcaption>'+label+'</figcaption><img alt="'+label+'" data-file="'+file+'" src="'+images[file]+'"></figure>').join('');
 for(const img of document.images){
  const annotate=()=>{
   const file=img.dataset.file;
   const dpr=file.endsWith('.png') && file.includes('webkit') && !file.startsWith('access') && (file.startsWith('atelier-')||/dialog|sheet|error|menu|reduced/.test(file))?2:1;
   img.parentElement.style.width=(img.naturalWidth/dpr)+'px';
   img.previousElementSibling.textContent+=' · '+img.naturalWidth/dpr+' × '+img.naturalHeight/dpr+' CSS · DPR '+dpr+' · '+img.naturalWidth+' × '+img.naturalHeight+' px';
  };
  if(img.complete && img.naturalWidth) annotate(); else img.onload=annotate;
 }
}
document.querySelectorAll('select').forEach(el=>el.onchange=render);
$('zoom').onclick=()=>{$('zoom').textContent=main.classList.toggle('actual')?'Ajustar al ancho':'Escala CSS 1:1'};render();
</script></html>`;
fs.writeFileSync(d+'comparacion.html',html);
fs.writeFileSync('.local/v2-portable.html',html);
(async()=>{for(const engine of [pw.chromium,pw.webkit]){
 const b=await engine.launch(engine===pw.chromium?{channel:'chrome'}:{});
 try{const p=await b.newPage({offline:true});await p.goto(pathToFileURL(path.resolve('.local/v2-portable.html')).href);
 console.log(engine.name(),await p.evaluate(async()=>{for(const src of Object.values(images)){const img=new Image();img.src=src;await img.decode()}
 let count=0;
 for(const opt of document.querySelectorAll('#view option'))for(const t of ['light','dark'])for(const e of ['chromium','webkit'])for(const w of opt.value==='set'?[320,360,402,430,768,874,1440]:[402]){
   document.querySelector('#view').value=opt.value;
   document.querySelector('#engine').value=e;
   document.querySelector('#theme').value=t;
   document.querySelector('#widths').value=w;
   render();
   await Promise.all([...document.images].map(i=>i.decode()));
   const [ref,shot]=[...document.images].map(i=>i.dataset.file);
   if(ref.startsWith('compact-') && shot!=='atelier-'+e+'-'+t+'-320.png')throw Error(shot);
   if(ref.startsWith('set-') && shot!=='atelier-'+e+'-'+t+'-402.png')throw Error(shot);
   if(ref.endsWith('.webp')){
     const a=document.images[0], b=document.images[1];
     const scale=shot.includes('atelier-webkit')?2:1;
     if(a.naturalWidth*scale!==b.naturalWidth || a.naturalHeight*scale!==b.naturalHeight) throw Error(ref+' '+shot);
   }
   count++;
 }
 return [Object.keys(images).length,count]}));}finally{await b.close()}
}})()


