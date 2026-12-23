// Build an offline companion to the timed tests, using only completed
// measurements. The game and the archive never import this file.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';

const [root,...names]=process.argv.slice(2);
assert.ok(root&&names.length,'Pass the review folder followed by one or more endurance subfolders.');
const read=name=>readFileSync(new URL(name,import.meta.url));
const game=createHash('sha256').update(read('../outputs/clay/Porto Miao.html')).digest('hex');
const c10='3aba5aa74194ad7812cd5524ff594ebf66a8144772e31b0a404649fea3e5f37a';
const c9='da9aabb8c298da1baa91f9bf97c2b93373c510b26808191182b643b033def380';
const data=names.map(name=>{
 const d=JSON.parse(readFileSync(join(root,name,'endurance.json'),'utf8'));
 assert.ok(d.hash===game||d.hash===c10||d.hash===c9,'Unrecognised game in '+name);
 assert.ok(d.finished&&d.all&&d.lensChecks,'Unfinished run in '+name);
 assert.equal(d.samples.length,d.minutes);
 assert.ok(d.minutes>=1&&d.minutes<=120);
 assert.match(d.hash,/^[0-9a-f]{64}$/);
 assert.doesNotMatch(d.gpu,/swiftshader|llvmpipe/i);
 assert.deepEqual(d.viewport,{width:1280,height:764});
 for(const [i,m] of d.samples.entries()){
  assert.equal(m.minute,i+1);
  assert.ok(m.ms>0&&m.frames>0&&Math.abs(m.frames*1000/m.ms-m.fps)<.012);
  assert.ok(m.longest>=m.p95&&m.p95>=m.median&&m.median>0);
  assert.equal(Object.values(m.buffers).reduce((a,b)=>a+b,0),m.frames);
  for(const key of Object.keys(m.buffers))assert.match(key,/^\d+x\d+$/)
 }
 for(const key of ['frames','over100']){
  assert.equal(d.samples.reduce((a,b)=>a+b[key],0),d.all[key]);
  assert.equal(Object.values(d.sections).reduce((a,b)=>a+b[key],0),d.all[key])
 }
 for(const part of Object.values(d.sections)){
  assert.ok(part.ms>0&&part.frames>0&&Math.abs(part.frames*1000/part.ms-part.fps)<.03);
  assert.ok(part.longest>=part.p95&&part.p95>=part.median&&part.median>0)
 }
 assert.equal(Math.max(...Object.values(d.sections).map(s=>s.longest)),d.all.longest);
 assert.ok(Math.abs(d.all.frames*1000/d.all.ms-d.all.fps)<.006);
 for(const [key,total] of Object.entries(d.all.buffers)){
  assert.equal(d.samples.reduce((n,m)=>n+(m.buffers[key]||0),0),total)
 }
 assert.equal(d.samples.reduce((v,m)=>Math.max(v,m.longest),0),d.all.longest);
 const version=d.hash===c9?'C9':d.hash===c10?'C10':'C11';
 const route=d.island?'Island':d.port?'Port':d.scenery?'Park & quay':d.beach?'Beach':'Town';
 const mode=d.stopMotion?'Stop motion':'Smooth';
 const {all,minutes,chrome,gpu,hash,started,lensChecks,sections}=d;
 const samples=d.samples.map(({fps,p95,longest,over100,frames,buffers})=>({fps,p95,longest,over100,frames,buffers}));
 return {version,route,mode,all,minutes,chrome,gpu,hash,started,lensChecks,samples,sections,
  stalls:d.stalls.length,cpu:d.cpu?.name}
});
assert.equal(new Set(data.map(d=>d.started)).size,data.length,'A run was listed twice');
// A repeat is a separate measurement. Keep the original in the table.
const attempts=new Map();
for(const row of data){
 const key=[row.hash,row.route,row.mode].join('/');
 const n=1+(attempts.get(key)||0);
 attempts.set(key,n);
 if(n>1)row.route+=' · Run '+n
}
for(const key of ['chrome','gpu'])assert.equal(new Set(data.map(d=>d[key])).size,1,'Use matching '+key);
const dir='../src/node_modules/@fontsource/fredoka/';
const stamp=read('../src/index.html').toString().match(/<symbol id="face"[\s\S]*?<\/symbol>/)[0];
const html=read('endurance-report.html').toString()
 .replace('FONT_DATA',()=>read(dir+'files/fredoka-latin-600-normal.woff2').toString('base64'))
 .replace('MISO_STAMP',()=>stamp)
 .replace('RUN_DATA',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
const file=resolve(root,'Performance.html');
writeFileSync(file,html+'\n<!-- '+read(dir+'LICENSE')+' -->\n');
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
 const p=await browser.newPage({offline:true,hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 await p.evaluate(()=>document.fonts.ready);
 const slider=p.locator('#minute');
 for(const [width,height] of [[1280,820],[375,667],[320,568],[745,430]]){
  await p.setViewportSize({width,height});
  for(const [index,d] of data.entries()){
   await p.locator('tbody label').nth(index).tap();
   await slider.focus();await p.keyboard.press('End');
   const check=async i=>{
    assert.equal(+(await slider.inputValue()),i+1);
    const v=await p.locator('#values').innerText();
    assert.ok(v.includes(d.samples[i].fps.toFixed(2))&&v.includes(d.samples[i].longest.toFixed(1)),v);
    assert.ok(await p.locator('#name').innerText().then(t=>t.includes(d.route)&&t.includes(d.version)));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
   };
   await check(d.minutes-1);
   await p.keyboard.press('Home');await check(0);
   if(d.minutes>1){await p.keyboard.press('ArrowRight');await check(1)}
   const chart=p.locator('#graph'),box=await chart.boundingBox();
   await chart.tap({position:{x:Math.floor(box.width)-3,y:50}});await check(d.minutes-1);
   const detail=p.locator('#parts summary');
   await detail.tap();
   assert.equal(await p.locator('#parts tbody tr').count(),Object.keys(d.sections).length);
   const measured=await p.locator('#parts tbody td:nth-child(2)').allTextContents();
   assert.deepEqual(measured,Object.values(d.sections).map(s=>s.fps.toFixed(2)));
   await check(d.minutes-1);await detail.tap()
  }
  if(width===1280||width===375){
   await p.locator('tbody label').first().tap();
   await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});
   await p.screenshot({path:join(root,'performance-'+width+'.png'),fullPage:true})
  }
 }
 assert.deepEqual(errors,[]);
 console.log(data.length,'runs and',data.reduce((n,d)=>n+d.minutes,0),'measured minutes verified. Offline comparison, arrow keys, touch and sizing passed.')
}finally{await browser.close()}
