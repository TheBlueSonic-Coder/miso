import assert from 'node:assert/strict';

import {writeFileSync} from 'node:fs';
import {sampleScene} from './scenery.mjs';

export async function cove({p,tick,shot:snap,shots,walk,graphics}){
 const stats={};
 const shot=async name=>{
  await snap(name);
  if(!args.includes('--measure')||!['approach','first-sand','tide','far','huts','shelter','promenade','quay'].includes(name))return;
  stats[name]=await sampleScene(p);
  if(shots)writeFileSync(shots+'/cove.json',JSON.stringify(stats,null,2));
  console.log(name,stats[name])
 };
 const args=process.argv,phone=args.includes('--touch');
 if(phone&&args.includes('--events')){
  p.on('console',m=>{if(m.text().startsWith('input '))console.log(m.text())});
  await p.evaluate(()=>{
   for(const k of ['pointerdown','pointerup','pointercancel','touchend','click'])addEventListener(k,e=>{
    console.log('input '+[e.type,e.target.id||e.target.closest('button')?.id||e.target.tagName,e.pointerId,e.clientX,e.clientY].join(' '))
   },true)
  })
 }
 const click=async selector=>{
  const button=p.locator(selector);
  if(phone){await button.scrollIntoViewIfNeeded();await button.tap({force:true})}
  else await button.dispatchEvent('click')
 };
 const home=async()=>{
  if(phone)await click('#pauseBtn');else await p.keyboard.press('Escape');
  await click('#beach');await tick(290)
 };
 if(!args.includes('--auto'))await graphics('Auto');
 if(args.includes('--eco'))await graphics('High');
 if(phone)await click('#clock');else await p.keyboard.press('t');
 await click('#hold');
 const hour=args.includes('--dusk')?20:args.includes('--night')?22.25:args.includes('--morning')?8:12;
 if(args.includes('--afternoon'))await p.keyboard.press('Escape');
 else await p.locator('[data-hour="'+hour+'"]').dispatchEvent('click');
 await tick();
 // On the phone use the real virtual stick at walking speed. Leave room
 // beneath the sprint boundary for fractional CSS pixels at 3× scale.
 const device=phone?await p.context().newCDPSession(p):null;
 const touch=(type,points=[])=>device.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 const go=async(key,metres)=>{
  if(!phone)return walk(key,Math.round(1000*metres/3.96+60));
  const [dx,dy]={a:[-37,0],d:[37,0],w:[0,-37],s:[0,37]}[key];
  const pad=await p.locator('#pad').boundingBox();
  assert.ok(pad&&pad.width>77);
  const x=pad.x+pad.width*.5,y=pad.y+pad.height*.5;
  await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+dx,y:y+dy}]);
  await tick(Math.round(1000*metres*43/(3.96*37)+60));
  await touch('touchEnd');await tick(15)
 };
 const interact=async label=>{
  const prompt=p.locator('#ask');
  assert.ok(await prompt.isVisible());assert.equal((await prompt.innerText()).replace(/^E\s*/,''),label);
  if(phone)await prompt.tap({force:true});else await p.keyboard.press('e');
  await tick(170);
  if(label!=='Greet Luna')assert.ok(!await prompt.isVisible(),label+' should start on the first input')
 };
 const advance=async(ms,frame=100)=>{
  while(ms>frame){await tick(frame);ms-=frame}
  if(ms>0)await tick(ms)
 };
 const along=async x=>{
  await home();await go('w',7.36);await tick(180);
  if(x>12.4){await go('a',x-12.4);await tick(240)}
 };
 // Start together from the ordinary new-game spot, via the same
 // interaction as a player. No saved state changes beyond this test tab.
 if(args.includes('--friends')){
  assert.ok(args.includes('--afternoon'),'Greet Luna before her sunset stop');
  await go('w',3.18);await tick(180);await interact('Greet Luna');
  const buddy=p.locator('#buddy');assert.ok(await buddy.isVisible());
  await along(15.93);await go('s',1.33);await tick(320);await shot('friends');
  await interact('Roll on the towel');await advance(6556,132);await shot('two-towels');
  assert.equal(await p.locator('#actName').innerText(),'Napping');
  await along(33.08);await go('s',1.42);await tick(270);
  await interact('Hide under the boat');await advance(3302,132);await shot('two-under');
  assert.equal(await p.locator('#actName').innerText(),'Napping');
  assert.ok(await buddy.isVisible());
  await go('w',3.31);await tick(265);
  await go('a',3.92);await tick(190);await go('s',18.22);await tick(280);
  await shot('east-end');await go('d',5.28);await tick(570);
  await shot('return');assert.ok(await buddy.isVisible());
  assert.doesNotMatch(await p.locator('#place').innerText(),/Cala dei Limoni/);
  return
 }
 if(args.includes('--towels')){
  // Arrive at the two towels while Sunny and Olive are using them.
  const {sunsetStory}=await import('./homecoming.mjs');
  await sunsetStory(p,tick,{hour:14.5});
  for(const [name,x] of [['sunny',15.96],['olive',26.58]]){
   await along(x);await go('s',.53);await tick(235);await shot(name+'-guest');
   await interact('Roll on the towel');await advance(1794,126);await shot(name+'-stretch');
   await advance(3970,130);await shot(name+'-nap');
   assert.equal(await p.locator('#actName').innerText(),'Napping');
   await go('w',1.4);await tick(245)
  }
  return
 }
 if(args.includes('--surf')){
  // Observe native Web Audio calls in this disposable page. Keep Chrome
  // muted and let the actual sound nodes run, including their fade-outs.
  await p.evaluate(()=>{
   const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
   const loops=new Set();
   const log=window.surfLog={live:0,starts:0,shots:0};
   proto.start=function(...args){
    const result=start.apply(this,args);
    if(this.loop){loops.add(this);log.starts++;log.live=loops.size}
    else log.shots++;
    return result
   };
   proto.stop=function(...args){
    const result=stop.apply(this,args);
    if(loops.delete(this))log.live=loops.size;
    return result
   }
  });
  const state=()=>p.evaluate(()=>window.surfLog);
  const live=async(n,where)=>assert.equal((await state()).live,n,'Surf sources '+where);
  await home();await live(0,'on the steps');
  await go('w',9.13);await tick(229);
  await live(1,'at sea level');
  assert.ok((await state()).shots>0,'Sand footsteps');
  if(phone)await click('#status');else await p.keyboard.press('k');
  await live(0,'in the cat editor');
  assert.equal(await p.locator('#wordmark b').textContent(),'A LIGHT ACROSS THE BAY · C11');
  await p.keyboard.press('Escape');await tick(141);await live(1,'after editing');
  await p.keyboard.press('Escape');await live(0,'in the menu');
  await click('#sound');await p.keyboard.press('Escape');await tick();
  await live(0,'when muted');
  await p.keyboard.press('Escape');await click('#sound');await p.keyboard.press('Escape');
  await tick(160);await live(1,'on resuming sound');
  await p.keyboard.press('Escape');await click('#home');await tick(211);
  await live(0,'back in the piazza');
  assert.equal((await state()).starts,3);
  console.log('Sand sounds, editor, menu, mute and leaving the coast passed.',await state());
  return
 }
 if(args.includes('--controls')){
  const book=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
  const before=await book();
  await home();await go('w',9.72);await tick(225);
  const ask=p.locator('#ask');
  assert.match(await ask.innerText(),/Uncover a shell/);
  if(phone){
   assert.equal(await p.locator('#stick').evaluate(el=>el.style.transform),'');
   const bounds=async(name,width,height)=>{
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>innerWidth===w,width,{polling:100,timeout:3500});
    await tick(123);
    const covers=await p.evaluate(()=>['ask','leap','acts','mew','pad','pauseBtn','clock'].filter(id=>{
     const el=document.getElementById(id),b=el.getBoundingClientRect();
     return b.width<32||b.height<32||b.left<0||b.top<0||b.right>innerWidth||b.bottom>innerHeight||
      !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }));
    assert.deepEqual(covers,[],name+' controls reachable');
    await shot(name)
   };
   await ask.evaluate(el=>{
    window.taps=0;
    el.addEventListener('click',()=>window.taps++)
   });
   const b=await ask.boundingBox(),pt={x:b.x+b.width/2,y:b.y+b.height/2};
   // Both native interruption and sliding off the button should leave
   // the shell where it was. The next ordinary tap should still work.
   await touch('touchStart',[pt]);await touch('touchCancel');await tick();
   assert.ok(await ask.isVisible());
   await touch('touchStart',[pt]);await touch('touchMove',[{x:pt.x,y:pt.y-95}]);await touch('touchEnd');await tick();
   assert.ok(await ask.isVisible());
   assert.equal(await p.evaluate(()=>window.taps),0,'Cancelling leaves the prompt untouched');
   await bounds('compact',375,667);await bounds('sideways',745,430);
   await touch('touchStart',[{x:411,y:185}]);await touch('touchMove',[{x:336,y:169}]);await touch('touchEnd');
   await tick(256);await interact('Uncover a shell');
   assert.equal(await p.evaluate(()=>window.taps),1,'A touch takes the action just once')
  }else{
   await p.mouse.move(461,313);await p.mouse.down();await p.mouse.move(543,368);await p.mouse.up();
   await p.mouse.wheel(0,195);await tick(344);
   await ask.click({force:true});await tick(172);assert.ok(!await ask.isVisible())
  }
  await advance(1192);await shot('found-with-pointer');
  assert.match(await p.locator('#toast').innerText(),/1 \/ 5 shells/);
  if(phone){
   await p.setViewportSize({width:430,height:745});await tick(240);await click('#clock');
   assert.match(await p.locator('#coastLife').innerText(),/1 of 5/);
   await click('#beachGate');await tick(330);
   assert.match(await p.locator('#place').innerText(),/Windmill Park/)
  }
  assert.deepEqual(await book(),before,'Shells never change the held story');
  await p.reload();await tick(195);await click('#clock');
  assert.match(await p.locator('#coastLife').innerText(),/0 of 5/);
  assert.deepEqual(await book(),before,'Story survives a reload');
  return
 }
 if(args.includes('--finds')){
  const dig=async n=>{
   await tick(190);await shot('bed-'+n);
   await interact('Uncover a shell');
   const result=n<5?n+' / 5 shells':'string of shells',toast=p.locator('#toast');
   for(let i=0;i<20;i++){
    await tick(129);
    if(await toast.isVisible()&&(await toast.innerText()).includes(result))break
   }
   assert.ok((await toast.innerText()).includes(result),'Expected '+result+', saw '+await toast.innerText());
   await advance(1173,132)
  };
  await home();await go('w',9.72);await dig(1);
  for(const [i,x] of [21.56,32.12].entries()){
   await along(x);await go('w',.92);await dig(i+2)
  }
  await along(37.13);await go('s',7.39);await dig(4);
  await go('s',9.01);await tick(230);await go('a',1.7);await dig(5);
  await shot('complete');
  await along(33.08);await walk('ArrowLeft',1488);await tick(290);await shot('garland');
  await p.keyboard.press('t');await p.evaluate(()=>window.step(80,false));
  assert.match(await p.locator('#coastLife').innerText(),/5 of 5/);
  await shot('today');
  await p.locator('[data-hour="8"]').dispatchEvent('click');await tick();
  await p.keyboard.press('t');assert.match(await p.locator('#coastLife').innerText(),/0 of 5/);
  await click('#beachGate');await tick(300);await shot('tomorrow');
  return
 }
 if(args.includes('--walk')){
  if(args.includes('--trace-walk')){
   // Read back the drawn map arrow in the test browser so the public
   // map projection can be checked without exposing any game state.
   await p.evaluate(()=>{
    const proto=CanvasRenderingContext2D.prototype,original=proto.translate;
    proto.translate=function(x,y){
     if(this.canvas.id==='mapview')window.lastArrow=[(x-291)/6.45,(y-163)/5.35].map(n=>+n.toFixed(3));
     return original.call(this,x,y)
    }
   })
  }
  const step=async(k,n)=>{
   await go(k,n);await tick(230);
   if(args.includes('--trace-walk')){
    await p.keyboard.press('m');
    console.log(k,n,await p.evaluate(()=>window.lastArrow));
    await p.keyboard.press('m')
   }
  };
  // Entire loop with no pause-menu relocations or changes of scene.
  await step('s',21.14);await step('d',12.36);await shot('from-park');
  await step('s',6.91);await shot('signpost');
  await step('s',7.90);await shot('crossing');
  assert.match(await p.locator('#place').innerText(),/Cala dei Limoni/);
  await step('d',24.55);await shot('rockpools');
  await step('w',18.48);await shot('jetty');
  await step('a',6.34);await shot('east-gate');
  assert.doesNotMatch(await p.locator('#place').innerText(),/Cala dei Limoni/);
  await step('a',18.23);await step('w',11.23);await step('a',11.41);await step('w',6.06);
  await shot('square');
  assert.match(await p.locator('#place').innerText(),/Piazza del Sole/);
  return
 }
 if(args.includes('--postcards')){
  // Real controls and the public file picker. The example save only
  // provides a time of day and a familiar, complete HUD for the album.
  const {sunsetStory}=await import('./homecoming.mjs');
  await sunsetStory(p,tick,{hour:args.includes('--afternoon')?15.8:hour,feathers:[0,1,2,3,4,5]});
  const sit=async()=>{
   if(phone)await click('#acts');else await p.keyboard.press('b');
   const btn=p.getByRole('button',{name:'Sit',exact:true});
   if(phone){
    assert.ok(await p.locator('#panel.actions').isVisible(),'Opened the actions menu');
    assert.ok(await btn.isVisible(),'Sit should be reachable on the first tap');
    await btn.tap()
   }else await btn.dispatchEvent('click');
   await advance(1260,126);await p.keyboard.press('v');await advance(1050,132);
   assert.equal(await p.locator('#actName').innerText(),'Sitting')
  };
  await along(23.52);await sit();await shot('sunset');
  // A short orbit between the huts and the bucket used to leave only
  // the ears above the toolbar. Check for the eyes in the centre of
  // this known, daylight or sunset view of an orange cat on pale sand.
  if(hour!==22.25){
   const eyes=await p.evaluate(()=>{
    const c=document.createElement('canvas');c.width=160;c.height=100;
    const ctx=c.getContext('2d');
    window.step(0);ctx.drawImage(document.querySelector('#world'),0,0,160,100);
    const px=ctx.getImageData(34,29,92,41).data;
    let n=0;
    for(let i=0;i<px.length;i+=4)if(px[i]<53&&px[i+1]<53&&px[i+2]<55)n++;
    return n
   });
   assert.ok(eyes>32,'Keep the face above the controls. Dark pixels in frame '+eyes)
  }
  await walk('ArrowLeft',198);await tick(450);await shot('bay');
  await walk('ArrowRight',283);await tick(340);await shot('tramonto');
  await along(16.1);await go('w',1.32);await tick(250);await go('a',.85);await sit();await shot('lemon');
  await walk('ArrowRight',241);await tick(450);await shot('windmill');
  await along(26.22);await go('w',.876);await tick(230);await sit();await shot('striato');
  await walk('ArrowRight',192);await tick(320);await shot('changing-rooms');
  await along(33.37);await go('w',.541);await tick(160);await go('a',2.135);await sit();await shot('cove');
  await walk('ArrowRight',196);await tick(330);await shot('hideaway');
  await along(37.04);await go('s',6.42);await tick(260);await sit();await shot('boardwalk');
  await walk('ArrowLeft',211);await tick(350);await shot('pools-card');
  return
 }
 if(args.includes('--visits')){
  await p.keyboard.press('t');
  const coast=await p.locator('#coastLife').innerText();
  assert.match(coast,/Cala dei Limoni.*0 of 5 shells/);
  assert.match(coast,hour===8?/mending his nets/:hour===20?/crabs scuttle home/:hour===22.25?/Windmill Park/:/sandcastle/);
  await p.keyboard.press('t');
  await home();await go('w',4.29);await tick(189);await shot('sunny');
  await go('w',3.84);await advance(3764,132);await shot('watching');
  await along(26.35);await walk('ArrowRight',236);await tick(290);await shot('at-work');
  await along(31.21);await walk('ArrowLeft',1368);await tick(260);await shot('book');
  await along(36.98);await go('s',6.131);await tick(190);
  await walk('ArrowRight',1044);await tick(255);await shot('nets');
  await walk('ArrowLeft',1044);await go('s',7.375);await tick(167);
  await walk('ArrowRight',815);await tick(200);await shot('scoops');
  await p.keyboard.press('q');await advance(339);await shot('wave');
  return
 }
 if(args.includes('--play')){
  await home();await go('w',14.6);await tick(220);await shot('edge');
  await interact('Test the water');
  await advance(616);await shot('reach');
  for(let k=0;k<49;k++){
   await tick(100);
   if(await p.locator('#speech').isVisible()&&(await p.locator('#speech').innerText()).includes('dry paw'))break
  }
  await shot('shake');assert.match(await p.locator('#speech').innerText(),/dry paw/);
  await advance(1818,132);await shot('recovered');
  await home();await go('w',9.456);await tick(220);await shot('buried');
  await interact('Uncover a shell');await advance(1247);await shot('found');
  assert.match(await p.locator('#toast').innerText(),/1 \/ 5 shells/);
  await advance(938);await interact('Bat the shell');await advance(520);
  await shot('toss');await go('s',1.2);
  await along(24.13);await go('w',.46);await tick(170);
  await shot('bucket');await interact('Tip the bucket');await advance(783);await shot('spill');
  assert.match(await p.locator('#speech').innerText(),/fell over/);
  await advance(680);await go('a',1.72);await tick(210);await shot('castle');
  await interact('Flatten the castle');await advance(1022);await shot('toppled');
  assert.match(await p.locator('#speech').innerText(),/Much flatter/);
  await along(15.96);await go('s',1.02);await tick(220);await shot('towel');
  await interact('Roll on the towel');await advance(2178,132);await shot('roll');
  await advance(3191,132);await shot('rest');assert.equal(await p.locator('#actName').innerText(),'Napping');await go('w',1.34);await tick(210);
  await along(33.09);await go('s',1.41);await tick(220);await shot('boat');
  await interact('Hide under the boat');await advance(1741);await shot('hide');
  if(phone)await click('#leap');else await p.keyboard.press('Space');
  await tick(95);assert.match(await p.locator('#speech').innerText(),/Mind my ears/);
  await go('w',2.44);await tick(210);await shot('out');
  await along(37.11);await tick(180);await shot('fish');
  await interact('Dip a paw');await advance(967);await shot('dip');await advance(1733,132);
  assert.match(await p.locator('#speech').innerText(),/tickle/);
  await along(20.31);await tick(220);await shot('bird');await interact('Pounce on a gull');await advance(284);await shot('pounce');
  await tick(460);await go('a',1.31);await tick(190);await shot('back-in-control');
  return
 }
 await home();await shot('approach');
 await p.keyboard.press('m');await p.evaluate(()=>window.step(90,false));await shot('map');
 await p.keyboard.press('Escape');await tick();
 await go('w',5.9);await tick(210);await shot('first-sand');
 assert.match(await p.locator('#place').innerText(),/Cala dei Limoni/);
 await go('w',6.9);await tick(300);await shot('foam');
 await p.keyboard.press('v');await tick(920);await shot('tide');
 const centre=async()=>{
  await home();await go('w',7.36);await tick(180);
  await go('a',9.08);await tick(320)
 };
 await centre();await shot('beach');
 await walk('ArrowRight',743);await tick(330);await shot('longshore');
 await walk('ArrowLeft',1488);await tick(250);await shot('far');
 await walk('ArrowLeft',744);await tick(260);await shot('huts');
 if(args.includes('--tour')){
  await centre();await go('a',11.73);await tick(230);await shot('open-sea');
  await walk('ArrowLeft',1488);await tick(270);await shot('shelter');
  await go('d',3.39);await tick(190);
  await go('s',.75);await tick(240);await walk('ArrowRight',1100);await tick(160);await shot('pools');
  await home();await go('w',7.36);await tick(180);
  await go('a',24.63);await tick(180);await go('s',5.9);await tick(200);
  await walk('ArrowRight',1488);await tick(310);await shot('promenade');
  await go('w',12.56);await tick(190);await shot('quay')
 }
}
