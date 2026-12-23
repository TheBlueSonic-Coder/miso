import assert from 'node:assert/strict';
export async function visit({p,tick,shot,walk,graphics,ask}){
 const press=async(key,dt=600)=>{await p.keyboard.press(key);await tick(dt)};
 const click=async id=>p.locator('#'+id).dispatchEvent('click');
 const use=async(name,dt=660)=>{await ask(name);await press('e',dt)};
 const wait=async(ms)=>{for(let j=0;j<ms;j+=200)await tick(Math.min(200,ms-j))};
 const loc=async()=>p.locator('#place span').innerText();
 if(process.argv.includes('--album')){
  await p.keyboard.press('j');await shot('journal');await click('memories');await shot('adventures');
  await click('treasures');await shot('treasures');await click('chart');await shot('chart');
  await click('town');await shot('town');await click('resume');await wait(380);
  await walk('d',690);await wait(390);await shot('blossom');
  await press('g',870);await wait(620);await press('v');await wait(430);await shot('carried');
  await press('g',770);await wait(380);await shot('put-away');
  await p.keyboard.press('j');await click('memories');await click('treasures');await shot('shelf');
  await click('take-daisy');await wait(810);await shot('fetch');
  return
 }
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
 if(process.argv.includes('--sniff')){
  await p.keyboard.press('m');await shot('island-map');await click('resume');
  await press('h',1170);await wait(495);await shot('trail');
  assert.match(await p.locator('#toast').textContent(),/Blue thread/);
 }
 if(process.argv.includes('--friend')){
  await walk('w',1670);await wait(500);await shot('faro');
  await use('Sit quietly with Faro',1200);await wait(3600);await shot('trust');await use('Greet Faro',770);
  assert.match(await p.locator('#buddyTitle').innerText(),/Faro/);
  await walk('s',1390);await wait(740);await use('Call La Lucciola',1300);await use('Sail to Porto',2130);await wait(820);await shot('two-cats');
  await use('Skip crossing',1100);await shot('together');assert.match(await loc(),/East Pier/);
  assert.match(await p.locator('#buddyTitle').innerText(),/Faro/);return
 }
 if(process.argv.includes('--tower')){
  await walk('w',2250);await walk('d',1610);await wait(605);await shot('steps');
  await walk('w',2850);await wait(555);await shot('ladder');await use('Climb',1510);
  await shot('climbing');await wait(1810);await shot('balcony');
  await walk('ArrowLeft',1490);await wait(520);await shot('town-view');
  await press('r',500);await walk('a',640);await walk('w',646);await wait(550);await shot('bell');
  await use('bell',560);await shot('ring');await wait(1460);
  await walk('w',632);await walk('d',604);await wait(500);await shot('pillow');
  await use('Curl up',1250);await wait(920);await shot('above');
  return
 }
 if(process.argv.includes('--cave')){
  await walk('w',1890);if(process.argv.includes('--sniff')){await wait(320);await shot('prints')}
  await walk('a',1530);await wait(500);await shot('arch');
  await walk('w',1340);await wait(550);await shot('pools');assert.equal(await loc(),'Echo Cave');
  if(process.argv.includes('--sniff')){
   await press('q',680);await wait(554);await shot('echo');await wait(430)
  }
  await use('Pick up blue mouse',840);await press('v',580);await wait(740);await shot('mouse');
  await press('q',480);await shot('mrrph');
  await press('r');await press('g',860);await wait(660);await shot('dropped');
  await press('g',860);await shot('caught');return
 }
 await walk('w',1560);await wait(420);await shot('olive-path');
 await walk('s',1620);await tick(450);
 await use('Call La Lucciola',1300);await use('Sail to Porto',2130);await shot('homeward');
 await use('Skip crossing',1100);await shot('home');
 assert.match(await loc(),/East Pier/)
}
