import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {sunsetStory} from './homecoming.mjs';

// Follow the same paths in the shipping files. The optional counter observes
// WebGL through the browser, including calls from the post-processing passes.
export async function measureScenery(p){
 await p.addInitScript(()=>{
  const timer=performance.now.bind(performance),proto=WebGL2RenderingContext.prototype;
  let calls=0,triangles=0;
  for(const name of ['drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']){
   const draw=proto[name],index=name.includes('Elements')?1:2,instanced=name.endsWith('Instanced');
   proto[name]=function(...args){
    if(this.canvas.id==='world'){
     calls++;
     if(args[0]===this.TRIANGLES)triangles+=args[index]*(instanced?args.at(-1):1)/3
    }
    return draw.apply(this,args)
   }
  }
  window.measure=()=>{
   const gl=document.querySelector('#world').getContext('webgl2'),data=new Uint8Array(4);
   calls=triangles=0;
   const start=timer();
   window.step(33.33,false);
   gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
   return {ms:timer()-start,calls,triangles:Math.round(triangles),error:gl.getError()}
  }
 })
}

export async function sampleScene(p){
  const rows=await p.evaluate(()=>Array.from({length:28},()=>window.measure()));
  assert.ok(rows.every(row=>!row.error&&row.triangles>0&&row.calls));
  const median=k=>rows.slice(3).map(r=>r[k]).sort((a,b)=>a-b)[12];
  return {ms:+median('ms').toFixed(1),draws:median('calls'),triangles:median('triangles')}
}

export async function scenery({p,tick,shot,shots,walk,graphics}){
 const args=process.argv,phone=args.includes('--touch');
 const stats={},quality=args.includes('--eco')?'Eco':'High';
 await graphics('Auto');
 if(quality==='Eco')await graphics('High');
 await p.keyboard.press('t');await p.locator('#hold').dispatchEvent('click');
 await p.locator('[data-hour="'+(args.includes('--dusk')?'20':'12')+'"]').dispatchEvent('click');
 const home=async()=>{
  await p.keyboard.press('Escape');
  await p.locator('#home').dispatchEvent('click');await tick()
 };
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
 // Keep all eight measurement stations on the same timeline as C8.
 const interact=async label=>{
  const prompt=p.locator('#ask');
  assert.ok(await prompt.isVisible());assert.equal((await prompt.innerText()).replace(/^E\s*/,''),label);
  if(phone)await prompt.tap({force:true});else await p.keyboard.press('e');
  await tick(170)
 };
 const sit=async()=>{
  if(phone)await p.locator('#acts').tap({force:true});else await p.keyboard.press('b');
  const control=p.getByRole('button',{name:'Sit',exact:true});
  if(phone)await control.tap({force:true});else await control.dispatchEvent('click');
  for(let j=0;j<10;j++)await tick(133)
 };
 const photo=async(name,place,turn,tilt,zoom=0)=>{
  if(turn)await walk(turn>0?'ArrowLeft':'ArrowRight',Math.round(1000*Math.abs(turn)/2.11));
  if(tilt)await walk(tilt>0?'ArrowDown':'ArrowUp',Math.round(1000*Math.abs(tilt)));
  if(zoom&&!phone)await p.mouse.wheel(0,zoom);
  for(let i=0;i<5;i++)await tick(133);
  await shot(name);
  assert.match(await p.locator('#place').innerText(),place);
  if(!args.includes('--measure'))return;
  stats[name]=await sampleScene(p);
  console.log(name,stats[name])
 };
 if(args.includes('--postcards')){
  // Look back across the park in morning light without the foreground
  // fish. The collected fish belong to this test's disposable save only.
  await sunsetStory(p,tick,{hour:8.45,quality});await home();
  await go('s',20.83);await go('d',.48);
  await walk('ArrowLeft',708);await walk('ArrowUp',219);
  if(!phone)await p.mouse.wheel(0,468);
  await sit();await photo('lemon-tree',/Windmill Park/,0,0);
  await go('w',1.76);await sit();
  await photo('foliage',/Windmill Park/,-.135,0,54);
  await home();await go('s',6.13);await go('a',17.75);
  await walk('ArrowLeft',1380);await sit();
  await photo('limestone',/Sunset Terrace/,0,.052,60);
  await home();
  // Luna washes in the middle of the morning approach to the fountain.
  await p.keyboard.press('t');await p.locator('[data-hour="12"]').dispatchEvent('click');
  await go('w',21.78);await go('a',14.12);
  await photo('cedar',/Porto Miao/,1.46,.24,194);
  await home();
  await p.keyboard.press('t');await p.locator('[data-hour="20"]').dispatchEvent('click');
  await go('w',21.75);await go('a',14.15);await go('s',1.58);await go('a',7.85);await go('w',5.18);
  await walk('ArrowRight',107);await sit();
  await photo('sunset',/Porto Miao/,0,.25,170);
  await go('w',5.59);await photo('moorings',/Porto Miao/,-1.47,.438);
  return
 }
 await home();
 await go('s',21.5);await go('d',.92);
 await photo('park',/Windmill Park/,1.46,-.217,163);
 await go('w',2.12);
 await photo('lemons',/Windmill Park/,0,0,-220);
 await home();
 await go('s',5.83);await go('a',16.44);
 await photo('steps',/Sunset Terrace/,Math.PI,.01);
 await go('w',8.22);
 await photo('terrace',/Sunset Terrace/,-.48,.26);
 await home();
 await go('w',21.9);await go('a',14.65);
 await photo('harbour',/Porto Miao/,1.51,.382,150);
 if(!args.includes('--measure')&&/C(?:8\.1|9) ·/.test(await p.title())){
  await interact('Take a catnap');
  assert.equal(await p.locator('#actName').innerText(),'Napping');
  await tick(710);await shot('quay-nap')
 }
 await home();
 // Come back after Nico finishes carrying the fish trays along the pier.
 await p.keyboard.press('t');await p.locator('[data-hour="20"]').dispatchEvent('click');
 await go('w',21.75);await go('a',14.15);await go('s',1.58);await go('a',7.85);await go('w',4.43);
 await photo('jetty',/Porto Miao/,.39,.59);
 await walk('ArrowRight',185);await go('w',9.47);
 await photo('pier',/Porto Miao/,Math.PI,-.17);
 assert.match(await p.locator('#ask').innerText(),/Watch the fish/);
 if(!args.includes('--measure')){
  await interact('Watch the fish');
  assert.match(await p.locator('#speech').innerText(),/So many sardines/);
  await shot('sardines')
 }
 await home();
 if(!args.includes('--dusk')){
  await p.keyboard.press('t');await p.locator('[data-hour="12"]').dispatchEvent('click')
 }
 await go('w',20.97);await go('d',24.16);await go('s',15.27);
 await photo('grove',/Lemon Grove/,-.03,-.191,132);
 if(shots&&args.includes('--measure'))writeFileSync(shots+'/scenery.json',JSON.stringify({quality,stats},null,2))
}
