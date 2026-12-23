// Exercise the shipping HTML through its controls, with a stepped clock so
// movement distances are independent of the host GPU. No game state injection.
import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {explore,follow} from './curious.mjs';
const browser=await chromium.launch({channel:'chrome',args:process.argv.includes('--native')?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const shots=process.env.PORTO_SHOTS;
if(shots)mkdirSync(shots,{recursive:true});
try{
 const study=process.argv.includes('--study'),sculpt=process.argv.includes('--sculpt');
 const clay=process.argv.includes('--clay'),workshop=process.argv.includes('--workshop');
 const sunset=process.argv.includes('--sunset'),scenery=process.argv.includes('--scenery'),cove=process.argv.includes('--cove');
 const island=process.argv.includes('--island'),port=island||process.argv.includes('--port'),landscape=process.argv.includes('--landscape');
 const field=sunset||scenery||cove||port,phone=field&&process.argv.includes('--touch');
 const p=await browser.newPage({offline:true,hasTouch:(field||workshop||process.argv.includes('--poses'))?process.argv.includes('--touch'):!clay,
  deviceScaleFactor:phone?3:1,isMobile:phone,
  viewport:phone?(landscape?{width:844,height:390}:{width:430,height:745}):field&&process.argv.includes('--large')?{width:1670,height:942}:clay||workshop||port?{width:1280,height:764}:{width:960,height:600}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,700));console.log(m.text().slice(0,700))}});
 if((scenery||cove||port)&&process.argv.includes('--measure'))await (await import('./scenery.mjs')).measureScenery(p);
 await p.addInitScript(()=>{
  let time=0,queue=[];
  performance.now=()=>time;
  window.requestAnimationFrame=cb=>queue.push(cb);
  window.step=(ms,probeCanvas=true)=>{
   while(ms>400){
    time+=400;ms-=400;
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftRight'}))
   }
   time+=ms;
   const callbacks=queue;queue=[];
   callbacks.forEach(f=>f(time));
   if(!probeCanvas)return;
   // Check the WebGL canvas itself, excluding HUD text. A wall or door
   // covering the camera otherwise passes every interaction assertion.
   const probe=document.createElement('canvas');
   probe.width=40;probe.height=28;
   const ctx=probe.getContext('2d');
   ctx.drawImage(document.querySelector('#world'),0,0,40,28);
   const pixels=ctx.getImageData(0,0,40,28).data;
   window.probePixels=pixels;
   const tones=new Set(),counts=new Uint16Array(4096);
   for(let i=0;i<pixels.length;i+=4){
    const tone=(pixels[i]>>4)*256+(pixels[i+1]>>4)*16+(pixels[i+2]>>4);
    tones.add(tone);counts[tone]++
   }
   window.dominant=Math.max(...counts)/(40*28);
   return tones.size
  }
 });
 const tick=async(ms=130)=>{
  const colours=await p.evaluate(dt=>window.step(dt),ms);
  assert.ok(colours>15,'Obstructed camera ('+colours+' colours)')
 };
 const walk=async(key,ms)=>{
  await p.keyboard.down(key);await tick(ms);await p.keyboard.up(key)
 };
 const shot=async name=>{
  if(shots)await p.screenshot({path:shots+'/'+name+'.png'});
  console.log(name,await p.locator('#place').innerText(),await p.locator('#ask').innerText());
  assert.deepEqual(errors,[])
 };
 const ask=async label=>{
  assert.ok(await p.locator('#ask').isVisible());
  assert.ok((await p.locator('#ask').innerText()).includes(label),label);
 };
 await p.goto(new URL(process.env.PORTO_GAME||'../outputs/clay/Porto Miao.html',import.meta.url).href);
 assert.deepEqual(errors,[],'Standalone failed during startup. See browser errors above.');
 if(clay&&shots){await p.evaluate(()=>window.step(170));await p.screenshot({path:shots+'/creator.png'})}
 if(sculpt){
  for(const i of [1,2,4,5,7]){
   await p.locator('[data-preset="'+i+'"]').dispatchEvent('click');
   await tick(210);await shot('look-'+i)
  }
  await p.reload();await tick(170)
 }
 await p.locator('#beginLabel').dispatchEvent('click');
 if(process.argv.includes('--stop-motion'))await p.keyboard.press('n');
 await tick();
 const graphics=async from=>{
  await p.keyboard.press('Escape');
  await p.getByText('Graphics · '+from,{exact:true}).dispatchEvent('click');
  await p.keyboard.press('Escape')
 };
 if(study&&!clay)await graphics('Auto');
 if(island){
  const {visit}=await import('./island.mjs');
  await visit({p,tick,shot,shots,walk,graphics,ask});assert.deepEqual(errors,[])
 }else if(port){
  const {pescatori:play}=await import('./port.mjs');
  await play({p,tick,shot,shots,walk,graphics,ask});assert.deepEqual(errors,[])
 }else if(cove){
  const {cove:play}=await import('./cove.mjs');
  await play({p,tick,shot,shots,walk,graphics,ask});assert.deepEqual(errors,[])
 }else if(scenery){
  const {scenery:play}=await import('./scenery.mjs');
  await play({p,tick,shot,shots,walk,graphics});assert.deepEqual(errors,[])
 }else if(sunset){
  const {sunset:play}=await import('./sunset.mjs');
  await play({p,tick,shot});assert.deepEqual(errors,[])
 }else if(process.argv.includes('--groom')){
  const {groom}=await import('./groom.mjs');
  await groom({p,tick,shot,walk});assert.deepEqual(errors,[])
 }else if(process.argv.includes('--reel')){
  const {take}=await import('./reel.mjs');
  await take({p,tick,shot,shots});assert.deepEqual(errors,[])
 }else if(process.argv.includes('--poses')){
  const {poses}=await import('./poses.mjs');
  await poses({p,tick,shot});assert.deepEqual(errors,[])
 }else if(process.argv.includes('--homecoming')){
  const {homecoming}=await import('./homecoming.mjs');
  await homecoming({p,tick,shot});assert.deepEqual(errors,[])
 }else if(process.argv.includes('--budget')){
  assert.ok(clay,'Use --clay --budget for the desktop viewport');
  const {checkAuto}=await import('./focus.mjs');
  await checkAuto({p,tick,shot});assert.deepEqual(errors,[])
 }else if(workshop){
  const {checkWorkshop}=await import('./workshop.mjs');
  await checkWorkshop({p,tick,shot,walk,touch:process.argv.includes('--touch')});
  assert.deepEqual(errors,[]);
 }else if(clay){
  await tick(500);await shot('start');
  await graphics('Auto');
  await p.keyboard.press('t');await p.locator('[data-hour="20"]').dispatchEvent('click');
  await tick();await tick();await shot('dusk');
  await p.keyboard.press('b');await p.getByText('Wave',{exact:true}).first().dispatchEvent('click');
  await tick(650);await tick(400);await shot('wave');
  await p.keyboard.press('b');await p.getByText('Sit',{exact:true}).first().dispatchEvent('click');
  await tick(640);await tick(540);
  // Allow the ordinary time-change notification to expire while posing.
  for(let i=0;i<18&&await p.locator('#toast').isVisible();i++)await tick(135);
  await shot('miso');
  if(process.argv.includes('--focus')){
   const {checkFocus}=await import('./focus.mjs');
   await checkFocus({p,tick,shot});
   assert.deepEqual(errors,[])
  }
  if(process.argv.includes('--postcard')){
   await p.mouse.move(585,406);await p.mouse.down();await p.mouse.move(570,370);await p.mouse.up();
   await p.mouse.wheel(0,138);await tick(295);await tick(310);await shot('postcard');
   await p.mouse.move(585,406);await p.mouse.down();await p.mouse.move(600,400);await p.mouse.up();
   await tick(180);await tick(170);await shot('low-angle')
  }
  if(process.argv.includes('--harbour')){
   await p.mouse.move(585,406);await p.mouse.down();await p.mouse.move(585,364);await p.mouse.up();
   await tick(220);await tick(180);await shot('skyline');
   await walk('w',5610);await tick(330);await tick(320);
   await shot('quay');
   // At the quay the two discs used to overlap the same sunset.
   await p.keyboard.press('t');await p.locator('[data-hour="22.25"]').dispatchEvent('click');
   for(let i=0;i<16&&(i<6||await p.locator('#toast').isVisible());i++)await tick(280);
   await shot('moon-sea');
   await p.keyboard.press('t');await p.locator('[data-hour="8"]').dispatchEvent('click');
   await tick(340);await tick(290);await shot('sea')
  }
  if(process.argv.includes('--lighting')){
   for(const [hour,name] of [[22.25,'moonlight'],[8,'morning'],[12,'noon']]){
    await p.keyboard.press('t');await p.locator('[data-hour="'+hour+'"]').dispatchEvent('click');
    for(let i=0;i<18&&(i<8||await p.locator('#toast').isVisible());i++)await tick(280);
    await shot(name)
   }
  }
  if(sculpt){
   for(const [name,dx] of [['three-quarter',123],['profile',130],['rear',253]]){
    await p.mouse.move(460,365);await p.mouse.down();await p.mouse.move(460+dx,365);await p.mouse.up();
    await tick(300);await tick(300);await shot(name)
   }
  }
  if(study){
   // The camera, simulation times and quality are identical for both editions.
   await p.mouse.move(527,394);await p.mouse.down();await p.mouse.move(560,384);await p.mouse.up();
   await p.mouse.wheel(0,-325);await tick(120);await tick(120);
   await shot('closeup');
   if(await p.locator('#workshop').count()){
    for(const name of ['Soft','Pressed','Handmade']){
     await p.keyboard.press('l');
     await p.locator('[data-finish="'+name+'"]').dispatchEvent('click');
     await p.keyboard.press('l');await tick(0);
     await shot('finish-'+name)
    }
   }
  }
  await graphics('High');await tick();await shot('eco');
  await graphics('Eco');await p.setViewportSize({width:390,height:844});await tick();await shot('portrait');
  assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('porto-miao-nine-lives-4')),null);
  assert.deepEqual(errors,[]);
  console.log('Clay Edition creator, poses, High, Eco, Auto, portrait and storage checks passed.');
 }else if(process.argv.includes('--piazza')){
  const {piazza}=await import('./piazza.mjs');
  await piazza({p,walk,tick,shot,ask});
  assert.deepEqual(errors,[]);
 }else if(process.argv.includes('--routines')){
  const {routines}=await import('./routines.mjs');
  await routines({p,walk,tick,shot,ask});
  assert.deepEqual(errors,[]);
 }else if(process.argv.includes('--curious')){
  await explore({p,walk,tick,shot,ask});
  await walk('w',865);await ask('Greet Luna');await p.keyboard.press('e');await tick();
  await follow({p,walk,tick,shot});
  assert.deepEqual(errors,[]);
  console.log('Moving, side view and stationary follow passed.');
 }else{
 await walk('w',865);await shot('luna');await ask('Greet Luna');
 await p.keyboard.press('e');await tick();
 await walk('w',1270);await tick();await walk('d',1240);await tick();
 await shot('entrance');await ask('Enter Caffè Sole');
 await p.keyboard.press('e');await tick();await tick();await shot('salon');
 assert.equal(await p.locator('#place span').innerText(),'Caffè Sole');
 assert.ok(await p.locator('#buddy').isVisible());
 await tick();await tick();
 await walk('a',910);await shot('basket');await ask('basket');
 await p.keyboard.press('e');await tick(880);await tick(800);await tick();await shot('nap');
 assert.equal(await p.locator('#actName').innerText(),'Napping');
 await walk('ArrowRight',246.45);
 await walk('d',2250);await tick();await walk('w',500);await tick();
 await shot('window');await ask('Nap by the window');
 const tap=async()=>{
  const {x,y,width,height}=await p.locator('#ask').boundingBox();
  await p.touchscreen.tap(x+width/2,y+height/2)
 };
 await tap();await tick(900);await tick(800);await tick();await shot('sill');
 assert.equal(await p.locator('#actName').innerText(),'Napping');
 await walk('ArrowLeft',592.42);await walk('a',1500);await tick();
 await walk('ArrowLeft',1488.91);await walk('w',1310);await tick();
 await shot('exit');await ask('Back to the piazza');
 await tap();await tick();await tick();await shot('outside');
 assert.equal(await p.locator('#place span').innerText(),'Piazza del Sole');
 assert.ok(await p.locator('#buddy').isVisible());
 console.log('Round trip with Luna, touch prompts and both café naps passed.');
 await tick();await tick();await tap();await tick();await tick();
 assert.equal(await p.locator('#place span').innerText(),'Caffè Sole');
 await p.keyboard.press('x');await tick();
 assert.ok(!await p.locator('#buddy').isVisible());
 // Jump from the central aisle onto the checked table.
 await walk('w',245);await tick();await walk('a',1030);await tick();
 await p.keyboard.press('Space');await walk('w',512);await tick(440);
 await shot('table');
 await ask('Bat the spoon');
 await tap();await tick(340);await shot('swat');
 assert.match(await p.locator('#speech').textContent(),/There goes my teaspoon/);
 await tick(1400);await shot('spoon');
 assert.ok(!(await p.locator('#ask').isVisible()));
 await p.keyboard.press('t');
 await p.locator('[data-hour="22.25"]').dispatchEvent('click');
 await tick();await shot('night');
 await p.mouse.move(425,301);await p.mouse.down();
 await p.mouse.move(682,332);await p.mouse.up();await tick();
 await p.keyboard.press('r');await tick();
 await p.keyboard.press('Escape');await p.locator('#home').dispatchEvent('click');
 await tick();await shot('square');
 assert.equal(await p.locator('#place span').innerText(),'Piazza del Sole');
 const slot=await p.evaluate(()=>JSON.parse(localStorage['porto-miao-clay-c5']).slots[0]);
 assert.deepEqual(slot.friends,[1]);
 assert.equal(slot.home,null);
 assert.equal(slot.bond,0);
 console.log('Re-entry, farewell, night lighting, mouse look and square recall passed.');
 // Import an edition-four story with both homes and enter alone at night.
 const click=id=>p.locator(id).dispatchEvent('click');
 await p.keyboard.press('Escape');await click('#reset');
 const legacy={game:'Porto Miao',edition:4,cat:{...slot,look:{...slot.look,name:'Pesto'},
  day:7,bond:4,visitDay:3,home:1,feathers:[1,2],fish:[1,7],still:true}};
 await p.locator('#incoming').setInputFiles({name:'Pesto.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))});
 await p.getByText('Imported Pesto into save 2.').waitFor();
 await click('#slots .slot:nth-child(2)');await tick();
 await walk('w',2135);await tick();await walk('d',1240);await tick();
 await ask('Enter Caffè Sole');await tap();await tick();await tick();
 assert.ok(!await p.locator('#buddy').isVisible());
 assert.equal(await p.locator('#place span').innerText(),'Caffè Sole');
 await p.setViewportSize({width:390,height:844});await tick();await shot('portrait');
 await p.keyboard.press('m');await p.keyboard.press('m');await tick();
 await p.keyboard.press('Escape');await click('#visitCafe');await tick();
 await ask('Nap on the windowsill');
 await p.keyboard.press('Escape');await click('#roofHome');await tick();
 const slots=await p.evaluate(()=>JSON.parse(localStorage['porto-miao-clay-c5']).slots);
 assert.equal(slots[0].look.name,'Miso');assert.equal(slots[0].bond,0);
 assert.equal(slots[1].look.name,'Pesto');assert.equal(slots[1].home,1);assert.equal(slots[1].bond,4);
 assert.deepEqual(slots[1].fish,[1,7]);assert.deepEqual(slots[1].feathers,[1,2]);
 assert.deepEqual(errors,[]);
 console.log('Edition-four import, solo entry, portrait map, adoption and both home recalls passed.');
 }
}finally{await browser.close()}
