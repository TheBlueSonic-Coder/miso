import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {sampleScene} from './scenery.mjs';

export async function observeSounds(p){
 // Run the actual Web Audio graph, with one observer for scheduled
 // oscillator pitches and a count of the looping noise sources.
 await p.evaluate(()=>{
  const proto=AudioBufferSourceNode.prototype,start=proto.start,end=proto.stop;
  const active=new Set(),log=window.audioProbe={loops:0,top:0,notes:[]};
  proto.start=function(...a){
   const result=start.apply(this,a);
   if(this.loop){active.add(this);log.loops=active.size;log.top=Math.max(log.top,log.loops)}
   return result
  };
  proto.stop=function(...a){
   const result=end.apply(this,a);active.delete(this);log.loops=active.size;return result
  };
  const set=AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime=function(value,...rest){
   if(value>1)log.notes.push(value);
   return set.call(this,value,...rest)
  }
 });
 return ()=>p.evaluate(()=>window.audioProbe);
}

// Navigate the shipping HTML through the same swipes and prompts as the
// player. The shared test clock makes each crossing independent of FPS.
export async function pescatori({p,tick,shot:snap,shots,walk,graphics,ask}){
 const args=process.argv,phone=args.includes('--touch'),stats={};
 const device=phone?await p.context().newCDPSession(p):null;
 // Rotate the reserved strips with the screen. The WebGL scene may fill
 // the cutout, but a player must be able to tap every visible control.
 let safe;
 const setInsets=async()=>{
  if(!args.includes('--insets'))return;
  const {width,height}=p.viewportSize(),cut=Math.min(width,height)===430?59:47;
  safe=width>height?{left:cut,top:0,right:cut,bottom:21}:{left:0,top:cut,right:0,bottom:34};
  await device.send('Emulation.setSafeAreaInsetsOverride',{insets:safe})
 };
 if(args.includes('--insets')){
  assert.ok(phone,'Use --touch for inset tests');
  if(!args.includes('--landscape'))await p.setViewportSize({width:430,height:932});
  await setInsets();await tick(150)
 }
 const rotate=async()=>{
  if(!phone||!args.includes('--rotate'))return;
  const {width,height}=p.viewportSize();
  // Chrome delivers the resize event independently from the stepped
  // clock. Let the renderer resize before advancing the next game frame.
  await p.evaluate(()=>{
   window.rotationSeen=false;
   addEventListener('resize',()=>{window.rotationSeen=true},{once:true})
  });
  await p.setViewportSize({width:height,height:width});
  await p.waitForFunction(()=>window.rotationSeen,null,{polling:20,timeout:4000});
  await setInsets();
  await tick(211);
  const box=await p.locator('#world').boundingBox();
  assert.ok(Math.abs(box.width-height)<1&&Math.abs(box.height-width)<1,'Rotated view');
  const painted=await p.evaluate(()=>{
   const canvas=document.getElementById('world');
   return Math.abs(canvas.width/canvas.height-innerWidth/innerHeight)<.01&&window.dominant<.82
  });
  assert.ok(painted,'A painted frame at the rotated aspect ratio')
 };
 const shot=async name=>{
  await snap(name);
  if(phone)await onScreen(p,name,safe);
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
 let crossing='',frame=0;
 const coast=async (ms,step=316)=>{
  while(ms>0){
   await tick(Math.min(ms,step));ms-=step;
   if(crossing&&args.includes('--frames')){
    const sample=await p.evaluate(()=>{
     const colors=new Uint8ClampedArray(window.probePixels),r=colors.filter((_,i)=>i%4===0);
     return {high:window.dominant,spread:Math.max(...r)-Math.min(...r)}
    });
    assert.ok(sample.high<.7&&sample.spread>57,'Blocked cart camera at '+crossing+frame);
    if(shots)await p.screenshot({path:shots+'/'+crossing+'-'+frame+'.jpg',type:'jpeg',quality:72,scale:'css'});
    frame++
   }
  }
 };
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
 if(args.includes('--porch')){
  // Arrive while lunch is being served and keep walking into the
  // doormat. Orbit against the wall, then use both sides of the door.
  await hour(12);await key('Escape','#pauseBtn');await click('#home');await tick(221);
  await go('w',8.58);await go('d',6.6);await shot('mat');await ask('Enter Caffè Sole');
  await go('s',.33);await turn(.9);await shot('side');await turn(.7);await shot('top');
  await rotate();await turn(.46);await shot('reverse');await rotate();
  await use('Enter Caffè Sole');await coast(1200);await shot('inside');
  assert.equal(await p.locator('#place span').innerText(),'Caffè Sole');
  await go('s',4.66);await use('Back to the piazza');await coast(1200);await shot('exit');
  assert.equal(await p.locator('#place span').innerText(),'Piazza del Sole');
  await ask('Enter Caffè Sole');
  if(args.includes('--friends'))assert.ok(await p.locator('#buddy').isVisible());
  console.log('Café mat, camera orbit, lunch and return passed.');
  return
 }
 if(args.includes('--interrupt')){
  // A rider can leave at any point. Test an occupied save against a second
  // cat with an established home, always in this browser's disposable book.
  if(phone){await p.setViewportSize({width:375,height:667});await tick(219)}
  const book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
  const startRide=async()=>{
   await port();await go('w',5.21);await use('Ride the Sardine Express');
   await coast(3260);await ask('Hop off')
  };
  const onFoot=async name=>{
   await coast(1030);await shot(name);
   assert.doesNotMatch(await p.locator('#ask').innerText(),/Hop off/);
   await key('Space','#leap');await tick(289);await coast(710)
  };
  const pause=()=>key('Escape','#pauseBtn');
  await startRide();await shot('small-ride');await rotate();await shot('sideways');
  await use('Hop off');await onFoot('early');await rotate();
  await hour(20);await port();await go('w',5.21);await shot('after-hours');
  assert.doesNotMatch(await p.locator('#ask').innerText(),/Sardine Express/);
  await town();assert.match(await p.locator('#panel').innerText(),/cart is resting/);
  await click('[data-hour="8"]');await tick(241);
  await startRide();await hour(12);await onFoot('time-skip');
  await hour(8);await startRide();await pause();await click('#reset');
  const original=(await book()).slots[0];
  const cat={...original,look:{...original.look,name:'Fico'},day:24,hour:8,still:true,home:2,feathers:[1,2]};
  await p.locator('#incoming').setInputFiles({name:'Fico.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({game:'Porto Miao',edition:4,cat}))});
  await p.getByText('Imported Fico into save 2.').waitFor();
  const select=i=>click('#slots .slot:nth-child('+i+')');
  await select(2);await onFoot('switched');assert.equal(await p.locator('#name b').innerText(),'Fico');
  const first=(await book()).slots[0];
  for(const k of ['cart','port','ride','rode','delivery','inBasket'])assert.ok(!(k in first));
  await hour(20);await lane();await use('Climb the net');await coast(3132);
  await go('w',1.76);await go('a',1.81);await use('Nap at sunset');await coast(1933);await shot('fico');
  await hour(8);
  const second=(await book()).slots[1];
  assert.equal(second.home,2);assert.deepEqual(second.feathers,[1,2]);
  await startRide();await pause();await click('#reset');await select(1);
  await onFoot('returned');assert.equal(await p.locator('#name b').innerText(),'Miso');
  const restored=await book();
  assert.equal(restored.active,0);assert.deepEqual(restored.slots[0],first);
  assert.equal(restored.slots[1].home,2);assert.equal(restored.slots[1].day,25);
  console.log('Hop off, closing time, time change, two mid-ride slot changes and original rooftop home passed.');return
 }
 if(args.includes('--views')){
  // Postcards use the ordinary orbit and pose controls, including HUD.
  const hold=async()=>coast(2850,130);
  const sit=async()=>{
   await p.keyboard.press('b');await p.getByText('Sit',{exact:true}).first().dispatchEvent('click');
   await coast(580,115)
  };
  await port();await turn(-Math.PI*.078);await go('w',5.06);await go('d',.57);await go('w',2.815);
  await turn(1.242,.184);await hold();await shot('morning-shift');
  await turn(1.358,.156);await shot('warehouse');
  await hour(20);await hold();await shot('second-boat');
  await turn(-.628,-.25);await shot('mooring');
  await port();await turn(-Math.PI*.078);await go('w',3.91);await go('d',.557);
  await turn(-.768,-.07);await sit();await shot('sails');
  await lane();await go('w',3.718);await go('d',.766);
  await sit();await turn(-.233,-.108);await shot('flower-street');
  await turn(3.328,-.051);await shot('lane-portrait');
  await p.keyboard.press('v');await hold();await shot('portrait');
  await hour(22.25);await hold();await shot('stars');
  await port();await go('w',1.75);await turn(.337,-.054);await shot('lamplight');
  await hour(20);await port();await hold();await shot('evening');
  console.log('Landing, alley, lights and two portraits passed.');return
 }
 if(args.includes('--sounds')){
  const sound=await observeSounds(p);
  await port();await coast(2078,128);
  assert.equal((await sound()).loops,1);
  assert.ok((await sound()).notes.includes(199),'Creak at the landing');
  await go('w',5.21);await use('Ride the Sardine Express');await coast(2080,126);
  const {notes,top}=await sound();
  assert.equal(top,1);assert.equal(notes.filter(n=>n===807).length,2);
  assert.ok(notes.includes(135),'Wheels turning');
  await key('Escape','#pauseBtn');assert.equal((await sound()).loops,0);
  await click('#sound');await click('#port');await tick(191);
  const muted=await sound();await key('q','#mew');await tick(196);
  assert.deepEqual(await sound(),muted);
  await key('Escape','#pauseBtn');await click('#sound');await click('#home');await tick();
  await hour(12);await go('w',9.7);await go('d',1.106);await coast(2650,130);
  assert.equal((await sound()).loops,0);
  assert.ok((await sound()).notes.includes(1718),'Café crockery');
  console.log('One surf loop, wood, bell, wheels, mute and café crockery passed.');return
 }
 if(args.includes('--daily')){
  // Start in town and walk down the public quay with the clock held.
  await go('d',1.154);await go('w',20.736);await turn(Math.PI/2);
  await go('w',23.702);await shot('old-pier');
  await go('d',1.52);await go('w',12.929);await shot('welcome');
  assert.match(await p.locator('#place').innerText(),/Pescatori/);
  await go('w',6.53);await go('d',.981);await turn(.744,.179);await shot('unloading');
  await town();await click('#hold');await click('#resume');await tick(170);
  await tick(5260);await shot('arrival');
  await tick(7240);await shot('breakfast');
  await tick(6700);await shot('depart');
  await tick(2750);await shot('paint');
  await port();await go('w',5.2);await turn(-Math.PI*.078);await go('w',1.24);
  await turn(1.344,.093);await shot('skipper');
  await tick(10910);await shot('late-morning');
  await tick(47100);await lane();await shot('luna');
  assert.match(await p.locator('#speech').innerText(),/Your turn/);
  await coast(1900);await shot('dare');
  await hour(12);await port();await turn(-Math.PI*.078);await go('w',4.931);
  await use('Ride the Sardine Express');await coast(15800);await shot('produce');
  await coast(10780);await shot('fruit');
  await coast(2200);await turn(.862,.235);await shot('orange');
  await use('Bat the orange');await shot('swat');
  await hour(20);await port();await shot('harbour-sunset');
  await hour(22.25);await lane();await go('w',3.134);await shot('night');
  console.log('West pier walk, working day, live sailing, orange and night passed.');return
 }
 if(args.includes('--story')){
  await go('w',6.65);await go('d',1.577);await shot('sofia');
  await use('Greet Sofia');await tick(700);
  await town();await shot('town-life');await click('#portGate');await tick();
  await key('m','nav [data-map]');await shot('map');await click('#routes');await shot('routes');
  await click('#localMap');await shot('people');await click('#resume');await tick();
  await turn(-Math.PI*.078);await go('w',5.06);await go('d',.57);await go('w',2.815);
  await shot('bell');await use('Ring the landing bell');await tick(512);await shot('gulls');
  await go('d',.553);await go('w',2.671);await go('a',1.98);await shot('shoal');
  await use('Watch the shoal');await coast(662);await shot('fish');
  await port();await go('w',5.21);await use('Ride the Sardine Express');
  await coast(16900);await shot('delivered');
  await key('Escape','#pauseBtn');await click('#home');await tick();
  await hour(12);await go('w',9.7);await go('d',1.106);await shot('lunch');
  await use('Ask Sofia');await tick(311);
  assert.match(await p.locator('#speech').innerText(),/brought my sardines/);
  await turn(phone?-.937:-1.36,.11);await shot('menu-board');
  await coast(2122);await turn(.373,.033);await shot('terrace');
  console.log('Port map and clock, boat bell, shoal, delivery and remembered lunch passed.');
  return
 }
 await port();await shot('landing');
 await go('w',5.21);await shot('express');
 await use('Ride the Sardine Express');await ask('Hop off');
 crossing='out';
 await coast(2110);await shot('cart');await rotate();
 await coast(4650);await shot('bend');
 await coast(4210);await shot('arch');await rotate();
 await coast(5500);await shot('market');
 assert.match(await p.locator('#place').innerText(),/Market Lane/);
 crossing='back';frame=0;
 await use('Ride the Sardine Express');await coast(5340);await shot('return');
 if(args.includes('--frames')){
  await coast(13400);await shot('home-again');
  assert.match(await p.locator('#place').innerText(),/Pescatori/);
  await ask('Ride the Sardine Express');
  console.log('Full return journey and cart camera checks passed.');return
 }
 crossing='';
 await key('Space','#leap');await tick(972);await shot('jump');
 assert.doesNotMatch(await p.locator('#ask').innerText(),/Hop off/);
 if(args.includes('--short'))return;
 await hour(20);await lane();await shot('net');
 await coast(3996);await shot('fig');
 await use('Climb the net');await coast(3132);await shot('summit');await rotate();
 await go('w',1.76);await go('a',1.81);await shot('rooftop');
 await use('Nap at sunset');await coast(2281);await shot('nap');await rotate();
 await hour(12);await lane();await go('d',1.186);await shot('float');
 await use('Bat the cork float');await tick(112);await shot('play');
 await go('a',1.12);await go('w',4.26);await go('d',.78);await shot('basket');
 await use('Hide in the fish basket');await tick(882);await shot('hiding');
 await use('Hop out of the basket');await tick(892);
 await go('a',.52);await go('w',4.32);await shot('coil');
 await use('Nap in the rope coil');await coast(1900);await shot('rest');
 console.log('The Sardine Express, return jump, net, two naps, cork and fish basket passed.')
}

export async function onScreen(p,where,safe){
 const errors=await p.evaluate(safe=>{
  if(document.querySelector('#close')?.getBoundingClientRect().width>0)return [];
  const visible=[...document.querySelectorAll('#ask,#leap,#acts,#pad,#mew,#clock,#pauseBtn,nav [data-map]')]
   .map(el=>[el.id||'map',el.getBoundingClientRect(),el])
   .filter(([,r])=>r.width&&r.height);
  const issues=[];
  const edge=safe||{top:0,left:0,bottom:0,right:0};
  if(safe){
   const root=getComputedStyle(document.documentElement);
   for(const [name,n] of Object.entries(safe)){
    if(parseFloat(root.getPropertyValue('--safe-'+name[0]))!==n)issues.push('missing '+name+' inset')
   }
  }
  for(const [id,r,el] of visible){
   if(r.left<edge.left-.5||r.right>innerWidth-edge.right+.5||r.top<edge.top-.5||r.bottom>innerHeight-edge.bottom+.5)issues.push(id+' outside');
   const x=r.x+r.width/2,y=r.y+r.height/2;
   if((safe||id==='ask')&&!el.contains(document.elementFromPoint(x,y)))issues.push('covered '+id);
   if(id!=='ask')continue;
   for(const [key,b] of visible)if(key!==id&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top)issues.push('action over '+key)
  }
  return issues
 },safe);
 assert.deepEqual(errors,[],where+' touch targets')
}
