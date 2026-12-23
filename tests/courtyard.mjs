// Exercise only the shipping HTML, its visible controls and the public save.
// A stepped clock keeps walks repeatable without replaying long recordings.
import {chromium} from 'playwright-core';
import {mkdirSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {onScreen} from './port.mjs';

const has=arg=>process.argv.includes('--'+arg);
const touch=has('touch'),small={width:430,height:745},wide={width:1280,height:764};
const url=new URL('../outputs/clay/Porto Miao.html',import.meta.url).href;
const dir=process.env.PORTO_SHOTS;
if(dir)mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:has('native')?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({offline:true,viewport:touch?small:wide,deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch});
 const failures=[];
 p.on('pageerror',e=>failures.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
 p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,400))});
 p.setDefaultTimeout(5000);
 await p.addInitScript(()=>{
  let now=0,next=[];
  performance.now=()=>now;window.requestAnimationFrame=f=>next.push(f);
  window.tick=ms=>{
   while(ms>391){now+=391;ms-=391;window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftRight'}))}
   now+=ms;const queue=next;next=[];queue.forEach(f=>f(now))
  }
 });
 const step=(ms=179,n=1)=>p.evaluate(([ms,n])=>{for(let i=0;i<n;i++)tick(ms)},[ms,n]);
 const at=s=>p.locator(s);
 const press=k=>p.keyboard.press(k);
 const tap=async s=>{
  const b=at(s);
  assert.ok(await b.isVisible(),s+' unavailable');
  if(!touch)return b.dispatchEvent('click');
  await b.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));
  const {x,y,width,height}=await b.boundingBox();
  await p.touchscreen.tap(x+width/2,y+height/2)
 };
 const trigger=(key,id)=>touch?tap(id):press(key);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')).slots[0]);
 const label=async()=>await at('#ask').isVisible()?at('#ask').innerText():'';
 const place=()=>at('#place span').innerText();
 // These are also the optional postcard frames. Hide only the interface
 // for the shutter, then leave it visible for the next interaction.
 const photos=new Set(['atelier','needle','thread','hidden','courtyard','bakery','biscuits','shared-nap','sit','bow','step','shutter','room-for-two','window']);
 const shot=async name=>{
  const state=await p.evaluate(()=>['#place span','#ask','#actName','#toast','#panel h1'].map(sel=>{
   const e=document.querySelector(sel);return e?.getClientRects().length?e.innerText:''
  }).filter(Boolean).join(' / '));
  console.log(name,state);
  if(dir)await p.screenshot({path:dir+'/'+name+'.png',scale:'css',
   style:photos.has(name)?'body > :not(#world) {visibility:hidden !important}':undefined});
  assert.deepEqual(failures,[]);
  assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0)
 };
 const control=touch?await p.context().newCDPSession(p):null;
 const rotate=async(landscape,location)=>{
  if(!has('rotate'))return;
  const safe=landscape?{left:47,right:47,top:0,bottom:21}:{left:0,right:0,top:47,bottom:34};
  await p.setViewportSize(landscape?{width:844,height:390}:{width:390,height:844});
  await control.send('Emulation.setSafeAreaInsetsOverride',{insets:safe});
  await step(154,4);await onScreen(p,location,safe)
 };
 const walk=async(k,ms)=>{
  if(touch&&k.length===1){
   // A three-quarter deflection on the real touch stick, below run speed.
   const [dx,dz]={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k];
   const {x,y,width,height}=await at('#pad').boundingBox();
   const point={x:x+width/2+dx*32.25,y:y+height/2+dz*32.25};
   await control.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
   await step((ms-60)/.75+60);
   await control.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{await p.keyboard.down(k);await step(ms);await p.keyboard.up(k)}
  await step(167)
 };
 const act=async(want,ms=736)=>{
  const actual=await label();
  assert.ok(actual.includes(want),'Expected '+want+', saw '+actual+' at '+await place());
  await trigger('e','#ask');await step(ms);await step(156)
 };
 const visit=async(id='court')=>{
  await trigger('Escape','#pauseBtn');await tap('#'+id);await step(209,3)
 };
 const actions=async name=>{await trigger('b','#acts');await tap('[data-pose="'+name+'"]');await step()};
 await p.goto(url);await step();
 assert.match(await p.title(),/C12 · The Secret Courtyard/);
 await tap('#beginLabel');await step(189,3);
 if(has('stop-motion')){
  if(touch){
   await tap('#pauseBtn');await tap('#stopMotion');
   assert.equal(await at('#stopMotion').getAttribute('aria-pressed'),'true');
   await tap('#resume')
  }else await press('n')
 }
 if(!has('story')){
  await walk('w',865);await shot('piazza');await act('Greet Luna');
  await trigger('t','#clock');await tap('#hold');await tap('[data-hour="8"]');await step();
  await walk('w',1005);await walk('a',918);await shot('teal-door');await act('Aldo');
  assert.equal(await place(),'Aldo’s Workshop');await shot('atelier');
  await walk('a',574);await walk('w',767);await shot('needle');
  await act('fabric');await tap('.fabrics button:nth-child(5)');await shot('swatches');await tap('#stitch');await step(311,3);
  assert.equal((await read()).court.cloth,4);
  await walk('s',766);await walk('d',553);await shot('spool');
  await actions('seek');await step(329,13);await shot('seek');
  assert.ok(await at('#trailTip').isVisible());
  await tap('#trailTip');await step(228,3);
  const red=(await at('#toast').innerText()).includes('curtain');
  const hide=async turn=>{
   await walk(turn?'a':'d',turn?840:1175);
   if(!turn)await walk('s',608)
  };
  await hide(red);await shot('find-luna');await act('Found you');
  if(!red)await walk('w',608);
  await walk(red?'d':'a',red?840:1175);
  await hide(!red);await shot('my-turn');await act('Hide by');
  await shot('hidden');await act('Peek');await step(346,15);await shot('both-found');
  assert.equal((await read()).court.rounds,1);
  await visit('home');await walk('w',1870);await walk('a',916);await act('Aldo');
  await walk('d',1100);await act('Paw at the tape');
  await walk('w',1290);await shot('buttons');await act('Rattle');
  assert.equal((await read()).court.buttons,true);
  await trigger('j','#friendsBtn');
  for(const [key,trim] of [['Sun Stitch',11],['Fig Stitch',12]]){
   await tap('.swatch[title="'+key+'"]');
   assert.equal((await read()).look.trim,trim)
  }
  await tap('#resume');await step();
  await walk('a',570);await walk('s',466);await shot('reel');await act('Bat the bobbin',324);await shot('thread');
  await visit();await shot('courtyard');await walk('w',755);await shot('il-forno');await act('Enter Il Forno');
  assert.equal(await place(),'Il Forno');await shot('bakery');
  await walk('a',866);await act('Knead');await step(154,4);await shot('biscuits');
  assert.ok((await read()).court.loaf);
  await visit();await walk('w',755);await act('Enter Il Forno');
  await walk('d',932);await walk('w',1260);await shot('steps');await act('Climb to La Soffitta');
  assert.equal(await place(),'La Soffitta');await shot('attic');
  await walk('a',1167);await shot('trunk');await act('Decorate');
  for(let i=1;i<=3;i++)await tap('.decor button:nth-child('+i+')');
  await tap('#resume');await step(279,3);await visit('attic');
  await walk('w',713);await shot('quilt');await act('Curl up');await step(184,12);await shot('shared-nap');
  assert.equal(await at('#actName').innerText(),'Napping');
  const home=(await read()).court;
  assert.ok(home.attic&&home.stars&&home.plant&&home.bunting&&home.sewn);
 }
 // Turn to face the wash line with a real drag on the touch route.
 const north=async()=>{
  if(!touch){await walk('ArrowRight',208.04);return}
  for(const [type,points]of [['touchStart',[{x:166,y:366}]],['touchMove',[{x:237,y:366}]],['touchEnd',[]]]){
   await control.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  }
  await step()
 };
 await visit();await north();await walk('d',677);await walk('w',690);await shot('basket');
 await rotate(true,'Laundry basket');
 await act('Sniff');await act('Look in',1362);await step(142,4);await shot('kitten');
 await act('Sit with');await step(135,4);await shot('sit');
 await rotate(false,'Sitting by Farina');
 await act('slow blink');await shot('blink');await step(317,9);
 await act('Play bow');await shot('bow');await step(324,11);
 assert.equal((await read()).court.story,4);
 // A real page reload during the outing should retain both the hint
 // and a route back to Farina without saving any moving actors.
 await p.reload();await step(235,2);
 assert.equal((await read()).court.story,4);
 await trigger('t','#clock');await tap('[data-hour="20"]');await step(220,2);
 await trigger('j','#friendsBtn');await tap('#story');await shot('next-clue');await tap('#goCourt');await step(206,3);
 await north();await walk('w',573);await walk('a',389);await walk('w',1387);await step(253,5);
 await shot('step');await act('Leap to the awning',1423);await shot('shutter');
 await rotate(true,'Shutter');
 await act('Squeeze',1041);assert.equal(await place(),'La Soffitta');
 await walk('d',446);await walk('w',919);await shot('home');
 await rotate(false,'Quilt');await act('Curl up');await step(217,14);await shot('room-for-two');
 const done=(await read()).court;
 assert.equal(done.story,6);
 if(!has('story'))assert.ok(done.rounds===1&&done.buttons&&done.sewn&&done.cloth===4&&done.loaf&&done.bunting&&done.stars&&done.plant);
 await p.reload();await step(225,2);assert.deepEqual((await read()).court,done);
 await trigger('j','#friendsBtn');await tap('#story');await shot('story');
 assert.equal(await at('.stamps .inked').count(),6);
 await tap('#loftReturn');await step(174,4);assert.equal(await place(),'La Soffitta');await shot('remembered');
 await walk('s',614);await act('Back to the bakery');assert.equal(await place(),'Il Forno');
 await visit('attic');await walk('d',1033);await walk('w',1440);await shot('ladder');await act('Climb to the roof');
 await shot('roof');await rotate(true,'Skylight');await act('Slip through the skylight');assert.equal(await place(),'La Soffitta');
 await trigger('Escape','#pauseBtn');await tap('#reset');
 const [download]=await Promise.all([p.waitForEvent('download'),tap('#backup')]);
 const file=await download.path(),copy=JSON.parse(readFileSync(file));
 assert.equal(copy.edition,4);assert.deepEqual(copy.cat.court,done);
 await at('#incoming').setInputFiles(file);await p.getByText('Imported Miso into save 2.').waitFor();
 await tap('#slots .slot:nth-child(2)');await step(233,2);
 const book=await p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
 assert.equal(book.active,1);assert.deepEqual(book.slots[1].court,done);
 if(!has('story'))assert.equal(book.slots[1].look.trim,12);
 assert.deepEqual(failures,[]);
 console.log('Courtyard controls passed',touch?'touch':'keyboard')
}finally{await browser.close()}
