// One fresh cat, one complete Memories page, no state injection. This walk
// reads the saved story for assertions and only drives normal game controls.
import assert from 'node:assert/strict';

export async function journey({p,shots,save,marks,mouth,hit,press,walk,tick,shot,click,clickOn,use,square,wait}){
 const assertMark=async id=>assert.ok((await marks()).includes(id),'Missing postmark '+id);
 const go=async(...steps)=>{for(const [k,t] of steps)await walk(k,t);await tick(423)};
 const visit=async id=>{await hit('Escape');await click(id);await tick(710)};
 const hold=async yes=>{
  await hit('t');
  if(await p.locator('#hold').innerText()===(yes?'Hold clock':'Resume clock'))await click('hold');
  await click('resume');await tick(177)
 };
 const time=async(hour,minutes=0)=>{
  await hold(!minutes);
  await hit('t');await clickOn(p.locator('[data-hour="'+hour+'"]'));await tick(177+minutes*500);
  if(minutes){await hold(true);await tick(42000)}
  console.log('Clock',await p.locator('#clockText').innerText())
 };
 const get=async id=>{
  await press('g',835);assert.equal(await mouth(),id);
  console.log('Found',id,'·',(await save()).memories.found.length,'treasures')
 };
 const drop=async()=>{
  await hit('b');
  const extra=p.locator('[data-pose="drop"]');
  if(await extra.count())await clickOn(extra);
  else await clickOn(p.locator('[data-pose="carry"]'));
  await tick(950);assert.equal(await mouth(),'')
 };
 const bye=async()=>{
  await square();await press('x',1090);assert.ok(!await p.locator('#buddy').isVisible())
 };
 // The arrow keys turn the camera 2.11 radians per second. Distances
 // include the normal walking acceleration and release at each waypoint.
 const follow=async (yaw,xy)=>{
  for(const [x,z] of xy){
   const a=Math.atan2(-x,-z),turn=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));
   if(Math.abs(turn)>.001)await walk(turn>0?'ArrowLeft':'ArrowRight',Math.round(Math.abs(turn)*1000/2.11));
   await walk('w',Math.round(Math.hypot(x,z)*1000/3.96+60));await tick(360);yaw=a
  }
 };
 const invite=async name=>{await use('Greet '+name,900);assert.match(await p.locator('#buddyTitle').innerText(),new RegExp(name))};
 const sail=async(back=false,skip=true)=>{
  if(!back)await visit('eastPier');
  await use('Call La Lucciola',1310);await use(back?'Sail to Porto':'Sail to Isola',1300);
  if(skip)await use('Skip crossing',926);else await tick(16880);
  await tick(677);
  assert.match(await p.locator('#place span').innerText(),back?/East Pier/:/Faro/);
  console.log('Crossing',(await save()).crossings,'·',await p.locator('#place span').innerText())
 };
 const summary=async()=>{
  const a=await save(),m=a.memories;
  console.log(a.day,a.hour,a.friends,'·',m?.found,'·',m?.marks)
 };
 try{
  assert.equal((await save()).friends.length,0);
  await hold(true);
  await go(['w',865]);await invite('Luna');
  await square();await go(['s',565],['a',772]);await get('mint');
  await square();await wait(785);await press('g',739);await wait(932);await assertMark('luna');await bye();
  await go(['d',690]);await get('daisy');await press('g',805);assert.deepEqual((await save()).memories.shelf,['daisy']);
  await square();await follow(0,[[-.4,-3.2],[-3.2,-5.6],[-.61,0]]);await get('peg');await drop();
  await visit('port');await follow(Math.PI*.578,[[-7.36,4.01],[0,10.4],[-1.12,1.89]]);await get('fish');await drop();
  await visit('eastPier');await follow(-.294,[[.82,2.07],[1.12,.71]]);await get('boat');await drop();
  await visit('beach');await follow(Math.PI,[[.4,6.16],[16.35,2.54]]);await get('shell');await drop();
  await square();await go(['s',1385]);await go(['a',4604]);await go(['w',1110]);await go(['a',338]);await go(['w',319]);
  await wait(1310);await go(['a',507]);await get('wine');
  await go(['w',873]);await use('Return the runaway wool',983);await assertMark('wool');await summary();

  await time(8);await sail(false,false);await assertMark('sail');
  await press('h');await go(['w',1890]);await go(['a',1530]);await go(['w',1340]);
  await press('q',1505);await assertMark('cave');await get('mouse');
  await go(['s',1340]);await go(['d',1530]);await go(['s',1890]);await sail(true);
  await go(['w',684]);await use('Give blue mouse to Olive');await tick(5280);await assertMark('mouse');await assertMark('olive');
  await visit('eastPier');await go(['d',450]);await invite('Olive');await bye();
  await time(20);await visit('eastPier');await go(['d',231]);await go(['w',357]);await invite('Pip');
  await sail(false,false);await assertMark('pip');
  await go(['w',1890],['a',1530]);await go(['w',822]);await go(['a',312]);await get('pearl');
  await square();await hit('g');await click('agree');await tick(920);
  assert.equal((await save()).memories.shell,'Pip');await assertMark('pearl');await bye();
  await summary();await p.reload();await tick(940);await assertMark('mouse');

  await time(12,284);await square();await go(['w',1510]);await go(['d',827]);await invite('Sunny');
  await sail();await go(['w',1840]);await go(['d',218]);await go(['w',1350]);await wait(703);
  await go(['a',314]);await wait(460);await go(['w',1360]);await wait(470);await go(['w',1905]);
  await wait(4130);await assertMark('sunny');await bye();

  await sail();await go(['w',1670]);await use('Sit quietly with Faro',1200);await wait(3670);
  await invite('Faro');await assertMark('faro');
  await time(20);await go(['w',633],['d',1610]);await go(['w',2850]);await use('Climb',3340);
  await press('r',500);await go(['a',640],['w',646]);await use('bell',2750);await assertMark('bell');
  await go(['w',632],['d',604]);await use('Curl up',1240);await wait(4341);await assertMark('cushion');
  assert.equal((await save()).look.trim,10);await bye();await summary();

  await time(12,370);await visit('beach');await go(['s',1690]);await go(['d',1540]);await invite('Fig');
  await sail();await go(['w',1840]);await wait(778);await go(['a',585]);await wait(4225);
  await assertMark('fig');await bye();
  await sail();await go(['w',2250]);await go(['d',1770]);await go(['w',1090]);await go(['d',874]);await get('lemon');await drop();
  await sail();await go(['w',2250]);await go(['d',4310]);await go(['w',3960]);await assertMark('bridge');
  await go(['w',1090]);await go(['a',668]);await get('plume');
  await square();await go(['d',832]);await press('g',903);
  await hit('j');await click('memories');await click('treasures');await click('pin-fish');await click('resume');
  await tick(860);await summary();
  const cat=await save();
  assert.equal(cat.friends.length,6);assert.equal(cat.memories.marks.length,14);assert.equal(cat.memories.found.length,11);
  assert.equal(cat.memories.shell,'Pip');assert.deepEqual(cat.memories.shelf,['daisy','plume','fish']);
  await p.reload();await tick(1360);const after=await save();
  for(const key of ['friends','bonds','look','memories','crossings'])assert.deepEqual(after[key],cat[key],key+' changed after reload');
  await hit('j');await shot('friends');await click('memories');await shot('complete');
  const book=await p.locator('.album').innerText();
  assert.match(book,/4 \/ 4/);assert.match(book,/10 \/ 10/);
  await click('treasures');await shot('eleven');assert.match(await p.locator('.album').innerText(),/11 \/ 11/);
  await click('resume');await hit('Escape');await click('reset');
  await relocate(p,cat,shots);
  console.log('Complete summer · six friends, Sailor, all four adventures, ten postmarks and eleven finds on one fresh story.')
 }catch(e){
  await summary();await shot('missed');
  console.log('Prompt',await p.locator('#ask').innerText(),'at',await p.locator('#place').innerText());throw e
 }
}

