// Wall-clock play in an isolated, offline browser. No game hooks, fake time
// or readPixels in the loop. Leave the reference machine free of other GPU tests.
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {cpus} from 'node:os';
const args=process.argv.slice(2);
const file=args.find(f=>!f.startsWith('--'))||fileURLToPath(new URL('../outputs/clay/Porto Miao.html',import.meta.url));
const minutes=Number(args.find(s=>s.startsWith('--minutes='))?.split('=')[1]||30);
assert.ok(Number.isInteger(minutes)&&minutes>=1&&minutes<=120);
const output=process.env.PORTO_SHOTS,scenery=args.includes('--scenery'),beach=args.includes('--beach');
const port=args.includes('--port'),island=args.includes('--island');
assert.ok([scenery,beach,port,island].filter(Boolean).length<=1,'Choose one timed route');
if(output)mkdirSync(output,{recursive:true});
const viewport={width:1280,height:764};
const report={hash:createHash('sha256').update(readFileSync(file)).digest('hex'),viewport,minutes,
 scenery,beach,port,island,stopMotion:args.includes('--stop-motion'),started:new Date().toISOString(),samples:[],stalls:[]};
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const errors=[];
// Optional, coarse whole-machine utilisation for a long run. This cannot
// attribute load to the game, or measure GPU load or CPU temperature.
const diagnose=args.includes('--diagnose');
let timer;
function observeCPU(){
 const read=()=>cpus().reduce(([idle,sum],cpu)=>[idle+cpu.times.idle,sum+Object.values(cpu.times).reduce((a,b)=>a+b,0)],[0,0]);
 let prev=read();
 report.cpu={name:cpus()[0].model,samples:[]};
 timer=setInterval(()=>{
  const current=read();
  report.cpu.samples.push([Date.now(),+(100*(1-(current[0]-prev[0])/(current[1]-prev[1]))).toFixed(1)]);
  prev=current
 },5000)
}
function stats(rows){
 const times=rows.map(r=>r[0]).sort((a,b)=>a-b);
 const quantile=q=>+times[Math.ceil(q*times.length)-1].toFixed(1);
 const ms=times.reduce((a,b)=>a+b,0);
 const buffers={};
 for(const [,key] of rows)buffers[key]=(buffers[key]||0)+1;
 return {frames:times.length,ms:Math.round(ms),fps:+(times.length*1000/ms).toFixed(2),median:quantile(.5),
  p95:quantile(.95),p99:quantile(.99),longest:quantile(1),over100:times.filter(d=>d>100.1).length,buffers}
}
function record(){
 if(output)writeFileSync(output+'/endurance.json',JSON.stringify(report,null,2))
}
try{
 report.chrome=browser.version();
 const p=await browser.newPage({offline:true,viewport});
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))});
 await p.goto(pathToFileURL(file).href);
 report.gpu=await p.evaluate(()=>{
  const gl=document.querySelector('#world').getContext('webgl2');
  const dbg=gl.getExtension('WEBGL_debug_renderer_info');
  return gl.getParameter(dbg?dbg.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
 });
 assert.doesNotMatch(report.gpu,/swiftshader|llvmpipe/i);
 console.log(report);
 await p.locator('#beginLabel').click();
 await p.keyboard.press('Escape');
 if(report.stopMotion)await p.locator('#stopMotion[aria-pressed="false"]').click();
 await p.locator('#reset').click();
 const first=await p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')).slots[0]);
 const cat={...first,quality:'Auto',sound:false,still:false,home:1,bond:4,day:7,visitDay:3,feathers:[1,2]};
 const buffer=Buffer.from(JSON.stringify({game:'Porto Miao',edition:4,cat}));
 await p.locator('#incoming').setInputFiles({name:'Miso.json',mimeType:'application/json',buffer});
 await p.getByText('Imported Miso into save 2.').waitFor();
 await p.locator('#slots .slot:nth-child(2)').click();
 if(diagnose)observeCPU();
 const required=island?['East Pier','La Lucciola','Faro Jetty','Isola del Faro','The Lantern']:port?['Borgo dei Pescatori','Pescatori Rooftops','Market Lane']:beach?['Windmill Park','Cala dei Limoni']:scenery?['Windmill Park','Sunset Terrace','Porto Miao','Lemon Grove']:['Caffè Sole','Piazza del Sole'];
 await p.evaluate(({minutes,scenery,beach,port,island,diagnose,required})=>{
  let tasks=[];
  if(diagnose)new PerformanceObserver(records=>{
   for(const entry of records.getEntries())tasks.push([Math.round(performance.timeOrigin+entry.startTime),Math.round(entry.duration)])
  }).observe({type:'longtask'});
  const canvas=document.querySelector('#world'),key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  const press=code=>{key(code,true);key(code,false)};
  const click=id=>document.querySelector(id).click();
  // The recalls already open the real menu in each lap. Read it
  // before the click so the timing loop needs no extra rendering hooks.
  let focusChecks=[],tried=[],holds=[];
  const recall=id=>{
   press('Escape');
   focusChecks.push(+!document.querySelector('#focus').disabled);
   click(id)
  };
  const route=[];
  const at=(ms,fn)=>route.push([ms,fn]);
  const hold=(ms,code,duration)=>{
   let start;
   at(ms,()=>{if(diagnose)start=performance.now();key(code,true)});
   at(ms+duration,()=>{
    if(diagnose)holds.push({at:ms,code,duration,held:Math.round(performance.now()-start),
     place:document.querySelector('#place span').textContent});
    key(code,false)
   })
  };
  const hours=port?[8,12,8,12,8]:[8,12,20,22.25,20];
  let index=0,lap=0,start=0,last=0,warm=50,rows=[],places=new Set(),segment='';
  function visit(name){segment=name}
  at(0,()=>{
   recall(island?'#eastPier':port?'#port':beach?'#beach':'#home');press('KeyT');click('[data-hour="'+hours[lap%5]+'"]');visit(island?'east-pier':port?'landing':beach?'shore':scenery?'park':'square')
  });
  if(island){
   const act=()=>{
    const q=document.querySelector('#ask');
    tried.push(q.hidden?'—':q.innerText.replace(/^E\s*/,''));press('KeyE')
   };
   at(570,act);at(1850,()=>{act();visit('lucciola')});
   at(19000,()=>visit('jetty'));hold(19700,'KeyW',2250);
   hold(22400,'KeyD',1620);at(24500,()=>visit('terraces'));
   hold(24800,'KeyW',2850);at(28100,act);at(30700,()=>visit('gallery'));
   hold(31100,'ArrowLeft',3010);
   at(33550,()=>press('KeyQ'));hold(35900,'KeyD',950);
   at(36250,()=>{recall('#eastPier');visit('return')});
   at(36950,act);at(38050,act);at(39350,act);at(40450,act);
   at(41750,()=>{act();visit('homeward')});
  }else if(port){
   const act=()=>{
    const prompt=document.querySelector('#ask');
    tried.push(prompt.hidden?'—':prompt.innerText.replace(/^E\s*/,''));
    press('KeyE')
   };
   const returnToPort=h=>{
    recall('#port');press('KeyT');click('[data-hour="'+h+'"]')
   };
   hold(440,'KeyW',1375);at(2350,()=>{act();visit('cart')});
   at(17900,()=>visit('market'));at(19800,act);
   at(21900,()=>press('Space'));
   at(23700,()=>{returnToPort(20);visit('lane')});
   hold(24100,'KeyW',1375);hold(25780,'ArrowLeft',628);
   hold(26600,'KeyW',470);hold(27330,'KeyD',545);hold(28100,'KeyW',1680);
   at(30900,()=>{act();visit('net')});
   at(34100,()=>visit('blanket'));
   hold(34150,'KeyW',505);hold(35000,'KeyA',517);at(36300,act);
   at(41300,()=>{returnToPort(22.25);visit('lamps')});
   hold(41620,'KeyW',1330);hold(43400,'ArrowRight',2801);
   at(46920,()=>press('KeyQ'));
   at(47900,()=>{returnToPort(8);visit('boats')});
   hold(48400,'KeyW',1355);hold(50500,'ArrowRight',1703);
   at(52700,()=>press('KeyQ'));hold(54000,'ArrowLeft',2431);
   hold(57100,'KeyS',1200)
  }else if(beach){
   // Keep the real clock, the live Auto budget and the DOM interaction
   // prompts. Key times allow for a frame or two of variation on the N95.
   const act=()=>{
    const prompt=document.querySelector('#ask');
    if(!prompt.hidden&&prompt.innerText)tried.push(prompt.innerText.replace(/^E\s*/,''));
    press('KeyE')
   };
   hold(460,'KeyW',3760);
   at(4740,act);
   at(11310,()=>{recall('#beach');visit('huts')});
   hold(11720,'KeyW',1990);hold(13970,'KeyA',2340);
   at(16700,act);hold(19050,'KeyA',1080);
   at(20360,act);hold(22360,'ArrowLeft',1501);
   at(24500,()=>{recall('#beach');visit('shelter')});
   hold(24900,'KeyW',1930);hold(27080,'KeyA',5280);hold(32650,'KeyS',420);
   at(33420,act);
   at(36900,()=>{recall('#beach');visit('pools')});
   hold(37250,'KeyW',1940);hold(39450,'KeyA',6290);
   at(46150,act);
   at(49000,()=>visit('boardwalk'));
   hold(49000,'KeyS',3750);hold(53100,'ArrowRight',1550);
   at(55440,()=>press('KeyQ'));
   hold(56400,'KeyW',2190);hold(58800,'ArrowRight',770)
  }else if(scenery){
   // These walks cross the outdoor sets without a fixed clock or readback.
   // Allow Miso to settle between the approaches so each turn starts at rest.
   hold(650,'KeyS',5480);hold(6370,'KeyD',294);
   hold(6900,'ArrowLeft',695);hold(7800,'ArrowUp',205);hold(8300,'KeyW',585);
   at(10600,()=>{recall('#home');visit('steps')});
   hold(11000,'KeyS',1540);hold(12800,'KeyA',4210);
   hold(17200,'ArrowLeft',1490);hold(18950,'KeyW',2110);
   at(22000,()=>{recall('#home');visit('quay')});
   // The morning route used to walk straight into Luna by the fountain.
   // Move a cat-width to the right, then rejoin the old line at the quay.
   hold(22150,'KeyD',314);hold(22700,'KeyW',5580);hold(28550,'KeyA',3950);
   at(33600,()=>visit('pier'));
   hold(33600,'KeyS',465);hold(34250,'KeyA',2080);
   hold(36500,'KeyW',2690);hold(39300,'ArrowRight',950);
   at(41200,()=>{recall('#home');visit('grove')});
   // Pass east of Pip crossing the square at 21:33. Then aim midway
   // between the crate and the house on the east quay. The walking
   // model clears both for forward holds of 5245–5487 ms.
   hold(41350,'KeyD',314);hold(41800,'KeyW',5366);hold(47450,'KeyD',5924);
   hold(53600,'KeyS',3920);hold(57850,'ArrowLeft',970)
  }else{
   at(1100,()=>press('KeyQ'));
   hold(1900,'KeyW',5560);
   at(4600,()=>press('Space'));
   at(7600,()=>visit('harbour'));
   hold(7800,'ArrowRight',2850);
   hold(11000,'KeyS',2800);
   at(14400,()=>{recall('#home');visit('terrace')});
   hold(15100,'KeyW',2140);hold(17600,'KeyD',1240);
   hold(19400,'ArrowLeft',1830);
   at(22200,()=>{recall('#visitCafe');visit('cafe')});
   hold(24500,'ArrowRight',2710);hold(27900,'KeyA',1100);
   at(29500,()=>press('KeyQ'));hold(30600,'KeyD',1510);
   at(33800,()=>{recall('#roofHome');visit('roof')});
   hold(35300,'ArrowLeft',2930);at(38900,()=>press('Space'));
   hold(40500,'KeyW',1500);
   at(44000,()=>{recall('#home');visit('walk')});
   hold(45000,'KeyD',850);hold(46500,'KeyW',3260);
   hold(50300,'ArrowRight',1960);
   at(54000,()=>{recall('#home');visit('rest')});
   at(54600,()=>{
    press('KeyB');
    [...document.querySelectorAll('#panel button')].find(b=>b.textContent.trim()==='Sit').click()
   });
  }
  route.sort((a,b)=>a[0]-b[0]);
  window.completeLaps=[];
  const frame=now=>{
   if(warm-->0){requestAnimationFrame(frame);return}
   if(!start){start=now;window.sampleStart=performance.timeOrigin+start}
   if(last){
    rows.push([+(now-last).toFixed(2),canvas.width+'x'+canvas.height,segment,Math.round(now-start)]);
    places.add(document.querySelector('#place span').textContent)
   }
   last=now;
   if(document.hidden)throw Error('Page was hidden');
   if(now-start>=60000*(lap+1)){
    window.completeLaps.push({rows,places:[...places],hour:hours[lap%5],focusChecks,tried,tasks,holds});tasks=[];holds=[];
    // On a missed stop, leave the view at the end of the failed walk.
    // The assertion below still rejects the entire run.
    if(++lap===minutes||required.some(name=>!places.has(name)))return;
    rows=[];places.clear();focusChecks=[];tried=[];index=0
   }
   while(index<route.length&&now-start-lap*60000>=route[index][0])route[index++][1]();
   requestAnimationFrame(frame)
  };
  requestAnimationFrame(frame)
 },{minutes,scenery,beach,port,island,diagnose,required});
 const all=[];
 for(let i=0;i<minutes;i++){
  await p.waitForFunction(n=>window.completeLaps.length>n,i,{timeout:120000,polling:500});
  const {rows,places,hour,focusChecks,tried,tasks,holds}=await p.evaluate(n=>window.completeLaps[n],i);
  if(diagnose){
   report.epoch??=await p.evaluate(()=>window.sampleStart);
   (report.longTasks??=[]).push(...tasks)
  }
  const lap={minute:i+1,hour,places,focusChecks,tried,...stats(rows)};
  if(diagnose)(report.holds??=[]).push(holds);
  try{
   assert.deepEqual(errors,[]);
   for(const place of required)assert.ok(places.includes(place),'Missed '+place+' on lap '+(i+1)+'. Saw '+places.join(', '));
   if(island){
    assert.deepEqual(tried.filter(s=>s.startsWith('Sail')),['Sail to Isola del Faro','Sail to Isola del Faro','Sail to Porto Miao']);
    assert.ok(tried.includes('Climb the lighthouse'),'Faro lap '+(i+1)+' reached '+tried.join(', '))
   }
   assert.equal(focusChecks.length,island?2:scenery||beach||port?4:6);
   if(port)assert.ok(tried[0]==='Ride the Sardine Express'&&tried.includes('Climb the net'),'Port lap '+(i+1)+' reached '+tried.join(', '));
   if(beach)assert.ok(tried.includes('Test the water')&&tried.length>=3,'Beach lap '+(i+1)+' reached '+tried.join(', '));
  }catch(error){
   // Keep the evidence separate from finished, validated laps. Read the
   // canvas only once the timed test has stopped collecting results.
   report.failedLap={...lap,reason:error.message};record();
   if(output)await p.screenshot({path:output+'/missed.png'});
   throw error
  }
  for(let j=0;j<rows.length;j++){
   const [dt,size,scene,time]=rows[j];
   if(dt<=250)continue;
   // Capture the first occurrence of a slow transition and whether
   // the internal resolution changed. Include the preceding frame.
   report.stalls.push({time,ms:dt,size,scene,previousSize:(rows[j-1]||all.at(-1))?.[1]})
  }
  report.samples.push(lap);console.log(lap);all.push(...rows);record()
 }
 // Keep the actual Auto view with its HUD for inspection after the timed
 // interval. Taking a screenshot during a lap could affect its frame times.
 if(output)await p.screenshot({path:output+'/last.png'});
 await p.keyboard.press('Escape');
 report.softFocus=await p.locator('#focus').isEnabled();
 const modes=report.samples.flatMap(r=>r.focusChecks);
 report.lensChecks={full:modes.filter(Boolean).length,total:modes.length};
 assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
 if(report.stopMotion||await p.locator('#stopMotion').count()){
  assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),String(report.stopMotion))
 }
 assert.equal(await p.locator('#quality').innerText(),'Graphics · Auto');
 assert.deepEqual(errors,[]);
 report.all=stats(all);
 const subset=report.samples.slice(0,5).reduce((sum,m)=>sum+m.frames,0);
 const tail=report.samples.slice(-5).reduce((sum,m)=>sum+m.frames,0);
 report.first=stats(all.slice(0,subset));report.last=stats(all.slice(-tail));
 report.sections=Object.fromEntries([...new Set(all.map(r=>r[2]))].map(s=>[s,stats(all.filter(r=>r[2]===s))]));
 report.finished=new Date().toISOString();record();
 console.log({all:report.all,first:report.first,last:report.last,softFocus:report.softFocus,lensChecks:report.lensChecks,stalls:report.stalls})
}finally{clearInterval(timer);await browser.close()}
