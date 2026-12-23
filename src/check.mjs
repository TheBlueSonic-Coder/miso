import {build} from 'esbuild';
import {checkBeach,checkBeachActions,checkBeachDay} from './check-beach.mjs';
import {checkCourt} from './check-court.mjs';
import {checkClay} from './check-clay.mjs';
import {checkFaro} from './check-faro.mjs';
import {checkScenery} from './check-scenery.mjs';
import {checkAnimation} from './check-animation.mjs';
import {checkPort} from './check-port.mjs';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const src=await build({absWorkingDir:process.cwd(),stdin:{contents:"export * from './addresses.js';export * from './district.js';export * from './court-book.js';export * from './farina.js';export * from './hide.js';export * from './rooms.js';export * from './island-wildlife.js';export * from './faro-friend.js';export * from './trail.js';export * from './gestures.js';export * from './collection.js';export * from './outings.js';export * from './memories.js';export * from './finds.js';export * from './keeper.js';export * from './faro.js';export * from './isola.js';export * from './passage.js';export * from './beach-day.js';export * from './beach-play.js';export * from './tracks.js';export * from './shore.js';export * from './distance.js';export * from './animation.js';export * from './petal.js';export * from './focus.js';export * from './sculpt.js';export * from './lettering.js';export * from './clay.js';export * from './clay-settings.js';export * from './motion.js';export * from './world.js';export * from './engine.js';export * from './roofs.js';export * from './friends.js';export * from './summer.js';export * from './neighbours.js';export * from './residents.js';export * from './cats.js';export * from './looks.js';export * from './saves.js';export * from './studio.js';export * from './cafe.js';export * from './curiosity.js';export * from './streets.js';export * from './routines.js';export * from './piazza.js';export * from './wildlife.js';export * from './express.js';export * from './promenade.js';export * from './quayside.js';export * from './port-props.js';export * from './shore-wildlife.js';export * from './greengrocer.js';export * from './soundscape.js';",resolveDir:process.cwd()},write:false,bundle:true,platform:'node',format:'cjs',plugins:[{
 name:'test',setup(b){b.onLoad({filter:/engine\.js$/},args=>({contents:fs.readFileSync(args.path,'utf8')
 .replace(/export const renderer=.*;/,'export const renderer={shadowMap:{},capabilities:{maxTextureSize:1024,getMaxAnisotropy:()=>2}};')
 .replace(/const el=document\.createElement.*?;\s*const tex=new T.CanvasTexture\(el\);/s,'const tex=new T.Texture();')}))}
}]});
let mod={exports:{}};Function('module','exports',src.outputFiles[0].text)(mod,mod.exports);
const {blocks,onLand,inside,catData,fishData,spots,buildTown,floorAt,move}=mod.exports;
checkAnimation(mod.exports);
const walkers=mod.exports.createPeople(),patrons=mod.exports.createCustomers(),visitors=mod.exports.beachGuests();buildTown(walkers,patrons,visitors,mod.exports.neighboursOut());
if(process.argv.includes('--court')){checkCourt(mod.exports);process.exit(0)}
if(process.argv.includes('--island')){
 checkFaro(mod.exports);process.exit(0)
}
checkScenery(mod.exports);checkBeach(mod.exports);checkBeachActions(mod.exports);checkBeachDay(mod.exports,visitors);
console.log('Solids',blocks.length,'interactions',spots.length);
const grid=4,w=392,h=332,cells=new Float32Array(w*h).fill(-5),done=new Uint8Array(cells.length);
for(let i=0;i<cells.length;i++){
 let x=(i%w)/grid-52,z=Math.floor(i/w)/grid-28;
 if(onLand(x,z,.324)){
  let h=floorAt(x,z,20,.324);
  cells[i]=mod.exports.support(x,z,20,.324)?.kind==='beam'?floorAt(x,z,5,.324):h
 }
}
let index=(x,z)=>Math.round((x+52)*grid)+w*Math.round((z+28)*grid);
const todo=[index(0,9)];done[todo[0]]=1;
for(let k=0;k<todo.length;k++){
 let i=todo[k];
 for(let j of [i+w,i-w,i+1,i-1])if(!done[j]&&cells[j]>-1&&cells[j]-cells[i]<1.46){
  done[j]=1;todo.push(j)
 }
}
function reach(x,z,r,height){
 for(let i of todo)if(Math.hypot(i%w/grid-52-x,Math.floor(i/w)/grid-28-z)<r&&Math.abs(cells[i]-height)<1.285)return true;
 return false
}
for(let [x,z,y] of fishData){
 console.log('Fish',x,z,y,'ground',floorAt(x,z),'reachable',reach(x,z,.91,y));
 assert.ok(Math.abs(floorAt(x,z)-y)<.04,'fish at '+x+', '+z+' not on surface');assert.ok(reach(x,z,.91,y))
}
for(let [name,x,z] of catData){
 if(z< -54){assert.ok(onLand(x,z,.324));continue}
 console.log(name,x,z,'ground',floorAt(x,z,20,.32),'reachable',reach(x,z,2.2,0));
 assert.equal(floorAt(x,z,20,.32),0);assert.ok(reach(x,z,2.2,0));
}
for(let {x,z,r,label,y} of spots)assert.ok(reach(x,z,r,y),label+' unreachable at '+x+','+z);
checkPort(mod.exports,reach);
let hero={x:-16.44,y:0,z:15.2,id:0,vy:0};
for(let i=0;i<130;i++)move(hero,0,.063,.324,1.16);
assert.ok(hero.y>2.49&&hero.z>23,'terrace stair failure');
console.log('All '+fishData.length+' fish, '+catData.length+' cats, and '+spots.length+' scenery interactions accessible. Terrace stairs pass.');
const {perches,trellises,jumps,beams,buildings,roofChoices,routes,startRoute,updateRoute,restore,serialize,activity,startTrail,walkTrail,support}=mod.exports;
// Exercise the acceleration structures at the original grid's cell edges
// and at the newer, negative X positions in the fishing quarter.
{
 const {nearbyBlocks,outdoorPaths,terrain}=mod.exports;
 const street=outdoorPaths();
 assert.equal(outdoorPaths(),street);
 for(let i=0;i<8000;i++){
  const x=-52+(i*43%240)*.4,z=-27+((i*31+Math.floor(i/240))%204)*.4;
  const local=nearbyBlocks(x,z,.53);
  assert.deepEqual(local.filter(b=>inside(b,x,z,.53)),blocks.filter(b=>inside(b,x,z,.53)));
  const free=onLand(x,z,.36)&&!blocks.some(b=>b.bottom<1.21&&b.top>terrain(b.x,b.z)+.04&&b.kind!=='beam'&&inside(b,x,z,.53));
  assert.equal(street.clear({x:x+.01,z},{x,z}),free,'Street grid at '+x+', '+z)
 }
}
assert.equal(buildings.length,26);assert.equal(perches.length,6);assert.equal(trellises.length,10);
let linked=new Set([0]);
for(let i=0;i<buildings.length;i++)for(let [a,b] of routes)if(linked.has(a)||linked.has(b)){linked.add(a);linked.add(b)}
assert.equal(linked.size,buildings.length);
function traverse(p,kind){
 const cat={...p,id:0,vy:0,speed:0,yaw:0};
 const c={...cat,id:1,x:p.x+.61};startTrail(c,cat);
 const route=roofChoices(cat);
 assert.equal(route?.kind,kind,'Wrong choice at '+JSON.stringify(p));
 startRoute(cat,route);
 let duration=0;
 const tick=1/90;
 while(cat.route&&duration<4){
  updateRoute(cat,tick);walkTrail(c,cat,tick,false);duration+=tick;
  assert.ok(Number.isFinite(c.x+c.y+c.z+cat.y+cat.x+cat.z));
 }
 assert.ok(!cat.route&&duration>.32);
 for(let i=0;i<130;i++)walkTrail(c,cat,tick,false);
 const gap=Math.hypot(c.x-cat.x,c.z-cat.z);
 assert.ok(gap>.82&&gap<2.6&&Math.abs(c.y-cat.y)<1,'Companion failed to land beside Miso at '+JSON.stringify(p)+' gap '+gap);
 assert.ok(Math.abs(cat.y-floorAt(cat.x,cat.z,20,.324))<.13,'Obstructed landing '+JSON.stringify(p)+' -> '+[cat.x,cat.z,cat.y,floorAt(cat.x,cat.z)]);
}
for(let t of trellises){
 assert.ok(reach(t.bottom.x,t.bottom.z,1.45,0),'trellis '+t.id);
 traverse(t.bottom,'up');traverse(t.top,'down')
}
// A straight walk from the square must still pass between the box and
// the yarn basket. A friend needs room to settle after climbing back down.
{
 const p={x:0,y:0,z:9,id:0,vy:0};
 for(let i=0;i<64;i++)move(p,-.062,0,.324,1.16);
 assert.ok(p.x< -3.91&&p.y===0&&roofChoices(p)?.kind==='up','Trellis approach blocked');
}
for(let j of jumps){traverse(j.a,'leap');traverse(j.b,'leap')}
function stride(start,axis,delta){
 const cat={...start,id:0,vy:0};let n=Math.ceil(Math.abs(delta)/.035),step=delta/n;
 for(let i=0;i<n;i++){
  const old=cat[axis];
  move(cat,axis==='x'?step:0,axis==='z'?step:0,.324,1.19);
  assert.ok(Math.abs(cat[axis]-old-step)<.001,'Blocked '+axis+' stride from '+JSON.stringify(start)+' at '+JSON.stringify(cat));
  cat.y=floorAt(cat.x,cat.z,cat.y,.324);
  assert.ok(cat.y>5.9,'Fell through roof from '+JSON.stringify(start)+' at '+JSON.stringify(cat))
 }
 return cat
}
for(let b of beams)for(let sign of [1,-1]){
 const len=(b.axis==='x'?b.w:b.d)+1.213,p={x:b.x,z:b.z};p[b.axis]-=sign*len/2;
 p.y=floorAt(p.x,p.z);stride(p,b.axis,sign*len)
}
for(let p of perches){
 assert.equal(roofChoices(p)?.kind,'rest');
 let a={x:p.x,z:p.z+2.19};a.y=floorAt(a.x,a.z);
 let end=stride(a,'z',-2.19);assert.equal(support(end.x,end.z,end.y)?.kind,'deck');
 const cat={...end,x:p.x+.48,z:p.z-.05,bed:p,speed:0,yaw:Math.PI};
 const c={...cat,x:p.x+1.3,z:p.z+.1};startTrail(c,cat);
 for(let i=0;i<120;i++)walkTrail(c,cat,1/60,true);
 assert.ok(c.sleeping&&Math.abs(c.x-p.x+.61)<.02&&support(c.x,c.z,c.y)?.kind==='deck');
}
console.log('Connected roofs',linked.size,'bidirectional trellises',trellises.length,'leaps',jumps.length,'beams',beams.length,'rest spots',perches.length);
let S=restore({friends:[1,2,3,4,5],fish:[0,5,8,11],sound:false,quality:'High'});
assert.equal(S.fish.size,4);assert.equal(S.friends.size,5);assert.ok(!S.sound);
for(let id=1;id<=5;id++){
 assert.equal(S.bonds[id],1);assert.ok(!activity(S,id,'rest'));
 assert.ok(activity(S,id,['','play','nap','fish','up','butterfly'][id]));
 assert.ok(activity(S,id,'rest'));assert.ok(!activity(S,id,'rest'));assert.equal(S.bonds[id],3)
}
S.home=0;S.feathers.add(0);S.scarf=4;
assert.deepEqual(restore(JSON.parse(serialize(S))),S);
console.log('Save migration, five friendship stories, home and outfit persistence pass.');
const {locals,createPeople,offer,visit,meal,windowNap,invitation,adopt,movePeople,working,bowlFull,sill,cafeBowl,
 advanceClock,dayLength,period,daylight,skipTo,timeText,updateSky,animateResidents}=mod.exports;
