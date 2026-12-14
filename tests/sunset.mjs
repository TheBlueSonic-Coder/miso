import assert from 'node:assert/strict';
import {sunsetStory} from './homecoming.mjs';

// Real button, keyboard, drag and touch input in a disposable day-34 slot.
// Advance the same number of frames for each camera in the two editions.
export async function sunset({p,tick,shot}){
 const args=process.argv.slice(2),touch=args.includes('--touch'),eco=args.includes('--eco');
 const current=/C(?:8(?:\.1)?|9) ·/.test(await p.title());
 if(current){
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('#name')).backgroundImage.includes('url('),null,{polling:50});
  await p.evaluate(()=>{
   // Count synchronous measurements on the moving tags without changing their values.
   window.tagReads=0;
   const width=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetWidth').get;
   for(const tag of document.querySelectorAll('#bubbles > div')){
    Object.defineProperty(tag,'offsetWidth',{get(){window.tagReads++;return width.call(this)}})
   }
  })
 }
 const photo=async name=>{
  assert.ok(await p.locator('#panel').isHidden());
  if(current){
   const rects=await p.locator('#bubbles > div:not([hidden])').evaluateAll(tags=>tags.map(tag=>{
    const r=tag.getBoundingClientRect();
    return {valid:r.left>=5.8&&r.right<=innerWidth-5.8&&r.bottom>0&&r.bottom<innerHeight,transform:tag.style.transform}
   }));
   if(name==='portrait')assert.ok(rects.length,'Expected a visible marker');
   for(const r of rects)assert.ok(r.valid&&r.transform,JSON.stringify(r))
  }
  await shot(name)
 };
 const tap=async el=>{
  if(!touch)return el.dispatchEvent('click');
  await el.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
  const box=await el.boundingBox();
  assert.ok(box&&box.width>20&&box.height>20);
  await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 };
 const action=async name=>{
  if(touch)await tap(p.locator('#acts'));
  else await p.keyboard.press('b');
  const el=p.getByRole('button',{name,exact:true});
  await tap(el);
  assert.ok(await p.locator('#layer').isHidden(),'Action did not close '+name)
 };
 const wait=async n=>{for(let i=0;i<n;i++)await tick(125)};
 const archive=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')).slots[1]);
 const quality=eco?'Eco':'High';
 await sunsetStory(p,tick,{day:34,hour:20.05,quality,feathers:[0,1,2,3,4,5]});
 const story=await archive();
 assert.ok(story.still&&story.day===34&&story.quality===quality&&story.feathers.length===6);
 await action('Sit');await wait(15);
 if(!touch){
  await p.mouse.move(585,406);await p.mouse.down();await p.mouse.move(574,369);await p.mouse.up();
  await p.mouse.wheel(0,115);
 }
 await wait(8);await photo('piazza');
 if(touch)await action('Face camera');else await p.keyboard.press('v');
 await wait(7);await photo('portrait');
 if(!args.includes('--quick')){
  // Watch the breeze arrive and the eyelids close after the petal lands.
  await wait(11);await photo('falling');
  await wait(9);await photo('tracking');
  await wait(6);await photo('blink');
  await wait(5);await photo('after');
  if(touch){
   await p.setViewportSize({width:745,height:430});await wait(4);await photo('landscape');
   await p.setViewportSize({width:430,height:745});await wait(4);await photo('return');
   await action('Follow view')
  }else await p.keyboard.press('r');
  await p.keyboard.press('Escape');await p.locator('#home').dispatchEvent('click');await wait(3);
  await action('Wave');await wait(6);
  if(touch)await action('Face camera');else await p.keyboard.press('v');
  await wait(5);await photo('face');
  await action('Wash');await wait(10);await photo('washing');
  await wait(18);
  if(touch){
   await action('Follow view');
   for(const [width,height] of [[320,568],[390,844],[844,390],[430,745]]){
    await p.setViewportSize({width,height});await tick();
    assert.ok(await p.evaluate(()=>{
     const nodes=['#acts','#leap','#pad','#mew','#clock'].map(id=>document.querySelector(id));
     const rect=q=>document.querySelector(q).getBoundingClientRect();
     const apart=(a,b)=>a.right<=b.left||a.left>=b.right||a.top>=b.bottom||b.top>=a.bottom;
     if(!apart(rect('#counters'),rect('#place'))||!apart(rect('#status'),rect('nav')))return false;
     return nodes.every(n=>{
      const r=n.getBoundingClientRect();
      return r.width>29&&r.height>29&&r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
     })&&document.documentElement.scrollWidth<=innerWidth
    }),'Touch controls clipped at '+width);
    await tap(p.locator('#mew'));await tick()
   }
   if(current)await insetControls(p,tap,tick,shot)
  }
 }
 assert.equal(await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getError()),0);
 if(current)assert.equal(await p.evaluate(()=>window.tagReads),0);
 assert.deepEqual(await archive(),story);
 console.log('Sunset portrait, camera input, WebGL and held save passed.',touch?'Touch':'Mouse',quality)
}

