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
const stage=(n,key='miso')=>shot(join(root,'stage'+n),key);
function pair(name,caption,before,after,left='C5.1',right='C6'){
 assert.equal(sizes[before],sizes[after],'Unmatched shape for '+name);
 assert.notEqual(before,after,'Duplicate captures for '+name);
 return {name,caption,before,after,left,right,ratio:sizes[after]}
}
const compare=[
 pair('Sunset','Look at Miso’s silhouette, the folded rim of the lemon box and the little boat beyond the fountain.',
  shot(join(root,'old-postcard'),'postcard'),stage(6,'postcard')),
 ...[
  ['Miso','closeup','Small rolls of dark clay form the stripes. Look for the light catching the top of each one.'],
  ['LIMONI','peek','The box has folded corners, a pressed plaque and a hand-shaped lemon. Miso can still hide inside.'],
  ['Flowers','flowers','Compare the flowers, curled leaves and glazed pot rims beside the trellis.'],
  ['Caffè Sole','customer','A visit to the café shows how the new light travels indoors.'],
  ['Night','fireflies','The paving holds a little blue from the sky, with warm pools of light beneath the lanterns.']
 ].map(([name,key,caption])=>pair(name,caption,shot(oldDir,key),shot(newDir,key))),
 pair('Focus','Both views are C6 on High. Watch the boat soften while Miso’s whiskers and the letters stay sharp.',
  stage(6,'focus-off'),stage(6,'focus-on'),'Off','On'),
 pair('Finishes','Two C6 Workshop finishes. Handmade, the default, sits between these two depths.',
  shot(newDir,'finish-Soft'),shot(newDir,'finish-Pressed'),'Soft','Pressed')
];
const changes=[
 ['Miso','A lower sitting pose, wider front paws, a rounded muzzle and raised stripes.'],
 ['Clay','Fingerprints, smoothing marks and the folded LIMONI box with rolled lettering.'],
 ['Piazza','Individually pressed cobbles, terracotta pots, café awnings and the little fish plaque.'],
 ['Light','Warm ear edges, shadows beneath the paws and softer light under the awning.'],
 ['Coast','Hand-built clouds, a curved hull and full sails beyond the fountain.'],
 ['Lens','The background eases into soft focus when Miso rests. Moving brings it back into focus.']
];
const stages=changes.map(([name,caption],i)=>pair((i+1)+' · '+name,caption,
 i?stage(i):shot(oldDir,'miso'),stage(i+1),i?'C6.'+i:'C5.1','C6.'+(i+1)));
const card=(name,caption,after)=>({name,caption,after,ratio:sizes[after]});
const gallery=[
 card('Piazza','Sunset in C6 using a late-game test save. The fish are collected and Miso has a home at the café.',stage(6,'homecoming')),
 ...(reference?[card('Reference','The original claymation concept for Piazza del Sole. All the other views here come from the playable game.',image(reference))]:[]),
 card('Window seat','Sofia’s striped cushion now carries Miso’s name. A strand of lamps moves out of sight when it blocks the camera.',stage(6,'seat')),
 card('Morning','Early light falls across the paving as the café opens.',stage(6,'morning')),
 card('Noon','In the midday sun, look for the imprints on Miso’s face and on the terracotta tiles.',stage(6,'noon')),
 card('Harbour','Looking across the sea from the quay in the evening.',stage(6,'quay')),
 card('Moonlight','The lamps and windows take over after sunset.',stage(6,'moonlight'))
];
const groups=[compare,stages,gallery];
const font=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2',import.meta.url));
const template=readFileSync(new URL('compare.html',import.meta.url),'utf8');
const licence=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/LICENSE',import.meta.url),'utf8');
writeFileSync(file,template.replace('FONT_DATA',()=>font.toString('base64'))
 .replace('SCENE_DATA',()=>JSON.stringify({groups,images}))+'\n<!-- '+licence+' -->');
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 const click=name=>p.getByRole('button',{name,exact:true}).click();
 const slider=p.locator('input');
 for(const [i,group] of groups.entries()){
  await click(['Compare','Six stages','Gallery'][i]);
  for(const {name,ratio,before} of group){
   await click(name);
   const dims=await p.evaluate(()=>Promise.all([...document.querySelectorAll('img:not([hidden])')].map(async i=>{
    await i.decode();return i.naturalWidth+' / '+i.naturalHeight
   })));
   assert.deepEqual(dims,before?[ratio,ratio]:[ratio]);
   assert.equal(await slider.isVisible(),!!before)
  }
 }
 await click('Compare');
 await click('Soft');assert.equal(await slider.inputValue(),'100');
 await click('Pressed');assert.equal(await slider.inputValue(),'0');
 await click('Miso');await click('Split');await slider.focus();await p.keyboard.press('ArrowRight');
 assert.equal(await slider.inputValue(),'51');
 const a=await slider.boundingBox();
 await p.mouse.move(a.x+a.width*.51,a.y+a.height*.5);await p.mouse.down();
 await p.mouse.move(a.x+a.width*.76,a.y+a.height*.5,{steps:4});await p.mouse.up();
 assert.ok(Math.abs(+await slider.inputValue()-76)<2);
 await click('Six stages');assert.equal(await slider.inputValue(),'38');
 await click('C6.6');assert.equal(await slider.inputValue(),'0');
 await click('Gallery');await click('Piazza');
 await click('Compare');assert.ok(Math.abs(+await slider.inputValue()-76)<2);
 await p.reload();
 await p.locator('#after').evaluate(img=>img.decode());
 await p.evaluate(()=>document.fonts.ready);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight),'Sunset comparison should fit on desktop.');
 await p.screenshot({path:join(dirname(file),'compare-desktop.png'),fullPage:true});
 await p.setViewportSize({width:390,height:844});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
 const b=await slider.boundingBox();
 await p.touchscreen.tap(b.x+b.width*.19,b.y+b.height*.5);
 assert.ok(Math.abs(+await slider.inputValue()-19)<2);
 await p.screenshot({path:join(dirname(file),'compare-phone.png'),fullPage:true});
 await p.getByRole('button',{name:'Gallery'}).tap();
 assert.equal(await slider.isVisible(),false);
 await p.getByRole('button',{name:'Moonlight'}).tap();
 await p.locator('#after').evaluate(img=>img.decode());
 for(const [width,height] of [[320,568],[740,360],[960,600],[1366,768]]){
  await p.setViewportSize({width,height});
  for(const group of ['Six stages','Compare','Gallery']){
   await click(group);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   const {width:w,height:h}=await p.locator('figure').boundingBox();
   assert.ok(h>100&&w>250)
  }
 }
 assert.deepEqual(errors,[]);
 console.log('Verified '+compare.length+' comparisons, six stages and '+gallery.length+' gallery views offline. Mouse, keyboard, touch and resizing passed.')
}finally{await browser.close()}