const prior={fish:[1,8,11],friends:[1,3],bonds:[0,3,0,2,0,0],feathers:[1,2],home:1,scarf:1,sound:false,quality:'Eco'};
const town=restore(prior);
assert.deepEqual(town.bonds,[...prior.bonds,0]);
assert.equal(town.home,1);assert.equal(town.scarf,1);assert.equal(town.hour,16.5);
assert.equal(timeText(town.hour),'16:30');assert.equal(period(town.hour),'Afternoon');
assert.equal(daylight(0).night,1);assert.equal(daylight(13).day,1);assert.ok(daylight(20).warm>.9);
for(let minute=0;minute<1440;minute++){
 const h=minute/60,{moon,sun,day,warm,night,moonlight}=daylight(h);
 assert.ok(Math.abs(moon.length()-1)<.0001&&Math.abs(sun.length()-1)<.0001);
 assert.ok([day,warm,night,moonlight].every(n=>Number.isFinite(n)&&n>=0&&n<=1));
 assert.ok(moonlight<=night);
 if(sun.y>=-.08)assert.equal(moonlight,0,'Two bright discs above the harbour at '+timeText(h));
 if(h<4.75||h>=21.25)assert.equal(moonlight,1);
 if(minute)assert.ok(Math.abs(moonlight-daylight((minute-1)/60).moonlight)<.08)
 if(minute%12===0)updateSky(h,minute)
}
const sample=restore({});
advanceClock(sample,dayLength);assert.equal(sample.day,2);assert.equal(sample.hour,16.5);
sample.still=true;advanceClock(sample,100);assert.equal(sample.hour,16.5);
skipTo(sample,8);assert.equal(sample.day,3);assert.equal(sample.hour,8);
for(const target of [sill,cafeBowl]){
 assert.ok(reach(target.x,target.z,1.55,0));assert.ok(Math.abs(floorAt(target.x,target.z,5,.1)-target.y)<.001)
}
for(const [i,p] of locals.entries()){
 const [start,end]=p.hours;
 assert.ok(working(i,start)&&!working(i,end));
 assert.ok(!working(i,start-.01));
 assert.ok(reach(...p.path[0],1.94,0),p.name+' unreachable');
}
const model={...sample,cat:{x:0,y:0,z:39},people:walkers};
let passed=walkers.map(()=>new Set());
for(let j=0;j<6100;j++){
 movePeople(walkers,model,1/60);
 if(j%50===0)animateResidents(model,j/60);
 for(let p of walkers){
  assert.ok(p.active);passed[p.id].add(p.point);
  if(!p.y){
   assert.ok(onLand(p.x,p.z,.32));
   assert.ok(floorAt(p.x,p.z,4,.31)<.06,p.name+' walks into a prop at '+p.x+', '+p.z)
  }
 }
}
for(const p of walkers)assert.equal(passed[p.id].size,p.path.length,p.name+' did not finish the route');
model.hour=22.25;movePeople(walkers,model,0);
for(const p of walkers)assert.ok(!p.active&&!offer(model,p));
assert.equal(visit(model,0),null);
assert.ok(!windowNap(town)&&!meal(town)&&!adopt(town));
assert.ok(visit(town,0).first&&bowlFull(town));
assert.ok(!windowNap(town));assert.ok(meal(town));assert.ok(!meal(town));
assert.ok(windowNap(town));assert.ok(!adopt(town));assert.equal(town.bond,3);
skipTo(town,20);assert.ok(!invitation(town));
skipTo(town,1);assert.ok(!bowlFull(town));assert.equal(visit(town,0),null);
skipTo(town,8);assert.ok(invitation(town)&&bowlFull(town));
assert.ok(visit(town,0).adopt&&visit(town,0).adopt);assert.ok(adopt(town));assert.ok(!adopt(town));
assert.ok(meal(town)&&windowNap(town));assert.equal(town.bond,4);
for(let id=1;id<5;id++){assert.ok(visit(town,id).first);assert.ok(!visit(town,id).first)}
assert.deepEqual(restore(JSON.parse(serialize(town))),town);
assert.ok(town.home===1&&town.scarf===1&&town.bonds[1]===3);
assert.equal(restore({day:-2,hour:'bad',bond:7,mealDay:100}).bond,0);
console.log('All 1,440 sky samples, five schedules and walking routes, daily meals, window nap, adoption and both homes pass.');
{
const {presets,defaults,lookOf,cleanName,createStudio,openBook,storageKey,readBackup,backup}=mod.exports;
assert.equal(spots.filter(s=>s.action==='scratch').length,4);
const studio=createStudio(),pet=studio.cat;
assert.equal(presets.length,9);
const sample=t=>{
 pet.animate(.05,t);pet.root.updateMatrixWorld(true);
 pet.root.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite),'invalid transform'));
};
for(let i=0;i<presets.length;i++){
 const a=lookOf({...presets[i][1],build:i%3,tail:(i+1)%3,ear:i%3,fluff:i%2});
 pet.style(a);assert.deepEqual(pet.look,a);
 assert.equal(pet.marks.visible,a.pattern===0,'Tabby stamps must follow coat selection');
 if([5,6].includes(a.pattern)){
  const channel=pet.back.attributes.color;
  const colours=new Set();
  for(let k=0;k<channel.count;k++)colours.add(Math.round(10*channel.getX(k)));
  assert.ok(colours.size>3,'Missing patches');
 }
 for(const trick of ['sit','wave','knead','stretch','wash','roll','scratch','blink','sleep','run','jump','climb','prowl']){
  Object.assign(pet,{trick,speed:trick==='run'?10.68:trick==='prowl'?1.48:0,stalk:+(trick==='prowl'),sleeping:trick==='sleep',climb:+(trick==='climb'),vy:trick==='jump'?3.8:0});
  for(let j=0;j<21;j++){pet.trickTime=j*.05;sample(i*5+j*.05)}
  if(trick==='sit'){
   const head=pet.head.getWorldPosition(mod.exports.v());
   const pos=pet.tail.mesh.geometry.attributes.position;
   const tip=mod.exports.v().fromBufferAttribute(pos,pos.count-1).applyMatrix4(pet.tail.mesh.matrixWorld);
   if(a.tail===2)assert.ok(tip.y<head.y,'A bobtail must stay short');
   else assert.ok(tip.x>.76*pet.bodySize&&tip.y>head.y+.32*pet.bodySize,'Missing raised tail');
   for(const {paw} of pet.legs){
    const height=paw.getWorldPosition(mod.exports.v()).y/pet.bodySize;
    assert.ok(Math.abs(height-.112)<.005,'Sitting paw drifted off the ground');
    assert.ok(paw.scale.x>1.04&&paw.scale.y<.947,'A planted paw should carry weight')
   }
  }
  if(trick==='sit')assert.ok(pet.body.scale.x>.44&&pet.body.scale.y<.4,'Haunches did not settle');
  if(trick==='jump')assert.ok(pet.legs.every(({paw})=>paw.scale.equals(mod.exports.v(1,1,1))));
  if(trick==='blink'||trick==='sleep')assert.ok(pet.eyes.every(e=>e.lid.visible&&!e.eye.visible));
  if(trick==='run')assert.ok(pet.eyes.every(e=>!e.lid.visible&&e.eye.visible))
 }
}
console.log('Tabby pieces, planted paws, long and bobbed tails, and resting eyelids passed.');
// Returning to a preset must never accumulate raised stripes or new grain.
pet.style(defaults);
const beforePress=[pet.back,pet.face].map(g=>g.attributes.position.array.slice());
pet.style(lookOf({pattern:2}));pet.style(defaults);
for(const [i,g] of [pet.back,pet.face].entries()){
 assert.deepEqual(g.attributes.position.array,beforePress[i]);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 assert.ok(g.attributes.position.array.some((x,j)=>x-g.userData.baseShape.array[j]>.02))
}
const grain=mod.exports.clayField();
assert.deepEqual(grain,mod.exports.clayField());
assert.ok(new Set(grain).size>50);
const original=JSON.parse(serialize(town));delete original.look;
const book=openBook(k=>k==='porto-miao-neighbours-3'?JSON.stringify(original):null);
assert.equal(book.legacy,true);assert.equal(book.slots[0].look.trim,1);assert.equal(book.slots[0].bond,4);
const second=restore({look:{name:'Fico',tail:2,ear:2,build:0,eye:4,other:5,trim:7},fish:[2,3],hour:15});
book.slots[1]=JSON.parse(serialize(second));book.active=1;
const again=openBook(k=>k===storageKey?JSON.stringify(book):null);
assert.notEqual(storageKey,'porto-miao-nine-lives-4');
assert.deepEqual(openBook(k=>k==='porto-miao-nine-lives-4'?JSON.stringify(book):null),again);
assert.equal(openBook(k=>JSON.stringify(k===storageKey?{...book,active:0}:book)).active,0);
console.log('Clay relief, stable grain, preset recovery, and separate edition 4 storage passed.');
assert.equal(again.active,1);assert.equal(again.slots[2],null);
assert.equal(again.slots[0].home,1);assert.deepEqual(again.slots[1],book.slots[1]);
for(const slot of again.slots.slice(0,2))assert.deepEqual(readBackup(backup(slot)),slot);
assert.equal(openBook(()=>{throw Error()}).slots[0],null);
assert.throws(()=>readBackup('{"cat":{}}'));assert.throws(()=>readBackup('not JSON'));
assert.equal(cleanName('Bébé <>&'),'Bébé');assert.deepEqual(lookOf({trim:3,pattern:99,ear:-1,name:'<>/'}),defaults);
console.log('Studio, nine starting looks, 13 animation states per cat, slot isolation, legacy import and backup round trips pass.');
// Recovery must prefer a healthy current slot, then the newest valid legacy story.
const legacy=['porto-miao-neighbours-3','porto-miao-rooftops-2','porto-miao-summer-1'];
const store=Object.fromEntries(legacy.map((key,i)=>[key,JSON.stringify({fish:[i],friends:[i+1]})]));
const read=()=>openBook(key=>store[key]);
store[storageKey]='{';
for(let i=0;i<legacy.length;i++){
 const migrated=read();
 assert.ok(migrated.legacy);
 assert.deepEqual(migrated.slots[0].fish,[i]);
 assert.equal(migrated.slots[0].bonds[i+1],1);
 store[legacy[i]]='null';
}
store[legacy[0]]=JSON.stringify(original);
store[storageKey]=JSON.stringify({edition:4,active:1,slots:[null,{},again.slots[1]]});
assert.equal(read().active,2);
assert.deepEqual(read().slots,[null,null,again.slots[1]]);
const all=[again.slots[0],again.slots[1],JSON.parse(serialize(restore({})))];
for(let i=0;i<3;i++){
 store[storageKey]=JSON.stringify({edition:4,active:i,slots:all});
 const current=read();
 assert.equal(current.active,i);
 current.slots[i].fish.push(9);
 assert.deepEqual(read().slots,all);
}
for(const bad of [{game:'Other'}, {edition:5}, {cat:{fish:[],friends:[]}}])
 assert.throws(()=>readBackup(JSON.stringify({...JSON.parse(backup(all[0])),...bad})));
