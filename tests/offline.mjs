// Run against a real, unmodified file. No game debug interface is required.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const file=process.argv[2]||fileURLToPath(new URL('../outputs/Porto Miao.html',import.meta.url));
const hash=createHash('sha256').update(readFileSync(file)).digest('hex');
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({offline:true,viewport:{width:800,height:500}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await page.addInitScript(()=>{
  // Observe GL submissions on the world canvas only, grouped by animation frame.
  const proto=WebGL2RenderingContext.prototype;
  let calls=0,triangles=0,last=0;
  window.framesDrawn=[];
  for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
   const original=proto[name];
   proto[name]=function(...args){
    if(this.canvas.id==='world'){
     calls++;
     if(args[0]===this.TRIANGLES)triangles+=args[name.includes('Elements')?1:2]*(name.endsWith('Instanced')?args.at(-1):1)/3;
    }
    return original.apply(this,args)
   }
  }
  function measure(now){
   if(calls&&last)window.framesDrawn.push({dt:now-last,calls,triangles:Math.round(triangles)});
   calls=triangles=0;last=now;requestAnimationFrame(measure)
  }
  requestAnimationFrame(measure)
 });
 await page.goto(pathToFileURL(file).href);
 await page.getByText('Play as Miso',{exact:true}).click();
 await page.waitForFunction(()=>window.framesDrawn.length>=28,null,{timeout:90000});
 const rows=await page.evaluate(()=>window.framesDrawn.slice(8,28));
 const percentile=(key,q)=>+rows.map(v=>v[key]).sort((a,b)=>a-b)[Math.ceil(rows.length*q)-1].toFixed(1);
 assert.ok(rows.every(r=>r.dt>0&&r.calls>0&&r.triangles>0));
 console.log({chrome:browser.version(),bytes:statSync(file).size,hash,medianMs:percentile('dt',.5),p95Ms:percentile('dt',.95),calls:percentile('calls',.5),triangles:percentile('triangles',.5)});
 await page.keyboard.press('Escape');
 await page.getByText('Your cats & saves',{exact:true}).click();
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#backup').click()]);
 const save=await download.path();
 assert.equal(JSON.parse(readFileSync(save)).cat.look.name,'Miso');
 await page.locator('#incoming').setInputFiles(save);
 await page.getByText('Imported Miso into save 2.').waitFor();
 await page.reload();
 await page.waitForFunction(()=>window.framesDrawn.length>=2);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['porto-miao-nine-lives-4']).slots.map(s=>s?.look.name??null)),['Miso','Miso',null]);
 assert.deepEqual(errors,[]);
 console.log('Offline creation, WebGL frames, export, import and reload passed.');
}finally{await browser.close()}
