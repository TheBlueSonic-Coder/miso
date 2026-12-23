import assert from 'node:assert/strict';
export async function visit({p,tick,shot,walk,graphics,ask}){
 const press=async(key,dt=600)=>{await p.keyboard.press(key);await tick(dt)};
 const click=async id=>p.locator('#'+id).dispatchEvent('click');
 const use=async(name,dt=660)=>{await ask(name);await press('e',dt)};
 const wait=async(ms)=>{for(let j=0;j<ms;j+=200)await tick(Math.min(200,ms-j))};
 const loc=async()=>p.locator('#place span').innerText();
 if(process.argv.includes('--dusk')){
  await p.keyboard.press('t');await p.locator('[data-hour="20"]').dispatchEvent('click');await tick()
 }
 await p.keyboard.press('Escape');await click('eastPier');await wait(660);
 await shot('pier');
 await use('Call La Lucciola',1400);await shot('called');
 await use('Sail to Isola',1720);await wait(500);await shot('launch');
 assert.match(await loc(),/Lucciola/);assert.ok(!await p.locator('#ask').isVisible());
 await tick(2910);await shot('shoal');await tick(4560);await shot('porpoise');
 await tick(4090);await wait(810);await shot('nap');await tick(2940);await wait(810);await shot('arrival');
 assert.match(await loc(),/Faro/);
 if(process.argv.includes('--tower')){
  await walk('w',2250);await walk('d',1610);await wait(605);await shot('steps');
  await walk('w',2850);await wait(555);await shot('ladder');await use('Climb',1510);
  await shot('climbing');await wait(1810);await shot('balcony');
  await walk('ArrowLeft',1490);await wait(520);await shot('town-view');return
 }
 if(process.argv.includes('--cave')){
  await walk('w',1890);await walk('a',1530);await wait(500);await shot('arch');
  await walk('w',1340);await wait(550);await shot('pools');assert.equal(await loc(),'Echo Cave');return
 }
 await walk('w',1560);await wait(420);await shot('olive-path');
 await walk('s',1620);await tick(450);
 await use('Call La Lucciola',1300);await use('Sail to Porto',2130);await shot('homeward');
 await use('Skip crossing',1100);await shot('home');
 assert.match(await loc(),/East Pier/)
}
