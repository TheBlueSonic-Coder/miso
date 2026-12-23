import assert from 'node:assert/strict';
export async function routines({p,walk,tick,shot,ask}){
 const visible=id=>p.locator(id).isVisible();
 const tap=async id=>{
  const {x,y,width,height}=await p.locator(id).boundingBox();
  await p.touchscreen.tap(x+width/2,y+height/2)
 };
 const plans=async()=>{
  await p.keyboard.press('j');await tap('#plans');
  assert.equal(await p.locator('.where').count(),6);
  assert.equal(await p.locator('.entry strong').last().innerText(),'Faro');
  return p.locator('.where').allInnerTexts()
 };
 const jump=async h=>{
  await p.keyboard.press('t');
  await p.locator('[data-hour="'+h+'"]').dispatchEvent('click');await tick();
 };
 assert.match((await plans())[0],/ball game/);
 await shot('journal');await p.keyboard.press('j');
 await walk('w',865);await ask('Greet Luna');await p.keyboard.press('e');await tick(1200);
 await tick(147000);
 assert.ok(!await visible('#stay'));
 assert.match((await plans())[0],/Walking with you/);
 await p.evaluate(()=>window.step(191000));await p.keyboard.press('j');
 await jump(8);
 assert.ok(await visible('#buddy')&&!await visible('#stay'));
 await tick(2500);assert.ok(await visible('#stay'));
 await walk('ArrowLeft',580);await tick();await shot('stay');
 assert.ok(await p.evaluate(()=>window.dominant<.45),'Flower-covered camera');
 await walk('ArrowRight',580);await tap('#stay');await tick();
 assert.ok(!await visible('#stay'));
 await tick(151000);assert.ok(await visible('#stay'));
 await p.keyboard.press('q');await tick();
 assert.ok(!await visible('#stay'));
 await tick(151000);assert.ok(await visible('#stay'));
 await ask('Nuzzle Luna');await p.keyboard.press('e');await tick();
 assert.ok(!await visible('#stay'));
 await tick(149000);assert.ok(!await visible('#stay'));
 await tick(10000);assert.ok(await visible('#stay'));
 await tick(21500);
 assert.ok(!await visible('#buddy'));await shot('goodbye');
 assert.match(await p.locator('#toast').innerText(),/Luna is off/);
 await tick(16000);assert.match((await plans())[0],/Dreaming/);
 await p.keyboard.press('j');await jump(12);await tick(1000);
 await shot('siesta');
 await jump(20);assert.match((await plans())[0],/spray/);
 await p.keyboard.press('j');
 // Revisit the piazza in the afternoon. The invitation reflects the saved bond.
 await jump(12);await tick(96000);await tick(1600);
 await shot('reunion');await ask('Walk with Luna');await p.keyboard.press('e');await tick();
 await walk('w',1270);await tick();await walk('d',1240);await tick();
 await ask('Enter Caffè Sole');await p.keyboard.press('e');await tick();
 await tick(175000);assert.ok(await visible('#stay'));
 await tick(2200);assert.ok(!await visible('#buddy'));await shot('leaving');
 assert.match((await plans())[0],/Leaving/);await p.keyboard.press('j');
 await tick(8000);assert.match((await plans())[0],/Dreaming/);
 await p.setViewportSize({width:390,height:844});await shot('phone');
 assert.ok(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
 console.log('Daily plans, pause, clock skip, touch, meow, nuzzle, departure, reunion and café exit passed.');
}
