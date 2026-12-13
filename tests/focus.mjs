import assert from 'node:assert/strict';

// Keep the simulation still while comparing raw canvas pixels. The label,
// whiskers and eyes should be unchanged even when the horizon softens.
export async function checkFocus({p,shot,tick}){
 const hit=s=>p.locator(s).dispatchEvent('click'),pause=()=>p.keyboard.press('Escape');
 const focus=p.locator('#focus'),quality=p.locator('#quality');
 const key='porto-miao-clay-focus-1';
 const sample=async name=>p.evaluate(name=>{
  window.step(0);
  const w=1280,h=764,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(document.querySelector('#world'),0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h).data;
  if(name){window.referenceFrame=pixels;return}
  function compare(x,y,width,height){
   let sum=0,n=0;
   for(let j=y;j<y+height;j++)for(let i=x;i<x+width;i++){
    const k=4*(j*w+i);
    for(let c=0;c<3;c++){sum+=Math.abs(window.referenceFrame[k+c]-pixels[k+c]);n++}
   }
   return sum/n
  }
  return {face:compare(569,422,131,182),box:compare(276,459,218,95),
   whiskers:compare(505,494,239,55),distance:compare(220,117,835,223)}
 },name);
 const read=()=>p.evaluate(()=>localStorage.getItem('porto-miao-clay-c5'));
 const story=await read();
 await sample('soft');await shot('focus-on');
 const fixed=await sample();
 await pause();await shot('optics');
 assert.equal(await focus.getAttribute('aria-pressed'),'true');
 await focus.focus();await p.keyboard.press('Enter');
 assert.equal(await focus.getAttribute('aria-pressed'),'false');
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'off');
 await pause();
 const diff=await sample();await shot('focus-off');
 console.log('Mean absolute RGB changes',diff,'stationary noise',fixed.distance);
 assert.ok(diff.distance>fixed.distance+.32,'Distant scenery did not change');
 for(const id of ['face','box','whiskers'])assert.ok(diff[id]<fixed[id]+.03,id+' lost focus');
 assert.equal(await read(),story);
 await pause();await hit('#quality');assert.equal(await quality.innerText(),'Graphics · Eco');
 assert.ok(await focus.isDisabled());assert.match(await p.locator('#lensInfo').innerText(),/sharp/);
 await pause();await tick(100);await shot('focus-eco');
 await pause();await hit('#quality');await hit('#quality');assert.equal(await quality.innerText(),'Graphics · High');
 await pause();await tick(140);
 await p.reload();await tick(220);await pause();
 assert.equal(await focus.getAttribute('aria-pressed'),'false');
 await hit('#focus');await pause();await tick(190);
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'on');
 await p.keyboard.down('w');await tick(480);await sample('moving');
 await pause();await hit('#focus');await pause();
 const moving=await sample();
 assert.ok(moving.distance<.08,'Walking scene should already be sharp');
 await p.keyboard.up('w');
 await p.evaluate(k=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){
   if(name===k)throw Error('No preference storage');write.call(this,name,value)
  }
 },key);
 await pause();await hit('#focus');
 assert.match(await p.locator('#lensInfo').innerText(),/tab/);
 assert.equal(await focus.getAttribute('aria-pressed'),'true');
 await pause();await tick();
 console.log('Sharp foreground, soft distance, clear movement, Eco, reload and blocked preference writes passed.')
}

// A repeatable slow-frame sequence exercises the Auto decisions. No
// real device has to freeze, and no game internals are exposed to the page.
export async function checkAuto({p,shot,tick}){
 const pixels=()=>p.locator('#world').evaluate(c=>c.width*c.height);
 const focus=p.locator('#focus'),quality=p.locator('#quality');
 const pause=()=>p.keyboard.press('Escape');
 const initial=await pixels();
 assert.equal(initial,1280*764);
 for(let i=0;i<21;i++)await tick(83);
 const reduced=await pixels();
 assert.ok(reduced>795000&&reduced<=800000);
 await shot('reduced');await pause();
 assert.equal(await quality.innerText(),'Graphics · Auto');
 assert.ok(await focus.isEnabled());
 assert.equal(await focus.getAttribute('aria-pressed'),'true');
 await pause();
 for(let i=0;i<21;i++)await tick(83);
 const light=await pixels();
 assert.ok(light>596000&&light<=601000);
 await shot('small-detail');await pause();
 assert.ok(await focus.isEnabled());await pause();
 // On the N95, compiling all the scene materials a second time caused
 // a two-second pause. Count program creation in this fixed view only.
 await p.evaluate(()=>{
  const gl=document.querySelector('#world').getContext('webgl2');
  const make=gl.createProgram;window.programs=0;
  gl.createProgram=function(){window.programs++;return make.call(this)}
 });
 for(let i=0;i<21;i++)await tick(83);
 assert.equal(await pixels(),light);
 const count=await p.evaluate(()=>{
  delete document.querySelector('#world').getContext('webgl2').createProgram;
  return window.programs
 });
 assert.equal(count,0,'Changing the Auto budget compiled new materials');
 await shot('light');await pause();
 assert.equal(await quality.innerText(),'Graphics · Auto');
 assert.ok(await focus.isDisabled());
 assert.match(await p.locator('#lensInfo').innerText(),/Auto is using Eco/);
 await shot('fallback-menu');
 // A short quiet spell should not flip the finish. A longer one restores
 // the lens, at the same reduced size and without changing the saved mode.
 await pause();
 for(let i=0;i<24;i++)await tick(40);
 await pause();assert.ok(await focus.isDisabled());await pause();
 for(let i=0;i<78;i++)await tick(40);
 await pause();
 assert.equal(await pixels(),light);
 assert.ok(await focus.isEnabled());assert.equal(await focus.getAttribute('aria-pressed'),'true');
 assert.equal(await quality.innerText(),'Graphics · Auto');
 await quality.dispatchEvent('click');
 assert.equal(await quality.innerText(),'Graphics · High');
 assert.ok(await focus.isEnabled());
 assert.equal(await focus.getAttribute('aria-pressed'),'true');
 await pause();await tick(83);
 assert.equal(await pixels(),initial);
 assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
 console.log('Auto keeps focus through two reductions, falls back without extra shader programs, restores detail on sustained recovery and returns to High.',{initial,reduced,light})
}
