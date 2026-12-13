import assert from 'node:assert/strict';

export async function checkWorkshop({p,tick,shot,walk,touch}){
 const key=k=>p.keyboard.press(k),loc=s=>p.locator(s);
 const hit=async s=>touch?loc(s).tap():loc(s).click();
 const book=()=>p.evaluate(()=>localStorage.getItem('porto-miao-clay-c5'));
 const settings=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-workshop-1')));
 const value=k=>loc('#dial-'+k).inputValue();
 const frame=async()=>{
  await tick(0);return p.evaluate(()=>Array.from(window.probePixels))
 };
 const delta=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0);
 const fits=async()=>{
  const ok=await loc('#workshop').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return el.scrollWidth<=el.clientWidth+1&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1
      &&el.querySelector('#keepLook').getBoundingClientRect().bottom<=r.bottom
  });
  assert.ok(ok,'Workshop clipped at '+JSON.stringify(p.viewportSize()))
 };
 await tick();
 if(touch){
  await p.setViewportSize({width:390,height:844});await tick();
  await hit('#pauseBtn');await shot('pause-phone');
  const focus=loc('#focus');
  assert.equal(await focus.getAttribute('aria-pressed'),'true');
  await hit('#focus');assert.equal(await focus.getAttribute('aria-pressed'),'false');
  await hit('#focus');assert.equal(await focus.getAttribute('aria-pressed'),'true');
  await hit('#openWorkshop');
  await tick();await fits();await shot('workshop-phone');
  const box=await loc('#dial-depth').boundingBox();
  await p.touchscreen.tap(box.x+box.width*.25,box.y+box.height/2);
  assert.ok(+await value('depth')<105);
  await hit('[data-bank="light"]');await hit('[data-finish="Pressed"]');await tick();
  assert.equal(await value('warm'),'15');
  await p.setViewportSize({width:740,height:360});await tick();await fits();await shot('workshop-landscape');
  await hit('#foldWorkshop');await hit('#leap');await tick(185);
  await hit('#foldWorkshop');await hit('#keepLook');
  assert.equal((await settings()).depth,195);
  for(const [width,height] of [[320,568],[568,320],[768,1024],[960,600]]){
   await p.setViewportSize({width,height});await tick();
   await hit('#pauseBtn');await hit('#openWorkshop');await fits();
   await hit('#defaultLook');await hit('#keepLook');
   assert.equal((await settings()).depth,145)
  }
  console.log('Touch focus, slider, presets, fold, jump, reset and six screen sizes passed.');return
 }
 await key('Escape');await shot('pause');await hit('#openWorkshop');await tick();
 assert.equal(await value('depth'),'145');await fits();await shot('workshop');
 const profile=await book();
 assert.equal(await settings(),null);
 await loc('#dial-depth').focus();await key('ArrowRight');
 assert.equal(await value('depth'),'150');
 await hit('#defaultLook');await hit('[data-finish="Soft"]');await tick();
 assert.equal(await value('depth'),'85');
 await hit('#cancelWorkshop');
 assert.equal(await settings(),null);
 await key('l');
 assert.ok(await loc('#workshop').evaluate(el=>el===document.activeElement));
 assert.equal(await value('depth'),'145');
 // Control the same camera without advancing time. Each dial must change
 // actual WebGL pixels rather than simply reflecting an input label.
 const bounds=[['depth',0,250],['rough',0,100],['wax',0,200],['sun',40,160],['shadow',0,100],['warm',-60,60]];
 const changes={};
 for(const [name,min,max] of bounds){
  const dial=loc('#dial-'+name);
  if(name==='sun')await hit('[data-bank="light"]');
  await dial.focus();await key('Home');assert.equal(await value(name),String(min));
  const low=await frame();
  const still=await frame();
  await key('End');assert.equal(await value(name),String(max));
  const high=await frame();changes[name]=delta(still,high);
  assert.ok(changes[name]>delta(low,still)+10,name+' does not affect the scene');
  await hit('#defaultLook')
 }
 console.log('Measured pixel differences',changes);
 await hit('[data-finish="Pressed"]');await frame();
 await shot('workshop-light');
 await hit('#beforeLook');assert.equal(await value('depth'),'145');
 assert.ok(await loc('#dial-warm').isDisabled());
 assert.equal(await loc('#keepLook').innerText(),'Keep edit');
 await hit('#beforeLook');assert.equal(await value('depth'),'195');
 assert.equal(await book(),profile);
 await hit('#keepLook');assert.equal((await settings()).depth,195);
 assert.equal(await book(),profile);
 await p.reload();await tick();await tick();
 await key('l');assert.equal(await value('depth'),'195');
 await hit('#defaultLook');await key('Escape');assert.equal((await settings()).depth,195);
 await key('l');await hit('#defaultLook');await key('l');
 assert.equal((await settings()).depth,145);
 await key('Escape');await p.getByText('Graphics · Auto',{exact:true}).click();await key('Escape');
 await key('t');await loc('[data-hour="20"]').dispatchEvent('click');await tick();
 await key('b');await p.getByText('Sit',{exact:true}).first().dispatchEvent('click');
 await tick(470);await tick(430);await key('l');
 await p.mouse.move(527,394);await p.mouse.down();await p.mouse.move(546,384);await p.mouse.up();
 await p.mouse.wheel(0,-245);
 for(let i=0;i<16;i++)await tick(132);
 await shot('workshop-sunset');
 await hit('[data-bank="light"]');await hit('[data-finish="Soft"]');await tick(200);
 await shot('soft-light');await hit('#foldWorkshop');await walk('a',208);await tick();
 assert.match(await loc('#ask').innerText(),/box/);
 await hit('#foldWorkshop');await hit('#cancelWorkshop');
 assert.ok(await loc('#workshop').isHidden());
 await key('l');assert.equal(await value('depth'),'145');await key('Escape');
 // Walk into the café on Eco with the workshop open and measure the
 // response to the same lighting controls indoors.
 await key('Escape');await loc('#home').dispatchEvent('click');await tick();
 await key('Escape');await p.getByText('Graphics · High',{exact:true}).dispatchEvent('click');
 await key('Escape');await tick();
 await key('t');await loc('[data-hour="8"]').dispatchEvent('click');await tick();
 await key('l');
 const response=async name=>{
  const dial=loc('#dial-'+name);
  await dial.focus();await key('Home');const low=await frame(),still=await frame();
  await key('End');const high=await frame();
  assert.ok(delta(still,high)>delta(low,still)+10,'No Eco response from '+name)
 };
 await response('depth');await hit('#defaultLook');
 await walk('w',2140);await tick();await walk('d',1240);await tick();await key('e');await tick();await tick();
 assert.equal(await loc('#place span').innerText(),'Caffè Sole');
 assert.ok(await loc('#workshop').isVisible());
 await response('depth');await hit('[data-bank="light"]');await response('warm');await response('sun');
 await hit('#defaultLook');await frame();await shot('workshop-cafe-eco');await key('Escape');
 assert.equal((await settings()).depth,145);
 assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
 console.log('Live controls, undo, comparison, device preferences, movement, Eco, indoor lighting and slot isolation passed.')
}
