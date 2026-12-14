import assert from 'node:assert/strict';
export async function piazza({p,walk,tick,shot,ask}){
 const press=key=>p.keyboard.press(key);
 const click=id=>p.locator(id).dispatchEvent('click');
 const clock=async h=>{
  await press('t');await click('[data-hour="'+h+'"]');await tick()
 };
 const service=p.locator('.piazza').filter({hasText:'Caffè Sole'});
 const life=async()=>{
  await press('t');
  const duties=await p.locator('.duty').allInnerTexts();
  assert.equal(duties.length,5);
  return duties
 };
 await tick(800);await shot('square-birds');
 assert.match((await life())[0],/pastries/);
 assert.match(await service.innerText(),/Two terrace guests.*Celia inside/);
 await shot('life');await press('t');
 await press('q');await tick(430);await shot('flight');await tick(2450);
 await walk('w',2140);await tick();
 await walk('ArrowRight',420);await tick();await shot('terrace');
 await walk('ArrowLeft',420);await walk('d',1240);await tick();
 await ask('Enter Caffè Sole');await press('e');await tick();
 await walk('ArrowLeft',480);await tick();await shot('customer');
 await press('q');await tick(370);
 assert.match(await p.locator('#speech').textContent(),/teaspoon/);
 await shot('greeting');
 await clock(22.25);await tick();await shot('closing');
 assert.deepEqual(await life(),Array(5).fill('Off duty'));
 assert.match(await service.innerText(),/fireflies/);
 await press('t');await press('Escape');await click('#home');
 await tick();await tick();await shot('fireflies');
 await clock(8);await tick();
 const morning=await life();
 assert.match(morning[0],/breakfast/);
 assert.match(morning[3],/sheets/);
 await p.setViewportSize({width:390,height:844});
 assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
 await shot('life-phone');await press('t');
 console.log('Afternoon service, café reply, closing time, evening wildlife and morning duties passed.')
}
