import assert from 'node:assert/strict';

// Exercise the real controls, using the same deterministic render clock as
// the café routes. Check both ways of switching, independently of graphics.
export async function poses({p,tick,shot}){
 const key='porto-miao-clay-animation-1';
 const press=k=>p.keyboard.press(k);
 const pause=()=>press('Escape');
 const read=k=>p.evaluate(k=>localStorage.getItem(k),k);
 const control=p.locator('#stopMotion');
 const enabled=async value=>assert.equal(await control.getAttribute('aria-pressed'),String(value));
 const hit=selector=>p.locator(selector).dispatchEvent('click');
 const touch=await p.evaluate(()=>navigator.maxTouchPoints>0);
 const before=await read('porto-miao-clay-c5');
 await pause();await enabled(false);
 assert.equal(await read(key),null);
 await control.focus();await press('Enter');await enabled(true);
 assert.equal(await read(key),'stop');
 await shot('pose-menu');
 await pause();await tick(38);
 assert.equal(await read('porto-miao-clay-c5'),before);
 await press('n');await tick(42);
 assert.equal(await read(key),'smooth');assert.match(await p.locator('#toast').innerText(),/Smooth/);
 await press('n');await tick(49);assert.match(await p.locator('#toast').innerText(),/12 poses/);
 await p.reload();await tick(95);await pause();await enabled(true);
 assert.equal(await read('porto-miao-clay-workshop-1'),null);
 await hit('#quality');await hit('#quality');
 assert.equal(await p.locator('#quality').innerText(),'Graphics · Eco');
 await enabled(true);assert.ok(await control.isEnabled());
 await pause();await tick(135);
 await press('b');await p.getByText('Sit',{exact:true}).first().dispatchEvent('click');
 for(let i=0;i<12;i++)await tick(125);
 await shot('pose-eco');
 if(touch){
  for(const [width,height] of [[390,844],[844,390],[320,568]]){
   await p.setViewportSize({width,height});await tick(125);
   await p.locator('#pauseBtn').tap();
   await control.evaluate(b=>b.scrollIntoView({block:'center'}));
   await control.tap();await enabled(false);
   assert.ok(await p.locator('#panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Menu overflow');
   const rect=await control.boundingBox();
   assert.ok(rect.height>=44&&rect.x>=0&&rect.x+rect.width<=width&&rect.y>=0&&rect.y+rect.height<=height,
    'Stop motion at '+width+' × '+height+' '+JSON.stringify(rect));
   await control.tap();await enabled(true);await shot('pose-touch-'+width);
   await p.locator('#close').tap();await tick(100);
   await p.locator('#leap').tap();await tick(170);await tick(120)
  }
 }
 await p.setViewportSize({width:1280,height:764});await tick(100);
 await p.evaluate(k=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(name,value){
   if(name===k)throw Error('Blocked preference');
   return write.call(this,name,value)
  }
 },key);
 await pause();await hit('#stopMotion');await enabled(false);
 assert.match(await p.locator('#poseInfo').innerText(),/tab only/);
 await pause();await tick(100);await p.reload();await tick(120);await pause();await enabled(true);
 assert.equal(await read('porto-miao-nine-lives-4'),null);
 assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
 console.log('Stop motion, keyboard, persistence, blocked storage, Eco and '+(touch?'three touch sizes':'mouse')+' passed.')
}
