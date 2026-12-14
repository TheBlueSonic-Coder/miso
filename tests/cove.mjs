import assert from 'node:assert/strict';

export async function cove({p,tick,shot,walk,graphics,ask}){
 const args=process.argv,phone=args.includes('--touch');
 const click=async selector=>{
  const button=p.locator(selector);
  if(phone){await button.scrollIntoViewIfNeeded();await button.tap({force:true})}
  else await button.dispatchEvent('click')
 };
 const home=async()=>{
  await p.keyboard.press('Escape');
  await click('#beach');await tick(290)
 };
 if(!args.includes('--auto'))await graphics('Auto');
 if(args.includes('--eco'))await graphics('High');
 await p.keyboard.press('t');await p.locator('#hold').dispatchEvent('click');
 const hour=args.includes('--dusk')?20:args.includes('--night')?22.25:12;
 await p.locator('[data-hour="'+hour+'"]').dispatchEvent('click');await tick();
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
  await tick(170)
 };
 const advance=async(ms,frame=100)=>{
  while(ms>frame){await tick(frame);ms-=frame}
  if(ms>0)await tick(ms)
 };
 const along=async x=>{
  await home();await go('w',7.36);await tick(180);
  if(x>12.4){await go('a',x-12.4);await tick(240)}
 };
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
  await advance(680);await go('a',1.72);await tick(210);await shot('castle');
  await interact('Flatten the castle');await advance(1022);await shot('toppled');
  await along(15.96);await go('s',1.02);await tick(220);await shot('towel');
  await interact('Roll on the towel');await advance(2178,132);await shot('roll');
  await advance(3191,132);await shot('rest');await go('w',1.34);await tick(210);
  await along(33.09);await go('s',1.41);await tick(220);await shot('boat');
  await interact('Hide under the boat');await advance(1741);await shot('hide');
  await go('w',2.44);await tick(210);await shot('out');
  await along(37.11);await tick(180);await shot('fish');
  await interact('Dip a paw');await advance(967);await shot('dip');await advance(1733,132);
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
