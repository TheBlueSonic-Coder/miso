// Run against a real, unmodified file. No game debug interface is required.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const file=process.argv.slice(2).find(f=>!f.startsWith('--'))||fileURLToPath(new URL('../outputs/clay/Porto Miao.html',import.meta.url));
const trace=process.argv.includes('--trace');
const hash=createHash('sha256').update(readFileSync(file)).digest('hex');
const browser=await chromium.launch({channel:'chrome',args:process.argv.includes('--native')?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const viewport=process.argv.includes('--desktop')?{width:1920,height:1080}:
  process.argv.includes('--wide')?{width:1280,height:764}:{width:800,height:500};
 const page=await browser.newPage({offline:true,viewport});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(()=>{
  // Observe GL submissions on the world canvas only, grouped by animation frame.
  const proto=WebGL2RenderingContext.prototype;
  let calls=0,triangles=0,last=0,size='';
  window.framesDrawn=[];
  for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
   const original=proto[name];
   proto[name]=function(...args){
    if(this.canvas.id==='world'){
     if(!calls)size=this.drawingBufferWidth+'x'+this.drawingBufferHeight;
     calls++;
     if(args[0]===this.TRIANGLES)triangles+=args[name.includes('Elements')?1:2]*(name.endsWith('Instanced')?args.at(-1):1)/3;
    }
    return original.apply(this,args)
   }
  }
  function measure(now){
   if(calls&&last)window.framesDrawn.push({dt:now-last,calls,triangles:Math.round(triangles),size});
   calls=triangles=0;last=now;requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)
 });
 await page.goto(pathToFileURL(file).href);
 await page.getByText('Play as Miso',{exact:true}).click();
 // Chrome can draw a variable number of creator frames before the click.
 // Discard them at the frame boundary so sampling starts in the square.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
  window.framesDrawn.length=0;resolve()
 })));
 await page.waitForFunction(()=>window.framesDrawn.length>=28,null,{timeout:process.argv.includes('--native')?90000:180000});
 const rows=await page.evaluate(()=>window.framesDrawn.slice(8,28));
 const percentile=(key,q,frames=rows)=>+frames.map(v=>v[key]).sort((a,b)=>a-b)[Math.ceil(frames.length*q)-1].toFixed(1);
 assert.ok(rows.every(r=>r.dt>0&&r.calls>0&&r.triangles>0));
 console.log({chrome:browser.version(),bytes:statSync(file).size,hash,medianMs:percentile('dt',.5),p95Ms:percentile('dt',.95),calls:percentile('calls',.5),triangles:percentile('triangles',.5)});
 if(trace){
  // Observe an extended run after initial shader compilation. One half-hour
  // of Porto Miao time passes in 15 real seconds with the clock running.
  await page.waitForFunction(()=>window.framesDrawn.slice(28).reduce((t,r)=>t+r.dt,0)>32000,null,{timeout:90000});
  const settled=await page.evaluate(()=>window.framesDrawn.slice(28));
  const sequence=rows.concat(settled),sizes=[];
  for(const size of new Set(sequence.map(r=>r.size))){
   const subset=sequence.filter(r=>r.size===size);
   sizes.push({size,frames:subset.length,medianMs:percentile('dt',.5,subset),longest:percentile('dt',1,subset)})
  }
  console.log({sizes});
  console.log({frames:settled.length,medianMs:percentile('dt',.5,settled),p95Ms:percentile('dt',.95,settled),
   p99Ms:percentile('dt',.99,settled),calls:percentile('calls',.5,settled),triangles:percentile('triangles',.5,settled),
   longest:settled.sort((a,b)=>b.dt-a.dt).slice(0,5)})
 }
 await page.keyboard.press('Escape');
 const size=await page.locator('#world').evaluate(c=>[c.width,c.height]);
 const lens=page.locator('#focus');
 console.log({viewport,buffer:size,softFocusAvailable:await lens.count()?await lens.isEnabled():'n/a'});
 await page.getByText('Your cats & saves',{exact:true}).click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#backup').click()]);
 const save=await download.path();
 assert.equal(JSON.parse(readFileSync(save)).cat.look.name,'Miso');
 await page.locator('#incoming').setInputFiles(save);
 await page.getByText('Imported Miso into save 2.').waitFor();
 await page.reload();
 await page.waitForFunction(()=>window.framesDrawn.length>=2);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['porto-miao-clay-c5']).slots.map(s=>s?.look.name??null)),['Miso','Miso',null]);
 // Protect an existing standard book even when both variants share storage.
 const standard=await page.evaluate(()=>{
  const copy=JSON.parse(localStorage['porto-miao-clay-c5']);
  copy.active=0;copy.slots[0].look.name='Zest';
  const record=JSON.stringify(copy);
  localStorage.setItem('porto-miao-nine-lives-4',record);
  return record
 });
 // The pagehide autosave runs on reload. Simulate a first launch after
 // that write, before the new document reads either book.
 await page.addInitScript(()=>localStorage.removeItem('porto-miao-clay-c5'));
 await page.reload();await page.waitForFunction(()=>window.framesDrawn.length>=2);
 assert.equal(await page.locator('#name b').innerText(),'Zest');
 await page.keyboard.press('Escape');
 await page.getByText('Graphics · Auto',{exact:true}).click();
 assert.equal(await page.evaluate(()=>localStorage['porto-miao-nine-lives-4']),standard);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['porto-miao-clay-c5']).slots[0].quality),'High');
 assert.deepEqual(errors,[]);
 console.log('Offline creation, WebGL frames, export, import, reload and standard book isolation passed.');
}finally{await browser.close()}
