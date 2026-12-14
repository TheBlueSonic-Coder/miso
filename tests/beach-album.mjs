// Make a standalone local album from the original offline game screenshots.
// The gallery and images stay outside the game, release folders and Git.
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [dir,dest]=process.argv.slice(2);
assert.ok(dir&&dest,'Pass a cove capture directory and a destination HTML file.');
const file=resolve(dest);
const shots=dirname(file);
const read=f=>readFileSync(new URL(f,import.meta.url));
const font='../src/node_modules/@fontsource/fredoka/';
const stamp=read('../src/index.html').toString().match(/<symbol id="face"[\s\S]*?<\/symbol>/)[0];
const frame=read('beach-album.html').toString();
const hash=data=>createHash('sha256').update(data).digest('hex');
const list=[
 ["dusk/windmill","20:00","A day at Lemon Cove","Sunny showed me a path behind the windmill. Here’s where it goes.","Miso and Sunny by a folded parasol, with two sailboats in the pink evening light."],
 ["steps/approach","08:00","Follow the starfish","Straight down the steps. I could hear the waves from here.","Miso looks down from Windmill Park past the wooden Cala dei Limoni sign to the cove."],
 ["morning/nets","08:00","First catch","All those nets and nobody’s offered me a sardine.","Miso visits the fisherman beside the upturned blue boat in the morning."],
 ["play/shake","12:00","One wet paw","I waited for the sea to come closer. It did.","Miso holds up a wet paw while a red crab watches from the shallows."],
 ["play/spill","12:00","A little accident","The bucket was already leaning. Ask the crab.","Miso stands beside a tumbling red bucket on the sand."],
 ["play/dip","12:00","Gone in a flash","I counted three little fish. Then I counted them all over again.","Miso reaches into a clear rock pool as the little fish scatter."],
 ["afternoon/sunset","15:48","The building inspector","They keep rebuilding that tower. I keep checking it.","Miso sits in the sand by two children building a castle at the water’s edge."],
 ["cart/scoops","16:30","The gelato cart","One scoop for me. A very small one for the gull.","Miso and a gull by the red and cream striped ice cream cart under a lemon tree."],
 ["friends/two-towels","16:30","Room for two","Luna found the best towel. I found Luna.","Luna and Miso curl up side by side on a red towel under a parasol."],
 ["friends/two-under","16:30","Our secret cabin","We have a roof, a rug and a very good view of the sea.","The two cats take a nap on a rug under an upturned wooden boat."],
 ["evening/longshore","20:00","The last wave","The sea took every single footprint on the way home.","Miso pads past the line of lit bathing huts beside the curving shore at sunset."],
 ["night/huts","22:15","Five more minutes","They left the lights on for me. I might stay a little longer.","Miso walks by the glowing portholes of the three striped beach huts at night."]
];
const photos=list.map(([name,hour,title,note,scene])=>{
 const data=readFileSync(join(dir,name+'.png'));
 assert.equal(data.readUInt32BE(0),0x89504e47);
 const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
 assert.ok(w>h&&w>=1280);
 return {title,hour,note,scene,w,h,url:'data:image/png;base64,'+data.toString('base64')}
});
assert.equal(new Set(photos.map(p=>hash(p.url))).size,photos.length);
const page=frame.replace('FONT_DATA',()=>read(font+'files/fredoka-latin-600-normal.woff2').toString('base64'))
 .replace('MISO_STAMP',()=>stamp)
 .replace('POSTCARD_DATA',()=>JSON.stringify(photos).replaceAll('<','\\u003c'));
writeFileSync(file,page+'\n<!-- '+read(font+'LICENSE')+' -->');
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1280,height:764}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await p.goto(pathToFileURL(file).href);
 await p.evaluate(()=>document.fonts.ready);
 const press=k=>p.keyboard.press(k);
 const check=async index=>{
  const pic=photos[index];
  assert.equal(await p.locator('#title').textContent(),pic.title);
  assert.equal(await p.locator('#count').textContent(),(index+1)+' / '+photos.length);
  const dims=await p.locator('#photo').evaluate(async i=>{
   await i.decode();return [i.naturalWidth,i.naturalHeight]
  });
  assert.deepEqual(dims,[pic.w,pic.h]);
  const over=await p.evaluate(()=>{
   const rects=['prev','next','photo'].map(id=>document.getElementById(id).getBoundingClientRect());
   return rects.some(b=>b.left<-.5||b.top<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5)||document.documentElement.scrollWidth>innerWidth
  });
  assert.ok(!over,'Check framing on '+pic.title+' at '+JSON.stringify(p.viewportSize()))
 };
 for(let i=0;i<photos.length;i++){
  await check(i);
  if(!i)await p.screenshot({path:join(shots,'album.png')});
  await press('ArrowRight')
 }
 await check(0);await press('ArrowLeft');await check(photos.length-1);
 await press('Home');await check(0);
 const downloaded=p.waitForEvent('download');
 await p.locator('#save').click();
 const download=await downloaded;
 assert.equal(hash(readFileSync(await download.path())),hash(readFileSync(join(dir,list[0][0]+'.png'))));
 for(const [width,height] of [[320,565],[375,667],[430,745],[745,430],[1280,720]]){
  await p.setViewportSize({width,height});
  await p.locator('#next').tap();await check(1);
  if(width===430)await p.screenshot({path:join(shots,'album-phone.png')});
  await p.locator('#prev').tap();await check(0);
  if(width===375){
   for(let i=1;i<photos.length;i++){await p.locator('#next').tap();await check(i)}
   await p.locator('#next').tap();await check(0)
  }
 }
 const input=await p.context().newCDPSession(p);
 const drag=(type,x)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:349}]:[]});
 await drag('touchStart',650);await drag('touchMove',501);await drag('touchEnd');
 await check(1);
 assert.deepEqual(errors,[]);
 console.log(photos.length,'original PNGs, keyboard, tap, swipe, sizing and offline download passed in',statSync(file).size,'bytes.')
}finally{await browser.close()}
