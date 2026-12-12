import assert from 'node:assert/strict';

export async function explore({p,walk,tick,shot,ask}){
 const key=k=>p.keyboard.press(k);
 const square=async()=>{
  await key('Escape');
  await p.locator('#home').dispatchEvent('click');
  await tick()
 };
 await walk('a',208);await tick();
 await shot('delivery');await ask('Hide in the box');
 await key('e');await tick(820);await tick();await tick();await tick();
 await shot('peek');await ask('Hop out');
 assert.equal(await p.locator('#actName').innerText(),'Hiding');
 await key('Space');await tick(810);await tick();
 await shot('out');assert.notEqual(await p.locator('#actName').innerText(),'Hiding');
 await square();await walk('d',825);await tick();
 await shot('flowers');await ask('Sniff the flowers');
 await key('e');await tick(363);await tick();await shot('sniff');
 assert.equal(await p.locator('#actName').innerText(),'Sniffing');
 await square();
 console.log('Cardboard box, jump exit and sniffing passed.')
}
export async function follow({p,walk,tick,shot}){
 await p.keyboard.down('w');
 await tick(1960);await shot('follow');
 await p.mouse.move(739,325);await p.mouse.down();
 await p.mouse.move(480,325);await p.mouse.up();await tick(1);
 await shot('side');
 await p.keyboard.up('w');await tick(1110);await shot('settle');
 assert.ok(await p.locator('#buddy').isVisible());
 await p.keyboard.press('Escape');await p.locator('#home').dispatchEvent('click');
 await tick();
 await walk('w',2140);await tick();await walk('d',1240);await tick();
 await p.keyboard.press('e');await tick();await tick();
 assert.equal(await p.locator('#place span').innerText(),'Caffè Sole');
 await walk('w',950);
 await p.mouse.move(243,301);await p.mouse.down();await p.mouse.move(509,336);await p.mouse.up();
 await tick(1);await shot('cafe-follow');
 await tick(1480);await shot('cafe-stop');
 assert.ok(await p.locator('#buddy').isVisible());
 await p.keyboard.press('r');await tick();
 await walk('d',804);await tick();await shot('pastries');
 assert.match(await p.locator('#ask').innerText(),/pastries/);
 await p.keyboard.press('e');await tick(450);
 assert.equal(await p.locator('#actName').innerText(),'Sniffing');
 await walk('s',1550);await tick();await shot('parcel');
 assert.match(await p.locator('#ask').innerText(),/Hide in the box/);
 await p.keyboard.press('e');await tick(900);await tick();await shot('parcel-peek');
 assert.equal(await p.locator('#actName').innerText(),'Hiding');
 await walk('w',90);await tick(810);
 assert.notEqual(await p.locator('#actName').innerText(),'Hiding');
}