assert.throws(()=>readBackup(backup(all[0]).padEnd(48001)));
console.log('Each legacy key, fallback order, malformed slots, three active slots and invalid imports pass.');
}

{
 const {arrive,arrivals,entrance,exit,cafeRoom,basket,seat,centre,halfWidth,halfDepth,besideBasket,besideSeat}=mod.exports;
 assert.ok(reach(entrance.x,entrance.z,.7,0));
 const visitor={x:0,y:0,z:entrance.z,id:0,vy:0};
 for(let i=0;i<144;i++)move(visitor,.05,0,.324,1.19);
 assert.ok(visitor.x<=4.25&&Math.hypot(visitor.x-entrance.x,visitor.z-entrance.z)<entrance.r,
  'A cat pressing into the paw sign should stop on the mat with an entry prompt');
 const mat=arrivals[0];
 assert.ok(Math.hypot(mat.x-entrance.x,mat.z-entrance.z)<entrance.r);
 assert.ok(Math.hypot(mat.x-mat.friendX,mat.z-mat.friendZ)>2);
 const snapshot=serialize(town);
 const before=blocks.length;
 const room=cafeRoom(),count=blocks.length;
 assert.ok(count>before);
 assert.equal(room,cafeRoom());assert.equal(blocks.length,count);
 for(const h of [0,6,12,18,20,23])room.update(h);
 assert.ok(room.scene.children.length<90,'Unbatched interior');
 const player={id:0},buddy={id:1};
 for(let n=0;n<8;n++){
  const inside=n%2===0;
  arrive(player,buddy,inside);
  for(const c of [player,buddy]){
   assert.ok(onLand(c.x,c.z,.324));
   assert.equal(floorAt(c.x,c.z,20,.324),0);
   assert.ok(!blocks.some(b=>b.bottom<1.2&&mod.exports.inside(b,c.x,c.z,.324)));
  }
  assert.equal(buddy.trail.length,2);
  assert.ok(buddy.trail.every(p=>inside?p.x>60:p.x<10));
  assert.equal(serialize(town),snapshot);
 }
 const step=(dx,dz,n)=>{
  for(let i=0;i<n;i++){
   move(player,dx,dz,.324,1.19);
   walkTrail(buddy,player,1/80,false)
  }
 };
 arrive(player,buddy,true);step(0,.04,200);
 assert.ok(Math.abs(player.z-exit.z)<.3);
 assert.ok(player.z<halfDepth-.6);
 assert.ok(buddy.z>2&&buddy.z<player.z);
 arrive(player,null,true);step(0,-.04,200);
 assert.ok(Math.abs(player.z+3.21)<.03,'Counter must block walking');
 for(const s of [-1,1]){
  arrive(player,null,true);step(0,.04,65);step(s*.04,0,250);
  assert.ok(Math.abs(player.x-centre)<halfWidth-.6);
 }
 for(const [x,z,y] of [[-3.85,-1.35,1.42],[-2.15,-1.35,.76],[-5.55,-1.35,.76],[0,-4,1.67]])
  assert.equal(floorAt(centre+x,z,3,.15),y);
 for(const [p,beside] of [[basket,besideBasket],[seat,besideSeat]]){
  assert.equal(floorAt(p.x,p.z,20,.31),p.y);
  assert.equal(floorAt(beside.x,beside.z,20,.31),beside.y);
  arrive(player,buddy,true);
  Object.assign(player,{x:p.x-1.66,z:p.z,y:0});
  if(p===basket)player.x=p.x+1.66;
  Object.assign(buddy,{x:player.x,z:p.z+.75});startTrail(buddy,player);
  startRoute(player,{kind:'leap',point:{x:player.x,y:0,z:p.z},target:p,cosy:true});
  player.route.arc=.56;
  for(let i=0;i<300;i++){
   if(player.route)updateRoute(player,.01);
   walkTrail(buddy,player,.01,!player.route,beside)
  }
  assert.equal(player.y,p.y);
  assert.ok(buddy.sleeping&&Math.hypot(buddy.x-beside.x,buddy.z-beside.z)<.14);
  assert.ok(Math.hypot(buddy.x-p.x,buddy.z-p.z)>1.28)
 }
 assert.equal(floorAt(entrance.x,entrance.z,3,.324),0);
 assert.equal(serialize(town),snapshot);
 console.log('Doorway, room reuse, furniture, collision boundaries and companion naps pass.');
}
{
 const {piazzaBox,roomSpots,boxExit,interest,centre,cafeRoom,standingGap,followGap}=mod.exports;
 const parcel=roomSpots.find(a=>a.action==='hide');
 for(const target of [piazzaBox,parcel]){
  assert.equal(floorAt(target.x,target.z),1.02);
  for(let i=0;i<16;i++){
   const back=boxExit(target,{x:target.x+Math.sin(i),z:target.z+Math.cos(i)});
   assert.ok(back&&onLand(back.x,back.z,.34)&&floorAt(back.x,back.z,20,.34)===0);
  }
 }
 const {bat,step,reset,spoon}=cafeRoom().cutlery;
 for(const fps of [75,100,144]){
  reset();
  const begin={x:spoon.x,y:spoon.y,z:spoon.z};
  bat({x:centre-3.85,z:-1.35});
  let impacts=0;
  for(let i=0;i<fps*3;i++)if(step(1/fps))impacts++;
  assert.ok(impacts>0&&!spoon.moving&&spoon.y<.08&&spoon.z>begin.z+1.5);
  const {x,z}=spoon;
  bat({x:x-.6,z});
  for(let i=0;i<fps*3;i++)step(1/fps);
  assert.ok(spoon.x>x&&spoon.y<.08&&!spoon.moving);
  reset();assert.equal(spoon.z,begin.z);assert.equal(spoon.y,begin.y)
 }
 const eye={x:0,y:0,z:0,yaw:0};
 const rolling={x:0,z:-3,y:0,vx:4};
 assert.equal(interest(eye,[{x:0,y:0,z:-1.6},rolling]),rolling);
 assert.equal(interest(eye,[{x:0,z:-1.6},{x:NaN,y:0,z:-1}]),null);
 assert.equal(interest(eye,[{x:0,y:0,z:1}]),null);
 console.log('Both box exits, spoon bounce, re-batting at three time steps and gaze priority pass.');
 for(let id=1;id<=5;id++){
  const cat={x:0,y:0,z:10,yaw:0,speed:0,vy:0,id:0};
  const c={...cat,x:1.5,id};startTrail(c,cat);
  const dt=1/90,gap=()=>Math.hypot(c.x-cat.x,c.z-cat.z);
  let low=Infinity,high=0;
  for(const speed of [1.48,3.96,7.28,10.68]){
   cat.speed=speed;
   const n=Math.ceil(4/speed/dt);
   for(let j=0;j<n;j++){
    cat.z-=speed*dt;walkTrail(c,cat,dt,false);
    if(cat.z<5){low=Math.min(low,gap());high=Math.max(high,gap())}
   }
  }
  if(id===1)console.log('Follow range',low,high);
  assert.ok(low>=followGap-.23&&high<5.3);
  cat.speed=0;
  for(let j=0;j<160;j++)walkTrail(c,cat,dt,false);
  assert.ok(Math.abs(gap()-standingGap)<.02&&gap()<2.73,'Stationary nuzzle range');
  cat.speed=3.96;cat.yaw=Math.PI;
  let closest=Infinity;
  for(let j=0;j<180;j++){
   cat.z+=cat.speed*dt;walkTrail(c,cat,dt,false);
   closest=Math.min(closest,gap());
  }
  assert.ok(closest>1.55,'Turn crowding '+closest);
 }
 console.log('All five friends leave space during prowling, walking, running, zoomies, stops and turns.');
}

