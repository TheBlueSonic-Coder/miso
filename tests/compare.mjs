// Generate a local review file from real, matched browser captures.
// Images stay outside the game and version control. A reference PNG is optional.
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [oldDir,newDir,dest,reference]=process.argv.slice(2);
assert.ok(dest,'Pass two capture directories, an output HTML path and optionally a reference PNG.');
const file=resolve(dest),root=dirname(newDir);
const images={},sizes={};
function image(path){
 const bytes=readFileSync(path);
 assert.ok(bytes.readUInt32BE(0)===0x89504e47,'Expected a PNG at '+path);
 const id=createHash('sha256').update(bytes).digest('hex');
 if(!images[id]){
  images[id]='data:image/png;base64,'+bytes.toString('base64');
  sizes[id]=bytes.readUInt32BE(16)+' / '+bytes.readUInt32BE(20)
 }
 return id
}
const shot=(dir,key)=>image(join(dir,key+'.png'));
const stage=(n,key)=>shot(join(root,'stage'+n),key);
function pair(name,caption,before,after,left='C7.8',right='C8'){
 assert.equal(sizes[before],sizes[after],'Unmatched shape for '+name);
 assert.notEqual(before,after,'Duplicate captures for '+name);
 return {name,caption,before,after,left,right,ratio:sizes[after]}
}
function lemonGrove(){
 const intro='Drag the divider or use the arrow keys. Select a version to see it full size.';
 const series={title:'The Lemon Grove',nav:['Desktop','Phone','Eco'],hints:[
  intro,'The virtual stick in a 430 × 745 Chrome touch viewport. Drag to compare.',
  'The same walk in Eco with a smaller drawing buffer and simpler lighting.'
 ]};
 const groups=[];
 const views=[
  ['Windmill Park','lemon-tree','Look at the outline of the tree and the ripe lemons hanging below it. The rope winds all the way up the post.'],
  ['Foliage','foliage','Two smooth cypresses frame a lemon tree with a curved trunk and pairs of pressed leaves.'],
  ['Steps','limestone','Each tread is a pair of rounded stones. The joints shift a little from one step to the next.'],
  ['Quay','cedar','The bench has curved feet and room at both ends. Boards and battens wrap the sides of the crates.'],
  ['West pier','sunset','The planks end at the stone edging. The posts have soft caps and coils of rope.']
 ];
 const pairFor=dir=>([name,key,caption])=>pair(name,caption,shot(oldDir,dir+'/'+key),shot(newDir,dir+'/'+key),'C8','C8.1');
 groups.push(views.map(pairFor('postcards')));
 groups.push(views.filter(([,key])=>key!=='foliage').map(pairFor('phone')));
 groups.push([
  ['Park','park','Even at a distance, the fruit stands out from the foliage.'],
  ['Terrace','steps','Follow the curve of the parasol on the right and the rounded lip of each step.'],
  ['Crates','harbour','Both ends of the seat are clear. The cargo has inset sides, braced ends and a boarded lid.'],
  ['Moorings','jetty','Look along the edges of the pier. The planks vary slightly in width and have rounded ends.']
 ].map(pairFor('eco')));
 return {groups,series,takes:[]}
}

