// A fixed camera and stepped clock keep the two builds on the same timeline.
// A one-pixel read waits for the GPU. Screenshots happen outside the timed loop.
import {chromium} from 'playwright-core';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file=process.argv.slice(2).find(f=>!f.startsWith('--'))||fileURLToPath(new URL('../outputs/clay/Porto Miao.html',import.meta.url));
const native=process.argv.includes('--native');
const browser=await chromium.launch({channel:'chrome',args:native?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={hash:createHash('sha256').update(readFileSync(file)).digest('hex'),chrome:browser.version()};
const dir=process.env.PORTO_SHOTS;
if(dir)mkdirSync(dir,{recursive:true});
try{
 report.viewport=process.argv.includes('--wide')?{width:1280,height:764}:{width:800,height:500};
 const p=await browser.newPage({offline:true,viewport:report.viewport});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',e=>{if(/^https?:/.test(e.url()))errors.push(e.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))});
 await p.addInitScript(()=>{
  const timer=performance.now.bind(performance);
  let t=0,callbacks=[],draws=0,tri=0;
  const proto=WebGL2RenderingContext.prototype;
  for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
   const fn=proto[name];
   proto[name]=function(...args){
    if(this.canvas.id==='world'){
     draws++;
     if(args[0]===this.TRIANGLES)tri+=args[name.includes('Elements')?1:2]*(name.endsWith('Instanced')?args.at(-1):1)/3;
    }
    return fn.apply(this,args)
   }
  }
  performance.now=()=>t;
  window.requestAnimationFrame=cb=>callbacks.push(cb);
  window.tick=()=>{
   const gl=document.querySelector('#world').getContext('webgl2'),data=new Uint8Array(4);
   const draw=callbacks;callbacks=[];t+=16.667;draws=0;tri=0;
   const start=timer();draw.forEach(cb=>cb(t));
   gl.readPixels(200,200,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
   return {ms:timer()-start,calls:draws,triangles:Math.round(tri),error:gl.getError()}
  }
 });
 await p.goto(pathToFileURL(file).href);
 report.gpu=await p.evaluate(()=>{
  const gl=document.querySelector('#world').getContext('webgl2');
  const ext=gl?.getExtension('WEBGL_debug_renderer_info');
  return gl?gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER):'no WebGL 2'
 });
 console.log(report);
 assert.notEqual(report.gpu,'no WebGL 2');
 await p.locator('#beginLabel').dispatchEvent('click');
 const tick=async()=>{
  const row=await p.evaluate(()=>window.tick());
  assert.equal(row.error,0);assert.deepEqual(errors,[]);assert.ok(row.triangles>0);return row
 };
 await tick();
 for(const [from,to] of [['Auto','High'],['High','Eco']]){
  await p.keyboard.press('Escape');
  await p.getByText('Graphics · '+from,{exact:true}).dispatchEvent('click');
  await p.keyboard.press('Escape');
  for(let i=0;i<4;i++)await tick();
  const rows=[];
  for(let i=0;i<(native?25:9);i++)rows.push(await tick());
  const metric=k=>rows.map(r=>r[k]).sort((a,b)=>a-b)[Math.floor(rows.length/2)];
  report[to]={ms:+metric('ms').toFixed(1),draws:metric('calls'),triangles:metric('triangles')};
  console.log(to,report[to]);
  if(dir)await p.screenshot({path:dir+'/'+to+'.png'});
 }
 if(dir)writeFileSync(dir+'/timings.json',JSON.stringify(report,null,2));
}finally{await browser.close()}