// Use the real street and room colliders, including the narrow joins
// between the mainland and piers. No teleport is allowed on a normal leg.
{
 const {days,plan,nextStop,placeForHour,resumeDay,updateRoutine,walkTime,reconnect,
  walkingMap,walkPath,centre,arrivals,exit,quietLimit,warningAt}=mod.exports;
 const S={cat:{x:80,y:0,z:0},indoors:true,friends:new Set(),hour:0};
 const dt=1/60;
 const safe=(c,label)=>{
  assert.ok(onLand(c.x,c.z,.32),label+' left dry land');
  assert.ok(!blocks.some(b=>b.bottom<1.21&&b.top>.04&&b.kind!=='beam'&&inside(b,c.x,c.z,.319)),label+' hit a wall')
 };
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 let legs=0;
 for(let id=1;id<=5;id++){
  const c={id};
  assert.equal(plan(id,0),plan(id,23.99));
  assert.equal(nextStop(id,23.99),days[id][0]);
  placeForHour(c,0);assert.ok(c.sleeping);
  for(const spot of days[id]){
   const label=catData[id-1][0]+' at '+spot.at;
   assert.equal(nextStop(id,spot.at-.01),spot);
   S.hour=spot.at;assert.equal(plan(id,S.hour),spot);
   let arrived=false;
   for(let frame=0;frame<60*55;frame++){
    const before={x:c.x,z:c.z};updateRoutine(c,S,dt);
    assert.ok(gap(c,before)<.05,label+' skipped a step');
    if(frame%4===0)safe(c,label);
    if(!c.path?.length&&gap(c,spot)<.04){arrived=true;break}
   }
   assert.ok(arrived,label+' unreachable');
   updateRoutine(c,S,dt);
   assert.equal(c.sleeping,spot.pose==='nap',label);legs++
  }
  // The in-game clock can move while a walk is on hold.
  reconnect(c);const leader={y:0};
  assert.equal(walkTime(c,leader,warningAt-.5),undefined);
  for(const prop of [{route:{}},{y:7},{returnSpot:{}},{vy:1}]){
   assert.equal(walkTime(c,{...leader,...prop},99),undefined)
  }
  for(const prop of [{climb:1},{y:7},{vy:-1}])assert.equal(walkTime({...c,...prop},leader,99),undefined);
  assert.equal(walkTime(c,leader,99,true),undefined);
  assert.equal(walkTime(c,leader,.5),'ask');
  assert.equal(walkTime(c,leader,1),undefined);
  reconnect(c);assert.equal(c.asking,false);
  assert.equal(walkTime(c,leader,warningAt),'ask');
  assert.equal(walkTime(c,leader,quietLimit-warningAt),'leave');
  Object.assign(c,{x:arrivals[0].friendX,y:0,z:arrivals[0].friendZ});
  resumeDay(c);S.hour=16.5;
  for(let i=0;i<60*50;i++)updateRoutine(c,S,dt);
  assert.ok(gap(c,plan(id,S.hour))<.04,'Return from café '+id)
 }
 const room=walkingMap(centre-8,-8,16,16);
 for(const [x,z] of [[centre+2.46,1.46],[centre-1.9,2],[centre+3.8,-2.8],[centre-5.8,.47]]){
  const c={x,z,y:0,yaw:0};c.path=room.path(c,exit,S.cat);
  for(let i=0;i<600&&c.path.length;i++){walkPath(c,dt,2.34);safe(c,'Café door')}
  assert.ok(gap(c,exit)<.04,'Reach the door around furniture')
 }
 const c={id:1},cat={x:0,y:0,z:9,speed:0};
 Object.assign(S,{indoors:false,hour:16.5,cat});
 placeForHour(c,S.hour);const before=gap(c,cat);
 for(let i=0;i<180;i++)updateRoutine(c,S,dt);
 assert.equal(gap(c,cat),before);
 S.friends.add(1);
 for(let i=0;i<180;i++)updateRoutine(c,S,dt);
 assert.ok(gap(c,cat)>2.5&&gap(c,cat)<2.85&&c.helloDelay>0);
 assert.ok(!S.companion);
 placeForHour(c,22);S.hour=22;cat.x=c.x;cat.z=c.z+2.4;
 updateRoutine(c,S,dt);assert.ok(!c.sleeping);
 c.x=0;c.z=7.5;cat.x=0;cat.z=5.2;
 resumeDay(c);let closest=Infinity;
 for(let i=0;i<300;i++){updateRoutine(c,S,dt);closest=Math.min(closest,gap(c,cat))}
 assert.ok(closest>1.55,'Friend crossed the player during goodbye');
 assert.ok(gap(c,plan(1,22))<.04);
 console.log(legs+' daily walks, greetings, quiet time, goodbye clearance and café exits passed.');
}