function piazza(){
 const compare=[
  ...(reference?[pair('Reference','The original clay concept and a frame from the playable game, both at 1670 × 942. Look at the lantern, the lemon box and the little sail beyond the fountain.',
    image(reference),shot(newDir,'wide/portrait'),'Concept','C8')]:[]),
  ...[
   ['Piazza','wide/piazza','The same small camera drag and one turn of the wheel at sunset on day 34.'],
   ['Miso','study/closeup','Follow the curve of the smile, the reflection in each eye and the ends of the whiskers.'],
   ['Flowers','box/flowers','Pressed petals cup around the centres. The leaves fold along a vein and the pots carry fine turning lines.'],
   ['LIMONI','box/peek','The rim casts a warm shadow where it folds over the cardboard.'],
   ['Harbour','bay/quay','Follow the crests of the water out to the hills and the overlapping banks of cloud.'],
   ['Phone','phone/portrait','Sit and tap Face camera on a 430 × 745 touch viewport at 3×. These are Chrome captures.'],
   ['Eco','eco/piazza','The same wide view on Eco. Fewer petals and simpler shadows keep distant scenery light.']
  ].map(([name,key,caption])=>pair(name,caption,shot(oldDir,key),shot(newDir,key))),
  pair('Finishes','Two C8 Workshop finishes. Handmade, the default, sits between these two depths.',
   shot(newDir,'study/finish-Soft'),shot(newDir,'study/finish-Pressed'),'Soft','Pressed')
 ];
 const changes=[
  ['Distance','Buildings screen distant objects. Small details use simpler shapes. Check the horizon as you move the divider.'],
  ['Light','Softer contacts beneath Miso and the flowerpots, shade under the awning and warm light reflected from below.'],
  ['Clay','Five surfaces leave different marks on the face, paving, plaster, wood and pressed clay.'],
  ['Flowers','The trellises carry pinched buds, rolled petals and folded leaves.'],
  ['Camera','The first version of the wider seated portrait. Both views use the V key.'],
  ['Miso','Miso settles over the front paws. Look at the toes, eyes, muzzle and tapered whiskers.'],
  ['Coast','Separate pieces overlap in each cloud and the light catches the raised lips of the waves.'],
  ['Final','The camera pulls back to give the lantern, Luna and the boat more space.']
 ];
 const stages=changes.map(([name,caption],i)=>{
  const key=i<4?'piazza':'portrait';
  return pair(i+' · '+name,caption,
   i?stage(i-1,key):shot(oldDir,'wide/'+key),i===7?shot(newDir,'wide/'+key):stage(i,key),
   i?'C8.'+(i-1):'C7.8',i===7?'C8':'C8.'+i)
 });
 const card=(name,caption,key)=>{const after=shot(newDir,key);return {name,caption,after,ratio:sizes[after]}};
 const gallery=[
  card('Piazza','Piazza del Sole at 20:03 on day 34. Miso has made friends with all five cats and has a seat at Caffè Sole.','wide/portrait'),
  card('Petal','A falling petal catches Miso’s eye. Watch the whole moment in the two motion clips.','wide/tracking'),
  card('Wave','A close view of the pressed paw pads and the bell.','wide/face'),
  card('Phone','Touch controls around a seated portrait, captured in mobile Chrome emulation.','phone/portrait'),
  card('Caffè Sole','Sofia’s striped seat now carries Miso’s name.','home/seat'),
  card('Morning','Early light falls across the paving as the café opens.','light/morning'),
  card('Noon','In the midday sun, look for the imprints on Miso’s face and the terracotta.','light/noon'),
  card('Moonlight','The lamps and windows take over after sunset.','light/moonlight'),
  card('Quay','Moonlight reaches the water after the sun slips below the horizon.','bay/moon-sea')
 ];
 const groups=[compare,stages,gallery];
 const takes=['smooth','stopped'].map(mode=>JSON.parse(readFileSync(join(newDir,mode+'.json'),'utf8')));
 for(const frames of takes){
  assert.equal(frames.length,144);
  assert.ok(frames.every(f=>/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(f)))
 }
 assert.ok(takes[0].filter((f,i)=>f!==takes[1][i]).length>120);
 return {groups,takes}
}
const {groups,takes,series}=reference==='--scenery'?lemonGrove():piazza();
const names=series?.nav||['Compare','Build stages','Gallery'];
const font=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2',import.meta.url));
const template=readFileSync(new URL('compare.html',import.meta.url),'utf8');
const licence=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/LICENSE',import.meta.url),'utf8');
writeFileSync(file,template.replace('FONT_DATA',()=>font.toString('base64'))
 .replace('SCENE_DATA',()=>JSON.stringify({groups,images,takes,series}))+'\n<!-- '+licence+' -->');
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 const click=name=>p.getByRole('button',{name,exact:true}).click();
 const slider=p.locator('figure input');
 for(const [i,group] of groups.entries()){
  await click(names[i]);
  for(const {name,ratio,before} of group){
   await click(name);
   const dims=await p.evaluate(()=>Promise.all([...document.querySelectorAll('img:not([hidden])')].map(async i=>{
    await i.decode();return i.naturalWidth+' / '+i.naturalHeight
   })));
   assert.deepEqual(dims,before?[ratio,ratio]:[ratio]);
   assert.equal(await slider.isVisible(),!!before)
  }
 }
 await click(names[0]);
 if(series){
  await click('C8');assert.equal(await slider.inputValue(),'100');
  await click('C8.1');assert.equal(await slider.inputValue(),'0')
 }else{
  await click('Finishes');
  await click('Soft');assert.equal(await slider.inputValue(),'100');
  await click('Pressed');assert.equal(await slider.inputValue(),'0');
  await click('Miso')
 }
 await click('Split');await slider.focus();await p.keyboard.press('ArrowRight');
 assert.equal(await slider.inputValue(),'51');
 const a=await slider.boundingBox();
 await p.mouse.move(a.x+a.width*.51,a.y+a.height*.5);await p.mouse.down();
 await p.mouse.move(a.x+a.width*.76,a.y+a.height*.5,{steps:4});await p.mouse.up();
 assert.ok(Math.abs(+await slider.inputValue()-76)<2);
 await click(names[1]);assert.equal(await slider.inputValue(),'38');
 if(!series){
  await click('7 · Final');await click('C8');assert.equal(await slider.inputValue(),'0');
  await click('Gallery');await click('Piazza')
 }
 await click(names[0]);assert.ok(Math.abs(+await slider.inputValue()-76)<2);
 await p.reload();
 await p.locator('#after').evaluate(img=>img.decode());
 await p.evaluate(()=>document.fonts.ready);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'Comparison should fit on desktop.');
 await p.screenshot({path:join(dirname(file),'compare-desktop.png'),fullPage:true});
 await p.setViewportSize({width:390,height:844});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
 const b=await slider.boundingBox();
 await p.touchscreen.tap(b.x+b.width*.19,b.y+b.height*.5);
 assert.ok(Math.abs(+await slider.inputValue()-19)<2);
 await p.screenshot({path:join(dirname(file),'compare-phone.png'),fullPage:true});
 if(series){
  await p.getByRole('button',{name:'Phone'}).tap();
  await p.locator('#after').evaluate(img=>img.decode());
  assert.ok((await p.locator('figure').boundingBox()).height<660);
  await p.screenshot({path:join(dirname(file),'compare-stick.png'),fullPage:true});
  await p.getByRole('button',{name:'West pier'}).tap();
  await p.getByRole('button',{name:'C8.1'}).tap();
  assert.equal(await slider.inputValue(),'0')
 }else{
  await p.getByRole('button',{name:'Gallery'}).tap();
  assert.equal(await slider.isVisible(),false);
  await p.getByRole('button',{name:'Phone'}).tap();
  await p.locator('#after').evaluate(img=>img.decode());
  assert.ok((await p.locator('figure').boundingBox()).height<660);
  await p.getByRole('button',{name:'Moonlight'}).tap();
  await p.locator('#after').evaluate(img=>img.decode());
 }
 for(const [width,height] of [[320,568],[740,360],[960,600],[1366,768]]){
  await p.setViewportSize({width,height});
  for(const group of names){
   await click(group);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   const {width:w,height:h}=await p.locator('figure').boundingBox();
   assert.ok(h>100&&w>(series&&group==='Phone'?200:250))
  }
 }
 if(!series){
  await click('In motion');
  await p.waitForSelector('#theatre[data-frame="0"]');
  await click('Play');await p.waitForFunction(()=>Number(document.querySelector('#theatre').dataset.frame)>8,null,{timeout:5000});
  for(const text of ['0.5×','0.25×','1×']){
   await p.locator('#rate').click();assert.equal(await p.locator('#rate').innerText(),text);
   assert.equal(await p.locator('#play').innerText(),'Pause')
  }
  await click('Pause');
  await p.locator('#seek').focus();await p.keyboard.press('End');
  await p.waitForSelector('#theatre[data-frame="143"]');
  await p.screenshot({path:join(dirname(file),'compare-motion.png'),fullPage:true});
  await p.setViewportSize({width:320,height:568});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await p.locator('#rate').tap();await p.locator('#rate').tap();
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  await click('Play');await click('Compare');assert.ok(await p.locator('#theatre').isHidden());
  assert.equal(await p.locator('#play').textContent(),'Play');
 }
 assert.deepEqual(errors,[]);
 console.log('Verified '+groups.map(g=>g.length).join(' + ')+' scenes offline. Mouse, keyboard, touch and resizing passed.')
}finally{await browser.close()}
