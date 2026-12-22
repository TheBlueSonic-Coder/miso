import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {sampleScene} from './scenery.mjs';

// Navigate the shipping HTML through the same swipes and prompts as the
// player. The shared test clock makes each crossing independent of FPS.
export async function pescatori({p,tick,shot:snap,shots,walk,graphics,ask}){
 const args=process.argv,phone=args.includes('--touch'),stats={};
 const shot=async name=>{
  await snap(name);
  if(args.includes('--measure')&&['landing','cart','market','net','rooftop','float','nap','express'].includes(name)){
   stats[name]=await sampleScene(p);
   if(shots)writeFileSync(shots+'/port.json',JSON.stringify(stats,null,2))
  }
 };
 const click=async selector=>{
  const el=p.locator(selector);
  if(phone){await el.scrollIntoViewIfNeeded();await el.tap({force:true})}
  else await el.dispatchEvent('click')
 };
 const key=async(desktop,mobile)=>phone?click(mobile):p.keyboard.press(desktop);
 const town=()=>key('t','#clock');
 const hour=async h=>{await town();await click('[data-hour="'+h+'"]');await tick(150)};
 const port=async()=>{await key('Escape','#pauseBtn');await click('#port');await tick(220)};
 const use=async label=>{
  await ask(label);await key('e','#ask');await tick(181)
 };
 const device=phone?await p.context().newCDPSession(p):null;
 const touch=(type,points=[])=>device.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 const go=async (key,m)=>{
  if(!phone)await walk(key,Math.round(m*1000/3.96+60));
  else{
   const [dx,dy]={a:[-37,0],d:[37,0],w:[0,-37],s:[0,37]}[key];
   const pad=await p.locator('#pad').boundingBox();
   const x=pad.x+pad.width*.5,y=pad.y+pad.height*.5;
   await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+dx,y:y+dy}]);
   await tick(Math.round(m*1000*43/(3.96*37)+60));await touch('touchEnd')
  }
  await tick(289)
 };
 const turn=async(angle,pitch=0)=>{
  const {width,height}=p.viewportSize();
  const dx=-angle/.0062,dy=pitch/.0045;
  const x=Math.round(width/2-dx/2),y=Math.round(height/2-dy/2);
  if(phone){
   await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+dx,y:y+dy}]);await touch('touchEnd')
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy);await p.mouse.up()
  }
  await tick(222)
 };
 const coast=async (ms,step=316)=>{while(ms>0){await tick(Math.min(ms,step));ms-=step}};
 const lane=async()=>{
  await port();await go('w',5.2);
  await turn(Math.PI*.422);await go('w',1.65);await go('d',1.93);await go('w',6.4);
 };
 if(!args.includes('--auto'))await graphics('Auto');
 if(args.includes('--eco'))await graphics('High');
 if(args.includes('--friends')){
  await go('w',3.18);await use('Greet Luna');assert.ok(await p.locator('#buddy').isVisible())
 }
 await town();await click('#hold');await click('[data-hour="8"]');await tick(214);
 await port();await shot('landing');
 await go('w',5.21);await shot('express');
 await use('Ride the Sardine Express');await ask('Hop off');
 await coast(2110);await shot('cart');
 await coast(4650);await shot('bend');
 await coast(4210);await shot('arch');
 await coast(5500);await shot('market');
 assert.match(await p.locator('#place').innerText(),/Market Lane/);
 await use('Ride the Sardine Express');await coast(5340);await shot('return');
 await key('Space','#leap');await tick(972);await shot('jump');
 assert.doesNotMatch(await p.locator('#ask').innerText(),/Hop off/);
 if(args.includes('--short'))return;
 await hour(20);await lane();await shot('net');
 await coast(3996);await shot('fig');
 await use('Climb the net');await coast(3132);await shot('summit');
 await go('w',1.76);await go('a',1.81);await shot('rooftop');
 await use('Nap at sunset');await coast(2281);await shot('nap');
 await hour(12);await lane();await go('d',1.186);await shot('float');
 await use('Bat the cork float');await tick(112);await shot('play');
 await go('a',1.12);await go('w',4.26);await go('d',.78);await shot('basket');
 await use('Hide in the fish basket');await tick(882);await shot('hiding');
 await use('Hop out of the basket');await tick(892);
 await go('a',.52);await go('w',4.32);await shot('coil');
 await use('Nap in the rope coil');await coast(1900);await shot('rest');
 console.log('The Sardine Express, return jump, net, two naps, cork and fish basket passed.')
}