// A complete summer day at 20 physics steps per second, plus direct
// skips to start/end times. Reuse the production art and animations.
{
 const {duties,dutyAt,moveCustomers,nearbyCustomer,service,centre,cafeRoom,scene,
  birdHours,wildlife,resetFlock,stepFlock,scatter}=mod.exports;
 // Marco's three cream bands belong to his shirt, including when he
 // leans in to drink. Check both the colours and actual front/back extent.
 const marco=patrons.find(p=>p.name==='Marco');
 const jersey=marco.body.children.find(m=>m.isMesh&&m.geometry.userData.puppetFinish==='fabric'&&
  m.geometry.attributes.position.array.some((x,i)=>i%3===1&&x>.7));
 const {position:cloth,color:pigment}=jersey.geometry.attributes;
 const bands=new Set();
 for(let i=0;i<cloth.count;i++){
  const y=cloth.getY(i);
  if(pigment.getY(i)>.6*pigment.getX(i))bands.add(Math.round((y-.42)/.12))
 }
 assert.deepEqual(bands,new Set([0,1,2]),'Missing cream shirt stripes');
 for(const m of marco.body.children)if(m.isMesh){
  m.updateMatrix();
  const p=m.geometry.attributes.position,point=mod.exports.v();
  for(let j=0;j<p.count;j++){
   point.fromBufferAttribute(p,j).applyMatrix4(m.matrix);
   if(point.y>.34&&point.y<.72)assert.ok(Math.abs(point.z)<.38,'Marco’s shirt extends through his arms')
  }
 }
 console.log('Marco’s three cream stripes fit the torso.');
 const cat={x:0,y:0,z:39,speed:0},S={...restore({}),cat,people:walkers,customers:patrons,indoors:false};
 const seen=new Set(),seated=new Set(),dt=1/20;
 let transitions=0;
 const clean=serialize(S);
 for(let frame=0;frame<dayLength/dt;frame++){
  S.hour=frame*dt*24/dayLength;
  movePeople(walkers,S,dt);moveCustomers(patrons,S,dt);
  for(const p of walkers){
   assert.equal(p.active,working(p.id,S.hour));
   if(!p.active)continue;
   assert.equal(p.duty,dutyAt(p.id,S.hour));
   if(p.work>.8)seen.add(p.duty);
   if(p.id===3)assert.ok(p.y===4.11&&p.z>1.1&&p.z<4.12);
   else if(frame%3===0)assert.ok(floorAt(p.x,p.z,4,.31)<.06,p.name+' blocked')
  }
  for(const p of patrons){
   if(!p.active)continue;
   if(!p.indoors){
    for(const other of [walkers[0],...patrons]){
     if(other===p||other.indoors||!other.active)continue;
     assert.ok(Math.hypot(p.x-other.x,p.z-other.z)>1.1,p.name+' bumped into '+other.name)
    }
   }
   if(p.sit>.99)seated.add(p.visit);
   if(p.sit>0&&p.sit<1)transitions++;
   if(p.sit===0){
    assert.ok(onLand(p.x,p.z,.31));
    assert.ok(floorAt(p.x,p.z,2.85,.295)<.07,p.name+' blocked at '+p.x+','+p.z)
   }
  }
  if(frame%75===0){
   S.indoors=frame%150===0;S.stopMotion=frame%225===0;
   animateResidents(S,frame*dt,S.indoors?cafeRoom().scene:scene);
   for(const p of [...walkers,...patrons]){
    if(p.draw){
     assert.equal(!!p.indoors,S.indoors);
     for(const part of [p.head,p.waist,p.smile,p.limbs[1].elbow,p.tray])assert.ok(part.matrixWorld.elements.every(Number.isFinite))
    }
   }
  }
 }
 assert.equal(seen.size,duties.flat().length);
 assert.equal(seated.size,patrons.flatMap(p=>p.visits).length);
 assert.ok(transitions>100);
 S.hour=16.5;S.indoors=true;cat.x=centre;cat.z=1.25;
 moveCustomers(patrons,S,0);
 assert.match(service(S),/Two terrace guests.*Celia/);
 assert.equal(nearbyCustomer(S).name,'Celia');
 S.indoors=false;cat.x=3.1;cat.z=-2.1;
 assert.equal(nearbyCustomer(S).name,'Bea');
 S.hour=22.25;moveCustomers(patrons,S,0);
 assert.equal(nearbyCustomer(S),null);
 assert.match(service(S),/Quiet terrace/);
 const flock=wildlife(),birds=flock.birds;
 assert.ok(!birdHours(S.hour));flock.draw(S,0);
 assert.ok(!birds.some(b=>b.draw));
 S.hour=16.5;assert.equal(serialize(S),clean);
 for(let day=1;day<=3;day++){
  resetFlock(birds,day);
  for(const b of birds){
   assert.ok(onLand(b.x,b.z,.25)&&floorAt(b.x,b.z,2,.18)<.07,'Perch '+b.id);
   const before={x:b.x,z:b.z};
   assert.ok(scatter(birds,{...before,y:0},.1));
   let height=0;
   for(let i=0;i<240;i++){
    stepFlock(birds,S,1/60);height=Math.max(height,b.y);
    if(i%45===0)flock.draw(S,i/60);
    if(!b.flight)break
   }
   assert.ok(!b.flight&&b.y===0&&height>2);
   assert.ok(Math.hypot(b.x-before.x,b.z-before.z)>2)
  }
 }
 resetFlock(birds,1);const first=birds[0];
 cat.x=first.x;cat.z=first.z+1.7;S.prowl=true;stepFlock(birds,S,dt);
 assert.ok(!first.flight);
 S.prowl=false;assert.ok(stepFlock(birds,S,dt)&&first.flight);
 assert.equal(serialize(S),clean);
 console.log(seen.size+' resident duties, '+seated.size+' café visits, indoor and outdoor greetings, seven pigeons, prowling and dusk passed.');
}
checkClay(mod.exports);
checkFaro(mod.exports);
checkCourt(mod.exports);
