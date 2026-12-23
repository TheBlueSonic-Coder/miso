// Make a standalone local album from the original offline game screenshots.
// The gallery and images stay outside the game, release folders and Git.
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [dir,dest]=process.argv.slice(2);
assert.ok(dir&&dest,'Pass the capture directory and a destination HTML file. Choose --port for Pescatori, --island for Isola del Faro or --court for Cortile dei Gatti.');
const port=process.argv.includes('--port'),island=process.argv.includes('--island');
const court=process.argv.includes('--court');
assert.ok([port,island,court].filter(Boolean).length<=1,'Choose one destination');
const file=resolve(dest);
const shots=dirname(file);
const read=f=>readFileSync(new URL(f,import.meta.url));
const font='../src/node_modules/@fontsource/fredoka/';
const stamp=read('../src/index.html').toString().match(/<symbol id="face"[\s\S]*?<\/symbol>/)[0];
const template=read('beach-album.html').toString();
const frame=template.replaceAll('Cala dei Limoni',court?'Cortile dei Gatti':island?'Isola del Faro':port?'Borgo dei Pescatori':'Cala dei Limoni');
const hash=data=>createHash('sha256').update(data).digest('hex');
const confirmed=island||court?JSON.parse(readFileSync(join(dir,'checks.json'),'utf8')):null;
if(confirmed)assert.equal(confirmed.game,hash(read('../outputs/clay/Porto Miao.html')),'Gallery captures do not belong to this game');
const list=court?(await import('./court-postcards.mjs')).postcards:island?(await import('./island-postcards.mjs')).postcards:port?[
 ["views/sails","20:00","When the boats come in","I got a job on the waterfront. They pay me in sardines. I think.","Miso sits between the fish cart and a bench as a gull flies over the sunset."],
 ["day/welcome","08:00","My first morning","I followed a very interesting smell all the way past the old pier.","Miso approaches Nico, the porter and their cart under a string of lights on the quay."],
 ["views/warehouse","08:00","All paws on deck","Nico pulls the rope. I get to ring the bell.","Nico hauls on the mooring line beside Miso, the brass bell and a wicker cart."],
 ["story/fish","08:00","Six slippery customers","They jumped out of the sea. Then, for some reason, they jumped back in.","Silver fish leap by Miso’s paws beside a green fishing boat."],
 ["first/cart","08:00","The Sardine Express","The porter said to put the most precious cargo in the basket.","Miso peers over the rim of the cart between the flowered cottages."],
 ["together/market","08:00","A race to the market","Luna says she won by a whisker. I’d like to see the photo.","Luna stands beside Miso and the cart under the bright bunting at Ines’s stall."],
 ["day/paint","08:44","Two bells mean fish","Pip knows the bell. He heard it from three streets away.","Pip greets Miso while Nico paints a red float on the quay."],
 ["day/luna","10:57","Your turn","Luna gave the float a little tap. Then she gave me one.","Luna springs towards Miso beside the hanging net in the narrow lane."],
 ["first/hiding","12:00","Nobody here","If anybody asks, that basket contains exactly three sardines.","Miso’s eyes and pink nose peek over a wicker basket beside three fish."],
 ["story/terrace","12:00","A compliment from the chef","Sofia heard I brought the sardines. I knew I should have asked for a bigger share.","Sofia thanks Miso in front of the Sardine al limone chalkboard at Caffè Sole."],
 ["together/rest","12:00","Lunch break","Luna took the shady spot. I took the one that was already cat-shaped.","Miso sleeps in a coil of rope and Luna curls up beside it by the sea."],
 ["day/fruit","12:57","A runaway orange","Ines dropped an orange. I can get it back to her in three swats. Probably.","A bright orange rolls to Miso’s paws under the striped Market Lane awnings."],
 ["views/mooring","20:00","Follow the black tail","Fig says he knows the best place to see the sun go down.","Miso and a gull look towards Fig in the lantern-lit lane between two cottages."],
 ["first/nap","20:00","The best seat in town","Fig was right. We watched the whole sunset. Almost.","Miso and Fig doze together on a striped rooftop blanket overlooking the sunlit islands."],
 ["views/lamplight","22:15","Until tomorrow","The lamps are on. The boats are in. Just one last look in the basket.","Miso looks down the quiet quay towards the empty cart under the stars."]
]:[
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
const photos=list.map(([name,hour,title,note,scene,tip])=>{
 if(confirmed){
  assert.ok(confirmed.checks[name.split('/')[0]]?.passed,'Missing successful walk for '+name);
  assert.ok(tip&&tip.length<126,'Check hint on '+name)
 }
 const data=readFileSync(join(dir,name+'.png'));
 assert.equal(data.readUInt32BE(0),0x89504e47);
 const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
 assert.ok(w>h&&w>=1280);
 let phone;
 if(court){
  assert.ok(confirmed.checks['courtyard-touch']?.passed);
  const data=readFileSync(join(dir,name.replace('courtyard/','courtyard-touch/')+'.png'));
  assert.equal(data.readUInt32BE(0),0x89504e47);
  const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
  assert.ok(h>w&&w>=390);
  phone={w,h,url:'data:image/png;base64,'+data.toString('base64')}
 }
 return {title,hour,note,scene,tip,w,h,phone,url:'data:image/png;base64,'+data.toString('base64')}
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
  assert.equal(await p.locator('#photo').getAttribute('alt'),pic.scene);
  assert.equal(await p.locator('#time').textContent(),pic.hour);
  assert.equal(await p.locator('#count').textContent(),(index+1)+' / '+photos.length);
  const dims=await p.locator('#photo').evaluate(async i=>{
   await i.decode();return [i.naturalWidth,i.naturalHeight]
  });
  const v=p.viewportSize();
  const frame=court&&v.height>v.width?pic.phone:pic;
  assert.deepEqual(dims,[frame.w,frame.h]);
  const over=await p.evaluate(()=>{
   const rects=['prev','next','photo','hint','save'].map(id=>document.getElementById(id).getBoundingClientRect());
   return rects.some(b=>b.width&&b.height&&(b.left<-.5||b.top<-.5||b.right>innerWidth+.5||b.bottom>innerHeight+.5))||document.documentElement.scrollWidth>innerWidth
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
 for(const [width,height] of [[320,565],[375,667],[430,745],...(court?[[768,1024]]:[]),[745,430],[1280,720]]){
  await p.setViewportSize({width,height});
  if(confirmed){
   const hint=p.locator('#hint');
   const flip=async(show,index)=>{
    await hint.tap();
    assert.equal(await hint.getAttribute('aria-pressed'),String(show));
    const where=height<570&&width>height&&show?'#landscape-hint':'#caption';
    assert.equal(await p.locator(where).textContent(),show?photos[index].tip:photos[index].note);
    await check(index)
   };
   await flip(true,0);await p.locator('#next').tap();await check(1);
   assert.equal(await p.locator('#caption').textContent(),photos[1].tip);
   await flip(false,1);await p.locator('#prev').tap();await check(0)
  }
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
 console.log(photos.length*(court?2:1),'original PNGs, keyboard, tap, swipe, sizing and offline download passed in',statSync(file).size,'bytes.')
}finally{await browser.close()}
