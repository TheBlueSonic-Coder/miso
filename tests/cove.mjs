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