// Move the completed story through the player-facing file picker. The other
// URL and the new offline profile have no access to this desktop cat's slots.
async function relocate(p,cat,shots){
 const other=p.context().browser();
 const ready=p.waitForEvent('download',{timeout:12000});
 await p.locator('#backup').dispatchEvent('click');
 const download=await ready,parts=[];
 for await(const data of await download.createReadStream())parts.push(data);
 const buffer=Buffer.concat(parts),file=JSON.parse(buffer);
 assert.equal(file.game,'Porto Miao');assert.equal(file.edition,4);
 assert.ok(buffer.length<48000);
 for(const k of ['friends','bonds','look','memories','crossings'])assert.deepEqual(file.cat[k],cat[k]);
 const phone=await other.newPage({offline:true,hasTouch:true,isMobile:true,deviceScaleFactor:3,
  viewport:{width:375,height:667}});
 const errors=[];
 phone.on('pageerror',e=>errors.push(e.message));
 phone.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,360))});
 phone.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const shelf=()=>phone.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
 const tap=selector=>phone.locator(selector).tap({timeout:10000});
 try{
  await phone.goto(new URL('index.html',p.url()).href);
  // Saving on import also flushes any elapsed time in the live slot.
  // Use Hold clock to compare every field of both cats without ignoring time.
  await tap('#beginLabel');await tap('#clock');await tap('#hold');await tap('#resume');
  await tap('#pauseBtn');await tap('#reset');
  const original=await shelf();assert.equal(original.slots[0].still,true);
  assert.deepEqual(original.slots.slice(1),[null,null]);
  const opened=phone.waitForEvent('filechooser',{timeout:10000});
  await tap('#loadFile');
  await (await opened).setFiles({name:download.suggestedFilename(),mimeType:'application/json',buffer});
  await phone.getByText('Imported Miso into save 2.').waitFor();
  const imported=await shelf();
  assert.equal(imported.active,0);assert.deepEqual(imported.slots[0],original.slots[0]);
  assert.equal(imported.slots[2],null);assert.deepEqual(imported.slots[1],file.cat);
  await tap('#slots .slot:nth-child(2)');await phone.locator('#pauseBtn').waitFor();
  await phone.reload();await tap('#friendsBtn');await tap('#memories');
  const active=await shelf();
  assert.equal(active.active,1);assert.deepEqual(active.slots[0],original.slots[0]);
  assert.deepEqual(active.slots[1],file.cat);
  for(const mark of [/4 \/ 4/,/10 \/ 10/])assert.match(await phone.locator('.album').innerText(),mark);
  if(shots)await phone.screenshot({path:shots+'/imported.png'});
  await tap('#treasures');assert.match(await phone.locator('.album').innerText(),/11 \/ 11/);
  await tap('#resume');assert.equal(await phone.locator('#place').innerText(),'Piazza del Sole');
  assert.deepEqual(errors,[]);
  console.log('Complete desktop story restored in a fresh touch profile through index.html and reload.',buffer.length,'bytes.')
 }catch(error){
  if(shots)await phone.screenshot({path:shots+'/import-failed.png'});
  console.log('New profile errors',errors);throw error
 }finally{await phone.close()}
}
