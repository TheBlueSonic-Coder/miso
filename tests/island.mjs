import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {sampleScene} from './scenery.mjs';
import {onScreen,observeSounds} from './port.mjs';
const is=name=>process.argv.includes('--'+name);
export async function visit({p,tick,shot:snap,shots,walk:keys,graphics,ask}){
 const phone=is('touch'),device=phone?await p.context().newCDPSession(p):null;
 let safe;
 const save=()=>p.evaluate(()=>{const b=JSON.parse(localStorage.getItem('porto-miao-clay-c5'));return b.slots[b.active]});
 const marks=async()=>((await save()).memories||{}).marks||[];
 const mouth=async()=>((await save()).memories||{}).mouth||'';
 const clickOn=async el=>{
  if(phone){await el.scrollIntoViewIfNeeded();await el.tap({force:true})}else await el.dispatchEvent('click')
 };
 const click=id=>clickOn(p.locator('#'+id));
 const action=async id=>{await click('acts');await clickOn(p.locator('[data-pose="'+id+'"]'))};
 const hit=async key=>{
  if(!phone)return p.keyboard.press(key);
  const id={Escape:'pauseBtn',t:'clock',e:'ask',j:'friendsBtn',q:'mew',b:'acts'}[key];
  if(id)return click(id);
  if(key==='m')return clickOn(p.locator('nav [data-map]'));
  if(key==='r')return action('behind');
  return action(({g:'carry',h:'sniff',y:'batToy',v:'face'})[key])
 };
 const press=async(key,dt=600)=>{await hit(key);await tick(dt)};
 const use=async(name,dt=660)=>{await ask(name);await press('e',dt)};
 const shot=async name=>{await snap(name);if(phone)await onScreen(p,name,safe)};
 const touch=(type,points=[])=>device.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 async function layout(rotate=false){
  if(!phone||rotate&&!is('rotate'))return;
  const box=p.viewportSize();
  let {width,height}=box;
  if(rotate){width=box.height;height=box.width}
  else if(is('insets')&&width===430)height=932;
  if(width!==box.width||height!==box.height){
   await p.evaluate(()=>{window.turned=false;addEventListener('resize',()=>window.turned=true,{once:true})});
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>window.turned,null,{polling:20,timeout:4000})
  }
  if(is('insets')){
   const cut=Math.min(width,height)===430?59:47;
   safe=width>height?{left:cut,top:0,right:cut,bottom:21}:{left:0,top:cut,right:0,bottom:34};
   await device.send('Emulation.setSafeAreaInsetsOverride',{insets:safe})
  }
  await tick(210);
  assert.ok(await p.evaluate(()=>Math.abs(world.width/world.height-innerWidth/innerHeight)<.011))
 }
 async function walk(key,ms){
  if(!phone)return keys(key,ms);
  if(key.startsWith('Arrow')){
   const {width,height}=p.viewportSize();
   const dx=(key==='ArrowLeft'?-1:1)*2.11*.001*ms/.0062;
   const chunks=Math.ceil(Math.abs(dx)/(width*.677));
   for(let i=0;i<chunks;i++){
    const x=width*.5-dx/(2*chunks),y=height*.44;
    await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+dx/chunks,y}]);await touch('touchEnd')
   }
   await tick(164);return
  }
  const [dx,dy]={a:[-37,0],d:[37,0],w:[0,-37],s:[0,37]}[key];
  const pad=await p.locator('#pad').boundingBox(),x=pad.x+pad.width/2,y=pad.y+pad.height/2;
  await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+dx,y:y+dy}]);
  await tick(Math.round(Math.max(20,ms-60)*43/37+60));await touch('touchEnd')
 }
 await layout();
 const stats={},measure=is('measure');
 const probe=async label=>{
  stats[label]=await sampleScene(p);
  if(shots)writeFileSync(shots+'/island.json',JSON.stringify(stats,null,2)+'\n');
  await shot(label)
 };
 const audio=is('sounds')?await observeSounds(p):null;
 const notes=async f=>(await audio()).notes.filter(n=>Math.abs(n-f)<.00001).length;
 const wait=async(ms)=>{for(let j=0;j<ms;j+=200)await tick(Math.min(200,ms-j))};
 const fixture=async options=>(await import('./homecoming.mjs')).sunsetStory(p,tick,{bond:0,friends:[],quality:'Auto',...options});
 const square=async()=>{await hit('Escape');await click('home');await wait(420)};
 const loc=async()=>p.locator('#place span').innerText();
 if(is('journey')){
  const {journey}=await import('./journey.mjs');
  return journey({p,shots,save,marks,mouth,hit,press,walk,tick,shot,click,clickOn,use,square,wait})
 }
 if(is('high'))await graphics('Auto');
 if(is('eco')){await graphics('Auto');await graphics('High')}
 if(is('visitor')){
  await fixture({hour:8.21,bond:4,friends:[1]});
  await walk('w',986);await wait(281);await walk('d',640);await wait(613);await shot('coming');
  await wait(1850);await shot('visitor');await wait(1120);await shot('visit-gift');
  assert.ok(!await p.locator('#buddy').isVisible());await press('g',770);await shot('present');
  assert.ok(['mint','daisy','peg','fish','boat'].includes(await mouth()));
  await wait(7420);await shot('byebye');assert.ok(!await p.locator('#buddy').isVisible());return
 }
 if(is('olive')){
  await fixture({hour:8.21,quality:'High'});
  await hit('Escape');await click('eastPier');await wait(500);
  await walk('d',450);await wait(380);await shot('blue-thread');await use('Greet Olive');
  await hit('t');await clickOn(p.locator('[data-hour="20"]'));await tick();
  assert.match(await p.locator('#buddyTitle').innerText(),/Olive/)
 }
 if(is('gift-shell'))await fixture({hour:20,memories:{mouth:'pearl',found:['pearl']}});
 if(is('switch'))await fixture({hour:16.54});
 if(is('interrupt')||is('switch')){
  await walk('w',865);await use('Greet Luna');await square();await walk('d',680);await wait(350);
  await press('g',813);assert.equal(await mouth(),'daisy')
 }
 if(is('gift')){
  await fixture({hour:17,memories:{mouth:'lemon',found:['lemon']}})
 }
 if(is('bat')){
  await walk('s',565);await walk('a',772);await wait(415);await shot('mint');
  const sniff=async()=>{await press('h',644);return p.locator('#toast').innerText()};
  const first=await sniff();await shot('first-scent');const second=await sniff();await shot('next-scent');
  assert.notEqual(first,second,'Sniff cycles nearby scents');await press('g',831);
  assert.equal(await mouth(),'mint');await action('wash');await wait(238);
  assert.match(await p.locator('#toast').innerText(),/Put down/);
  await press('y',260);await shot('bat');await wait(957);await shot('chase');
  assert.equal(await mouth(),'');assert.ok((await save()).memories.found.includes('mint'));
  await hit('j');await click('memories');await click('treasures');await shot('found');
  assert.match(await p.locator('.album').innerText(),/Mint wool/);return
 }
 if(is('luna')){
  await walk('w',865);await use('Greet Luna');await square();await walk('s',565);await walk('a',772);await wait(415);
  await shot('wool');await press('g',850);assert.equal(await mouth(),'mint');await shot('wool-carried');
  await square();await wait(780);await shot('game');await press('g',739);await wait(840);await shot('return');
  assert.equal(await mouth(),'');assert.ok((await marks()).includes('luna'));assert.equal((await save()).bonds[1],2);
  await wait(2860);await shot('ready');return
 }
 if(is('market')){
  await walk('s',1385);await wait(440);await walk('a',4604);await wait(520);await shot('lane');
  await walk('w',1110);await wait(440);await walk('a',338);await wait(366);
  await walk('w',319);await tick(97);await shot('moving');await wait(1590);await shot('runaway');
  await press('h',720);await wait(660);await shot('scent');
  assert.equal((await save()).memories?.wool,true);
  await walk('a',507);await tick(234);await shot('ball');await press('g',931);await shot('carrying');
  assert.equal(await mouth(),'wine');await walk('w',873);await wait(503);await shot('basket');
  await use('Return the runaway wool');await wait(414);await shot('returned');assert.ok((await marks()).includes('wool'));return
 }
 if(is('storage')){
  await fixture({bond:4,hour:11,memories:{found:['mouse','pearl','daisy','boat','mint','peg','fish'],shelf:['daisy','boat','mint'],marks:['pearl'],shell:'Home'}});
  await hit('j');await click('memories');await click('treasures');await shot('away');
  assert.equal(await p.locator('[id^="pin-"]').count(),0);await click('resume');
  await walk('w',2185);await tick();await walk('d',1240);await tick();await use('Enter Caffè Sole');
  await wait(649);await walk('d',1635);await tick(526);await shot('basket-window');
  await hit('g');await shot('display');await click('pin-fish');await shot('changed');
  assert.deepEqual((await save()).memories.shelf,['boat','mint','fish']);
  await click('take-boat');await wait(1270);await shot('borrowed');
  assert.equal(await mouth(),'boat');await p.reload();await tick(180);await wait(700);await shot('remembered');
  assert.deepEqual((await save()).memories.shelf,['mint','fish']);assert.equal(await mouth(),'boat');
  assert.equal(await p.locator('#actName').innerText(),'Carrying');return
 }
 if(is('fig')){
  await fixture({hour:18.17});await hit('Escape');await click('beach');await wait(482);
  await walk('s',1690);await wait(370);await walk('d',1540);await wait(583);await shot('fig');await use('Greet Fig')
 }
 if(is('sunny')){
  await fixture({hour:16.69});await walk('w',1510);await wait(340);await walk('d',827);await wait(443);
  await shot('sunny');await use('Greet Sunny')
 }
 if(is('pip')){
  await fixture({hour:17.86});await hit('Escape');await click('eastPier');await wait(565);
  await walk('d',231);await wait(266);await walk('w',357);await wait(420);
  await shot('pip');await use('Greet Pip');await wait(840)
 }
 if(process.argv.includes('--gestures')){
  const act=async id=>{
   await hit('b');
   await clickOn(p.locator('[data-pose="'+id+'"]'));
   await wait(440)
  };
  await hit('b');await shot('gestures');await click('close');
  await press('v');await wait(450);
  for(const [id,t] of [['loaf',685],['belly',712],['crab',193],['rub',369],['peek',344],['chatter',516],['dab',332],['shake',120],['pounce',222]]){
   await act(id);await wait(t);await shot(id);
   if(id==='pounce'){await wait(830);await shot('air');await wait(600)}
   await act('stand');await wait(362)
  }
  await hit('Escape');await click('home');await wait(590);await walk('w',865);
  await use('Greet Luna',770);await wait(690);await walk('ArrowLeft',705);await act('bump');await wait(802);await shot('hello');
  return
 }
 if(process.argv.includes('--album')){
  await hit('j');await shot('journal');await click('memories');await shot('adventures');
  await click('treasures');await shot('treasures');await click('chart');await shot('chart');
  await click('town');await shot('town');await click('resume');await wait(380);
  await walk('d',690);await wait(390);await shot('blossom');
  await press('g',870);await wait(620);await press('v');await wait(430);await shot('carried');
  await press('g',770);await wait(380);await shot('put-away');
  await hit('j');await click('memories');await click('treasures');await shot('shelf');
  assert.deepEqual((await save()).memories.shelf,['daisy']);
  await click('take-daisy');await wait(810);await shot('fetch');assert.equal(await mouth(),'daisy');
  await hit('Escape');await click('home');await wait(460);
  await walk('w',865);await tick(193);await walk('w',1270);await tick();await walk('d',1240);await tick();
  await use('Enter Caffè Sole');await wait(450);await shot('carried-inside');
  assert.equal(await loc(),'Caffè Sole');assert.equal(await mouth(),'daisy');await press('v');await wait(480);await shot('flower');
  await hit('j');await click('memories');await click('treasures');assert.match(await p.locator('.album').innerText(),/Carrying/);
  return
 }
 if(process.argv.includes('--dusk')){
  await hit('t');await clickOn(p.locator('[data-hour="20"]'));await tick()
 }
 if(is('rescue')||is('shell')){
  await hit('t');await click('hold');await clickOn(p.locator('[data-hour="8"]'));await tick()
 }
 if(is('keeper')){
  await fixture({hour:20,quality:'High'});await hit('t');await p.locator('#islandLife').scrollIntoViewIfNeeded();
  await shot('town-life');assert.match(await p.locator('#islandLife').innerText(),/balcony/);
  await click('bayGate')
 }else{
  if(is('views')||is('gull')){await hit('t');await click('hold');await clickOn(p.locator('[data-hour="20"]'));await tick()}
  await hit('Escape');await click('eastPier')
 }
 await wait(660);await shot('pier');
 if(measure)await probe('east');
 if(is('fishing')){
  await walk('w',811);await wait(500);await shot('sardines');await use('Watch the fish');
  await walk('s',693);await wait(410);await shot('quay')
 }
 await use('Call La Lucciola',1400);await shot('called');
 await use('Sail to Isola',1720);await wait(500);await shot('launch');
 assert.match(await loc(),/Lucciola/);assert.ok(!await p.locator('#ask').isVisible());
 if(measure){
  await wait(5910);await probe('channel');await wait(9570);
  assert.match(await loc(),/Faro/);await probe('landing');
  await walk('w',2250);await wait(506);await probe('fork');
  await walk('d',1610);await wait(605);await probe('terraces');
  await walk('w',2850);await wait(555);await use('Climb',1510);await wait(1810);
  await probe('lantern');await walk('ArrowLeft',1490);await wait(520);await probe('panorama');
  await press('r',500);await walk('a',640);await walk('w',646);await wait(550);await use('bell',650);await wait(1640);
  await walk('w',632);await walk('d',604);await wait(500);await use('Curl up',1250);
  await wait(1470);await probe('cushion');
  console.log(is('eco')?'Eco':'High',stats);return
 }
 if(is('switch')){
  await hit('Escape');await click('reset');await shot('slots');
  const saved=p.waitForEvent('download',{timeout:9000});await click('backup');
  const download=await saved,bytes=[];
  for await(const data of await download.createReadStream())bytes.push(data);
  const buffer=Buffer.concat(bytes),file=JSON.parse(buffer);
  assert.equal(file.cat.memories.mouth,'daisy');assert.ok(!('sailing' in file.cat));
  assert.equal(file.cat.bonds[1],1);
  const choose=async n=>{await clickOn(p.locator('#slots .slot:nth-child('+n+')'));await wait(710)};
  await choose(1);await shot('original');
  assert.equal(await mouth(),'');assert.ok(!await p.locator('#buddy').isVisible());
  assert.equal(await loc(),'Piazza del Sole');
  await hit('Escape');await click('reset');
  await p.locator('#incoming').setInputFiles({name:download.suggestedFilename(),mimeType:'application/json',buffer});
  await p.getByText('Imported Miso into save 3.').waitFor();
  await choose(3);await shot('restored');assert.equal(await mouth(),'daisy');
  assert.equal((await save()).day,24);assert.equal(await loc(),'Piazza del Sole');
  await hit('Escape');await click('reset');await choose(2);await shot('second');
  assert.equal(await mouth(),'daisy');assert.ok(!(await marks()).includes('sail'));
  assert.equal((await save()).bonds[1],1);assert.ok(!await p.locator('#buddy').isVisible());return
 }
 if(is('interrupt')){
  await press('g');await press('q');await press('v');await wait(360);await shot('postcard');
  await walk('ArrowLeft',1610);await wait(1173);await shot('across');
  await hit('Escape');await shot('pause');await click('home');await wait(727);
  assert.equal(await loc(),'Piazza del Sole');await shot('safe-return');
  assert.equal(await mouth(),'daisy');assert.ok(!(await marks()).includes('sail'));
  assert.ok(await p.locator('#buddy').isVisible());
  await hit('Escape');await click('eastPier');await wait(702);await use('Call La Lucciola',1307);
  await use('Sail to Isola',1460);await wait(1582);
  assert.ok(!await p.locator('#ask').isVisible());await hit('m');await shot('aboard-map');
  assert.match(await p.locator('.map').innerText(),/With Luna → Faro Jetty/);
  assert.equal(await p.locator('#island').getAttribute('class'),'on');
  await click('town');await shot('town-from-sea');await click('resume');
  await hit('t');await clickOn(p.locator('[data-hour="8"]'));await wait(460);await shot('new-day');
  assert.match(await loc(),/Faro/);assert.equal(await mouth(),'daisy');assert.ok((await marks()).includes('sail'));
  assert.equal((await save()).crossings,1);
  await use('Call La Lucciola',1460);await use('Sail to Porto',1030);await use('Skip crossing',760);await shot('safe-back');
  assert.equal(await loc(),'East Pier');assert.equal(await mouth(),'daisy');
  assert.ok(await p.locator('#buddy').isVisible());return
 }
 if(is('gull')){
  // Face the bay at sunset and catch the returning bird over the jetty.
  await tick(14600);await tick(210);assert.equal(await loc(),'Faro Jetty');
  await press('q',120);await walk('ArrowLeft',1280);
  for(let i=1;i<=84;i++){
   await tick(100);
   if([52,57,62,66,84].includes(i))await shot('gull-'+i)
  }
  return
 }
 await tick(2910);await shot('shoal');await layout(true);await tick(4560);await shot('porpoise');
 await tick(4090);await wait(810);await shot('nap');await tick(2940);await wait(810);await shot('arrival');await layout(true);
 assert.match(await loc(),/Faro/);
 if(is('pip')){
  assert.ok((await marks()).includes('pip'));assert.equal((await save()).bonds[3],2);
  await hit('j');await click('memories');await shot('fins');return
 }
 if(is('gift')){
  await walk('w',1730);await wait(439);await shot('new-friend');
  await use('Give honey wool to Faro',911);await shot('offering');
  assert.equal(await mouth(),'');assert.equal((await save()).memories.trust,3);
  assert.ok((await marks()).includes('faro'));assert.ok(!await p.locator('#buddy').isVisible());
  await use('Greet Faro',790);assert.match(await p.locator('#buddyTitle').innerText(),/Faro/);await shot('buds');
  return
 }
 if(is('bridge')||is('cottage')){
  await walk('w',2250);await wait(483);
  if(is('cottage')){
   await walk('d',1770);await wait(390);await walk('w',1090);await wait(490);
   await walk('d',874);await wait(490);await shot('garden');await press('q');await wait(520);await shot('chimes');
   assert.match(await loc(),/Cottage|Casa/);
   await walk('d',1500);await wait(439);await walk('w',652);await wait(439);
   await walk('ArrowRight',703);await wait(452);await shot('trellis');
   await use('Climb',1360);await wait(1260);await shot('roof');
   await use('Climb down',1440);await wait(810);await shot('back');return
  }
  await walk('d',4310);await wait(423);await shot('hollow');
  await walk('w',3960);await wait(410);await shot('arch-stones');
  assert.equal(await loc(),'Cliff Walk');assert.ok((await marks()).includes('bridge'));
  await walk('ArrowLeft',1294);await wait(360);await shot('the-bay');
  await press('r');await walk('w',1090);await wait(390);await walk('a',668);await wait(485);
  await shot('plume');await press('g',850);await press('v');await wait(408);await shot('feather');assert.equal(await mouth(),'plume');
  return
 }
 if(is('fig')||is('sunny')){
  const fig=is('fig');
  await walk('w',1840);await wait(417);
  if(!fig){await walk('d',218);await wait(340);await walk('w',1350)}
  await wait(774);await shot('follow');
  await walk('a',fig?585:314);await wait(889);
  if(!fig){
   await walk('w',1360);await wait(901);await shot('lavender');await walk('w',1905)
  }
  await wait(2245);await shot('leading');await wait(1842);await shot('playmates');
  assert.ok((await marks()).includes(fig?'fig':'sunny'));
  if(!fig)assert.equal((await save()).bonds[5],2);
  else{
   for(const name of ['stones','next-1','next-2','overlook','meadow']){
    await use('Leap',1067);await wait(489);await shot(name)
   }
   await wait(1567);await shot('landings');
   assert.equal(await loc(),phone?'Lavanda':'Lavender Steps');
   assert.equal((await save()).bonds[4],2)
  }
  return
 }
 if(is('master')){
  await walk('w',1670);await wait(500);await shot('faro');
  await use('Sit quietly with Faro',1200);await wait(3600);await shot('trust');await use('Greet Faro',770);
  await hit('t');await click('hold');await clickOn(p.locator('[data-hour="20"]'));await tick()
 }
 if(process.argv.includes('--sniff')){
  await hit('m');await shot('island-map');await click('resume');
  await press('h',1170);await wait(495);await shot('trail');
  assert.match(await p.locator('#toast').textContent(),/Blue thread/);
 }
 if(process.argv.includes('--friend')){
  await walk('w',1670);await wait(500);await shot('faro');
  await use('Sit quietly with Faro',1200);await wait(3600);await shot('trust');await use('Greet Faro',770);
  assert.match(await p.locator('#buddyTitle').innerText(),/Faro/);
  await walk('s',1390);await wait(740);await use('Call La Lucciola',1300);await use('Sail to Porto',2130);await wait(820);await shot('two-cats');
  await hit('m');await shot('map-home');assert.match(await p.locator('.map').innerText(),/With Faro → East Pier/);
  await click('resume');await use('Skip crossing',1100);await shot('together');assert.match(await loc(),/East Pier/);
  assert.match(await p.locator('#buddyTitle').innerText(),/Faro/);return
 }
 if(is('keeper')||is('gift-shell')){
  await hit('t');await click('bayGate');await shot('chart');await click('resume');
  await walk('w',2250);await walk('d',1610);await wait(505);await walk('w',3430);await wait(360);
  await walk('a',580);await wait(511);await shot('gears');
  if(is('gift-shell')){
   await hit('g');await shot('offer');await click('cancel');await tick();assert.equal(await mouth(),'pearl');
   await hit('g');await click('agree');await wait(295);await shot('hands');await wait(1490);await shot('thanks');
   assert.equal((await save()).memories.shell,'Ada');assert.equal(await mouth(),'');await p.reload();await tick();
   assert.equal((await save()).memories.shell,'Ada');return
  }
  await use('Inspect the brass gears',1230);
  await wait(1380);await shot('works');assert.equal((await save()).memories.examined,true);
  await walk('s',340);await walk('a',400);await wait(521);await shot('ada');await use('Greet Ada',640);
  await wait(515);await shot('keeper');return
 }
 if(is('tower')||is('master')||is('olive')){
  await walk('w',is('master')?633:2250);await walk('d',1610);await wait(605);await shot('steps');
  await walk('w',2850);await wait(555);await shot('ladder');await use('Climb',1510);
  await shot('climbing');await wait(1810);await shot('balcony');
  await walk('ArrowLeft',1490);await wait(520);await shot('town-view');
  await press('r',500);await walk('a',640);await walk('w',646);await wait(550);await shot('bell');
  const replies=audio?await notes(141):0;
  await use('bell',586);await shot('reach');await wait(361);await shot('ring');await wait(1140);
  if(audio){
   assert.equal(await notes(493),2);assert.equal(await notes(1273),2);
   await wait(587);assert.ok(await notes(141)>replies,'The boat answers the bell');
   assert.ok((await audio()).top<=1)
  }
  if(is('dusk')||is('master')||is('olive'))assert.ok((await marks()).includes('bell'));
  if(is('master'))assert.equal((await save()).bonds[6],2,'Faro heard the bell');
  await walk('w',632);await walk('d',604);await wait(500);await shot('pillow');
  await use('Curl up',1250);await wait(920);await shot('above');assert.ok((await marks()).includes('cushion'));
  if(is('olive')){
   await wait(3230);await shot('shared');assert.match(await p.locator('#buddyTitle').innerText(),/Olive/);
   await walk('ArrowLeft',208);await wait(400);await shot('friends');
   await walk('ArrowLeft',459);await wait(448);await shot('sunset');
   await walk('ArrowLeft',593);await wait(742);await shot('view-from-above')
  }
  if(is('master')){
   await wait(3220);await shot('nap-with-faro');const saved=await save();
   assert.equal(saved.bonds[6],3);assert.equal(saved.look.trim,10);await hit('j');await shot('sailor');
   assert.equal(await p.getByLabel('Sailor accessory').count(),1);await click('resume');
   await square();await press('v');await wait(550);await shot('scarf')
  }
  return
 }
 if(is('cave')||is('rescue')||is('shell')){
  await walk('w',1890);if(process.argv.includes('--sniff')){await wait(320);await shot('prints')}
  if(is('shell')){
   await walk('a',1530);await wait(390);await walk('w',822);await tick();await walk('a',312);await wait(400);await shot('shell-pool');
   await use('Pick up dawn shell',810);assert.equal(await mouth(),'pearl');
   await hit('Escape');await click('home');await wait(450);await walk('d',832);await wait(444);
   await hit('g');await shot('confirm');await click('cancel');assert.equal(await mouth(),'pearl');
   await hit('g');await click('agree');await wait(920);await shot('keepsake');
   assert.equal((await save()).memories.shell,'Home');assert.ok((await marks()).includes('pearl'));
   await p.reload();await tick(130);assert.equal((await save()).memories.shell,'Home');return
  }
  await walk('a',1530);await wait(500);await shot('arch');
  await walk('w',1340);await wait(550);await shot('pools');assert.equal(await loc(),'Echo Cave');
  if(process.argv.includes('--sniff')){
   const count=audio?await notes(491*.812):0;
   await press('q',680);await wait(554);await shot('echo');await wait(430);
   if(audio)assert.equal(await notes(491*.812)-count,3,'Meow and two cave echoes')
  }
  await use('Pick up blue mouse',840);if(!is('rescue'))await press('v',580);
  await wait(740);await shot('mouse');
  await press('q',480);await shot('mrrph');
  if(audio){
   await wait(920);assert.equal(await notes(288),3,'Muffled call and echoes');
   await hit('Escape');await click('sound');await click('resume');await wait(521);
   const silent=await audio();await press('q',430);await wait(1280);
   assert.equal(silent.loops,0);assert.deepEqual(await audio(),silent);
   await hit('Escape');await click('sound');await click('resume');await wait(420)
  }
  if(!is('rescue'))await press('r');await press('g',860);await wait(660);await shot('dropped');
  await press('g',860);await shot('caught');assert.equal(await mouth(),'mouse');
  if(is('sniff'))assert.ok((await marks()).includes('cave'));
  if(!is('rescue'))return;
  await walk('s',1340);await tick();await walk('d',1530);await tick();await walk('s',1890);
  await wait(580);await shot('return-pier');
  await use('Call La Lucciola');await use('Sail to Porto',2200);await shot('mouse-boat');
  await use('Skip crossing');await wait(670);await shot('homeward');
  if(is('grove')){
   // Keep playing after Olive's morning stop on the pier. At noon she
   // is beside the bench in the lemon grove, east along the quay.
   await hit('t');await clickOn(p.locator('[data-hour="12"]'));await wait(420);
   await walk('w',2615);await wait(366);await shot('quay');await press('h');await wait(514);await shot('scent-of-olive');
   await walk('a',3080);await wait(379);await walk('w',920);await wait(509);
   await walk('ArrowRight',742);await wait(483)
  }else{await walk('w',684);await wait(450)}
  await shot('olive');
  await use('Give blue mouse to Olive',680);await wait(511);await shot('present');
  assert.equal(await mouth(),'');assert.ok((await marks()).includes('mouse'));
  await wait(2570);await shot('cuddle');
  if(is('grove')){
   await walk('ArrowRight',351);await wait(410);await shot('friends');await wait(4324);await shot('at-home');
   await p.reload();await tick(457);assert.ok((await marks()).includes('mouse'));
   await hit('j');await click('memories');await click('treasures');await shot('saved');
   assert.match(await p.locator('.album').innerText(),/With Olive/);return
  }
  await hit('j');await click('memories');await shot('souvenirs');assert.match(await p.locator('.album').innerText(),/together again/);return
 }
 await walk('w',1560);await wait(420);await shot('olive-path');
 await walk('s',1620);await tick(450);
 await use('Call La Lucciola',1300);await use('Sail to Porto',2130);await shot('homeward');
 await use('Skip crossing',1100);await shot('home');
 assert.match(await loc(),/East Pier/)
}
