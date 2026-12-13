// Pack matched captures into one offline comparison. The game never loads it.
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const [oldDir,newDir,dest]=process.argv.slice(2);
assert.ok(dest,'Pass two capture directories and an output HTML path.');
const file=resolve(dest);
const pairs=[
 ['Miso','closeup','Follow the light across Miso’s forehead, cream bib and the flaps of the lemon box.'],
 ['Sunset','miso','Look for warm light in the ears and the soft shadow where each paw touches the paving.'],
 ['Flowers','flowers','Check the rolled edges of the petals against the painted wood beside them.'],
 ['Caffè Sole','customer','Compare the glazed floor with the counter and the walls behind Celia.'],
 ['After dark','fireflies','Watch how the paving and the flower wall read under the lanterns.'],
 ['Finishes','finish-Soft','Two C5.1 presets at the same moment. Try Handmade in the game for a look between them.','finish-Pressed']
];
const scenes=pairs.map(([name,key,caption,other])=>{
 const before=readFileSync(join(other?newDir:oldDir,key+'.png')),after=readFileSync(join(newDir,(other||key)+'.png'));
 for(const at of [16,20])assert.equal(before.readUInt32BE(at),after.readUInt32BE(at));
 assert.ok(!before.equals(after),'Duplicate captures for '+name);
 const url=b=>'data:image/png;base64,'+b.toString('base64');
 return {name,caption,ratio:before.readUInt32BE(16)+' / '+before.readUInt32BE(20),
  left:other?'Soft':'C5',right:other?'Pressed':'C5.1',before:url(before),after:url(after)}
});
const font=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2',import.meta.url));
const template=readFileSync(new URL('compare.html',import.meta.url),'utf8');
const licence=readFileSync(new URL('../src/node_modules/@fontsource/fredoka/LICENSE',import.meta.url),'utf8');
writeFileSync(file,template.replace('FONT_DATA',()=>font.toString('base64')).replace('SCENE_DATA',()=>JSON.stringify(scenes))+'\n<!-- '+licence+' -->');
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:850}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 const click=name=>p.getByRole('button',{name,exact:true}).click();
 const slider=p.locator('input');
 for(const {name,ratio} of scenes){
  await click(name);
  const dims=await p.evaluate(()=>Promise.all([...document.images].map(async i=>{
   await i.decode();return i.naturalWidth+' / '+i.naturalHeight
  })));
  assert.deepEqual(dims,[ratio,ratio])
 }
 await click('Soft');assert.equal(await slider.inputValue(),'100');
 await click('Pressed');assert.equal(await slider.inputValue(),'0');
 await click('Miso');await click('Split');await slider.focus();await p.keyboard.press('ArrowRight');
 assert.equal(await slider.inputValue(),'51');
 const a=await slider.boundingBox();
 await p.mouse.move(a.x+a.width*.51,a.y+a.height*.5);await p.mouse.down();
 await p.mouse.move(a.x+a.width*.76,a.y+a.height*.5,{steps:4});await p.mouse.up();
 assert.ok(Math.abs(+await slider.inputValue()-76)<2);
 await p.reload();await p.screenshot({path:join(dirname(file),'compare-desktop.png'),fullPage:true});
 await p.setViewportSize({width:390,height:844});
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390);
 const b=await slider.boundingBox();
 await p.touchscreen.tap(b.x+b.width*.19,b.y+b.height*.5);
 assert.ok(Math.abs(+await slider.inputValue()-19)<2);
 await p.screenshot({path:join(dirname(file),'compare-phone.png'),fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('Verified six offline pairs, full views, mouse drag, keyboard, touch and portrait layout.')
}finally{await browser.close()}