// Cover the whole screen with the WebGL scene. On a phone the browser
// can reserve strips at the edges for the camera and the system gesture.
async function insetControls(p,tap,tick,shot){
 const session=await p.context().newCDPSession(p);
 const check=async (ids,insets)=>{
  const problems=await p.evaluate(({ids,insets:s})=>{
   const rect=id=>document.querySelector(id).getBoundingClientRect();
   const bad=[];
   for(const id of ids){
    const r=rect(id);
    const minHeight=id==='#place'?12:20; // The place name is text, never a touch target.
    if(r.width<20||r.height<minHeight||r.left<s.left-1||r.right>innerWidth-s.right+1||
       r.top<s.top-1||r.bottom>innerHeight-s.bottom+1)bad.push([id,r.toJSON()])
   }
   if(ids.includes('#status')){
    for(const pair of [['#status','nav'],['#status','#place'],['#counters','#place'],['#place','nav'],['#acts','#leap']]){
     const [a,b]=pair.map(rect);
     if(a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom)bad.push(['overlap',...pair])
    }
   }
   if(ids.includes('#workshop')){
    const tray=rect('#workshop'),jump=rect('#leap');
    if(tray.bottom>jump.top&&tray.right>jump.left)bad.push(['workshop covers jump',tray.toJSON()])
   }
   if(ids.includes('#place'))for(const tag of document.querySelectorAll('#bubbles > div:not([hidden])')){
    const r=tag.getBoundingClientRect();
    if(r.left<s.left+5||r.right>innerWidth-s.right-5||r.top<s.top+5||
       r.bottom>innerHeight-s.bottom-5)bad.push(['marker',r.toJSON()])
   }
   const world=rect('#world');
   if(world.width!==innerWidth||world.height!==innerHeight)bad.push(['canvas',world.toJSON()]);
   return bad
  },{ids,insets});
  assert.deepEqual(problems,[],'Phone safe area '+JSON.stringify(problems))
 };
 const hit=q=>tap(p.locator(q));
 try{
  for(const [width,height,top,right,bottom,left] of [
   [430,932,59,0,34,0],[932,430,0,59,21,59],[390,844,47,0,34,0],[844,390,0,47,21,47]
  ]){
   await p.setViewportSize({width,height});
   const insets={top,right,bottom,left};
   await session.send('Emulation.setSafeAreaInsetsOverride',{insets});
   await tick();await tick();
   await check(['#status','#counters','#place','nav','#pad','#mew','#leap','#acts'],insets);
   // Opening the Actions menu pauses WebGL. Inspect that dialog in the
   // DOM and sample the next rendered frame after the menu has closed.
   await hit('#acts');assert.ok(await p.locator('#layer').isVisible());
   await check(['#panel'],insets);
   const face=p.getByRole('button',{name:'Face camera',exact:true});
   await tap(face);await tick();
   assert.ok(await p.locator('#layer').isHidden());
   await check(['#status','#counters','#place','nav','#pad','#mew','#leap','#acts'],insets);
   await shot('safe-'+width);
   await hit('#acts');await tap(p.getByRole('button',{name:'Follow view',exact:true}));await tick();
   await hit('#status');await tick();
   await check(['#editCard','#begin','#undo'],insets);
   await hit('#undo');await tick();assert.ok(await p.locator('#maker').isHidden());
   await p.keyboard.press('l');await tick();
   await check(['#workshop','#leap','#pad'],insets);
   await p.keyboard.press('Escape');await tick()
  }
  console.log('Phone cutouts and gesture area passed in portrait and landscape.')
 }finally{
  await session.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
  await session.detach()
 }
}
