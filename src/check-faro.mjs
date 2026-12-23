import assert from 'node:assert/strict';

import {checkAdventures} from './check-adventures.mjs';

export function checkFaro(G){
 const {eastPier,faroPier,terrain,walkPath,trellises,blocks,inside,floorAt,rope,cushion,gallery}=G;
 const cat={...eastPier},friend={...eastPier,x:11.18,z:-21.228};
 const S={...G.restore({}),cat,companion:friend,hour:20,day:1,time:0,crossings:0};
 const noop=()=>{},launch=G.passage(S,{say:noop,toast:noop,land:noop,sound:noop,save:noop,share:noop,together:noop});
 let area=0;
 for(let i=44;i<=216;i++)for(let j=-366;j<=-212;j++){
  const x=i*.25,z=j*.25;
  if(G.onLand(x,z,.324)){
   area+=1/16;
   assert.ok(G.onFaro(x,z));assert.ok(terrain(x,z)>=0&&terrain(x,z)<=4.321)
  }
 }
 const pct=100*area/4544.5;
 console.log('Isola del Faro area on the player grid',area,'gain',pct.toFixed(2)+'%');
 assert.ok(pct>=15&&pct<=20);
 for(let x=11;x<42;x++)for(let z=-54;z< -26;z++)assert.ok(!G.onLand(x,z,0));
 for(let i=0;i<4;i++){
  const a=i%2?eastPier:faroPier;
  assert.match(launch.prompt().label,/Call/);launch.board();
  assert.match(launch.prompt().label,/Sail/);launch.board();
  assert.equal(!!launch.prompt(),i>0);
  let time=0;
  if(i>1)launch.board();
  while(S.sailing&&time<19){
   S.time=time+=1/60;launch.move(1/60);launch.sync();
   assert.ok(Number.isFinite(cat.x+cat.z+cat.y+cat.yaw+friend.x+friend.z+friend.y+friend.yaw));
   if(time>1.01&&time<16)assert.ok(Math.hypot(cat.x-friend.x,cat.z-friend.z)>1.28)
  }
  assert.ok(!S.sailing);assert.ok(!cat.sailing&&!friend.sailing);
  assert.equal(cat.x,a.x);assert.equal(cat.z,a.z);
  assert.ok(G.onLand(friend.x,friend.z,.32));
  assert.equal(S.crossings,i+1);
  if(i<2)assert.ok(Math.abs(time-G.sailTime)<.035)
 }
 if(process.argv.includes('--grid'))for(let j=-10;j<=34;j++){
  const z=-70+.4*j;
  let row='';
  for(let i=0;i<70;i++){
   const x=13+.4*i;
   row+=G.islandPaths().clear({x,z},{x:x+.01,z})?'.':G.onLand(x,z,.32)?'#':' '
  }
  console.log(z.toFixed(1),row)
 }
 if(process.argv.includes('--routes')){
  const from={x:0,z:9};
  for(const to of [G.finds.wine,G.woolReturn,G.finds.mint,G.days[4][2],G.days[4][4],G.days[5][3]]){
   console.log('Walk to',to,JSON.stringify(G.outdoorPaths().path(from,to)))
  }
  for(const [id,home] of [['peg',from],['fish',G.portGate],['boat',eastPier],['shell',G.coveStart]]){
   console.log('Find '+id+' from',home,JSON.stringify(G.outdoorPaths().path(home,G.finds[id])))
  }
  for(const p of [G.mouseHole,G.shellPool,G.chimes,{x:27.73,z:-82.52},{x:25.61,z:-64.87}]){
   console.log('Walk to',p,JSON.stringify(G.islandPaths().path(faroPier,p)))
  }
 }
 checkAdventures(G);verifyBell(G,noop);verifyPillow(G);verifyGulls(G,noop);
 const saved=G.restore({friends:[1,4,6],bonds:[0,3,0,0,2,0,1],look:{trim:10}});
 assert.equal(saved.look.trim,0);
 assert.ok(G.activity(saved,6,'bell'));assert.ok(G.activity(saved,6,'rest'));
 saved.look.trim=10;
 assert.deepEqual(G.restore(JSON.parse(G.serialize(saved))),saved);
 assert.equal(G.restore({look:{trim:6}}).look.trim,6);
 for(const [id,point] of Object.entries(G.finds)){
  const {x,z,y}=G.findState(id);
  assert.ok(G.onLand(x,z,.31),id+' in the sea');
  assert.ok(!blocks.some(b=>inside(b,x,z,.18)&&b.bottom<y+.343&&b.top>y+.25&&b.kind!=='beam'),id+' stuck at '+[x,y,z]);
  const cat=G.restore({});
  assert.ok(G.acquire(cat,id));assert.ok(!G.acquire(cat,id));
  assert.deepEqual(G.restore(JSON.parse(G.serialize(cat))),cat);
  assert.ok(G.arrange(cat.memories,id));assert.equal(cat.memories.mouth,'');
  assert.deepEqual(G.restore(JSON.parse(G.serialize(cat))).memories.shelf,[id])
 }
 const walk=(from,to,speed=2.29)=>{
  const path=G.islandPaths().path(from,to);
  assert.ok(path.length,'No route to '+JSON.stringify(to));
  const c={...from,y:terrain(from.x,from.z),yaw:0,vy:0,path};
  for(let i=0;i<3600&&c.path.length;i++){
   walkPath(c,1/60,speed);
   assert.ok(G.onLand(c.x,c.z,.319));assert.ok(Math.abs(c.y-terrain(c.x,c.z))<.012)
  }
  assert.ok(Math.hypot(c.x-to.x,c.z-to.z)<.07,'Could not walk to '+JSON.stringify(to)+' from '+JSON.stringify(from)+' at '+JSON.stringify(c))
 };
 for(const point of G.days[6]){walk(faroPier,point);walk(point,faroPier)}
 for(const point of [G.mouseHole,G.shellPool,G.chimes,{x:28.1,z:-78.14},{x:45.3,z:-81.1},{x:44.3,z:-85.22},...trellises.filter(a=>a.faro).map(t=>t.bottom)]){
  walk(faroPier,point);walk(point,faroPier)
 }
 for(const t of trellises.filter(a=>a.faro)){
  const c={...t.bottom};
  for(const kind of ['up','down']){
   const point=kind==='up'?t.bottom:t.top,target=kind==='up'?t.top:t.bottom;
   const offer=G.roofChoices(point);assert.equal(offer?.kind,kind);
   G.startRoute(c,offer);
   let prev=c.y;
   for(let j=0;j<240&&c.route;j++){
    G.updateRoute(c,1/60);
    assert.ok(Math.abs(c.y-prev)<.16);prev=c.y
   }
   assert.ok(!c.route);assert.ok(Math.abs(c.y-target.y)<.01);
   assert.ok(Math.abs(floorAt(c.x,c.z,c.y,.31)-c.y)<.035)
  }
 }
 for(let j=0;j<360;j++){
  const a=j*Math.PI/180,x=G.lamp.x+2.55*Math.cos(a),z=G.lamp.z+2.55*Math.sin(a);
  assert.ok(Math.abs(floorAt(x,z,gallery+.15,.324)-gallery)<.17,'Gallery gap at '+j);
  assert.ok(!blocks.some(b=>inside(b,x,z,.325)&&b.bottom<gallery+1.2&&b.top>gallery+.19),'Gallery barrier at '+j)
 }
 console.log('Full crossings and skips with a friend, two-way island walks, 360 balcony samples and high-ground climbs passed.')
}

// A cat can have its centre inside the balcony and still put its head
// through a rail. Check the posed vertices against the actual chords.
function verifyGulls(G,sound){
 const wildlife=G.animals(G.group());
 assert.equal(wildlife.flock.length,3);
 for(const stopMotion of [false,true])for(const b of wildlife.flock){
  const S={cat:{x:b.x,y:b.y,z:b.z},hour:20,stopMotion};
  const width=b.eyes[0].scale.x;
  wildlife.startle(S.cat,sound);
  let peak=0;
  for(let i=0;i<210;i++){
   wildlife.draw(S,i/24,1/24,true,sound);
   const [left,right]=b.eyes.map(eye=>eye.scale.y);
   assert.equal(left,right);
   assert.ok(left>0&&left<width*1.5,'Gull eye extends beyond its face at frame '+i);
   peak=Math.max(peak,left)
  }
  assert.ok(peak>width&&b.eyes[0].scale.y<width*.25&&b.trip===0,'Gull opens its eyes and dozes on return')
 }
 console.log('Jetty and lighthouse gull eyes stay on the face from takeoff to rest in both modes.')
}

function verifyPillow(G){
 const {Cat,defaults,T,lamp,cushion,gallery,bow,pillowGap,napYaw}=G;
 const point=new T.Vector3(),step=Math.PI/14;
 const edge=k=>{const a=k*step,r=3.113+bow(a);return {x:r*Math.sin(a),z:r*Math.cos(a)}};
 let nearest=Infinity;
 for(const build of [0,1,2])for(const stopped of [false,true]){
  const cat=new Cat(0,0,0,1,{...defaults,build},new T.Scene());
  for(const offset of [-pillowGap,0,pillowGap]){
   Object.assign(cat,cushion,{x:cushion.x+offset,sleeping:true,yaw:napYaw});
   for(let j=0;j<60;j++)cat.animate(1/30,j/30,stopped);
   cat.root.updateMatrixWorld();
   cat.head.traverseVisible(m=>{
    if(!m.isMesh)return;
    const a=m.geometry.attributes.position;
    for(let j=0;j<a.count;j++){
     point.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);
     if(point.y>gallery+.896)continue;
     const x=point.x-lamp.x,z=point.z-lamp.z;
     const k=Math.floor(Math.atan2(x,z)/step),u=edge(k),v=edge(k+1);
     const gap=((x-u.x)*(v.z-u.z)-(z-u.z)*(v.x-u.x))/Math.hypot(v.x-u.x,v.z-u.z);
     nearest=Math.min(nearest,gap)
    }
   })
  }
 }
 assert.ok(nearest>.061,'Balcony rail touches a sleeping face, clearance '+nearest);
 console.log('Sleeping heads clear the rail with room to spare at all three positions. Minimum clearance',nearest.toFixed(3))
}

function verifyBell(G,noop){
 const {Cat,defaults,T,rope,cordEnd,keeperLife,createKeeper,lamp}=G;
 for(const build of [0,1,2])for(const stopped of [true,false]){
  const cat=new Cat(0,0,0,1,{...defaults,build},new T.Scene());
  const S={...G.restore({}),cat,keeper:createKeeper(),hour:20};
  let rings=0,answers=0;
  const tower=keeperLife(S,{toast:noop,say:noop,together:noop,share:noop,save:noop,burst:noop,
   sound:key=>{if(key==='beacon')rings++;if(key==='horn')answers++}});
  const {paw}=cat.legs.find(l=>l.a===-1&&l.b===-1);
  const pos=new T.Vector3();
  for(const rate of [24,60,120]){
   Object.assign(cat,rope,{yaw:-2.57});
   tower.use(tower.prompt());tower.step(.04);tower.reset();
   assert.ok(!cat.pull);assert.equal(rings,answers);
   S.memories.marks=[];
   tower.use(tower.prompt());assert.ok(!tower.prompt());
   let frames=0;
   for(let i=1;i<=rate*3;i++){
    const t=i/rate;
    tower.step(1/rate);cat.animate(1/rate,t,stopped);cat.root.updateMatrixWorld();
    assert.ok(Math.hypot(cat.x-lamp.x,cat.z-lamp.z)>1.764);
    if(t>=.59&&t<=.84){
     const {x,y,z}=paw.getWorldPosition(pos);frames++;
     const d=Math.hypot(x-cordEnd.x,y-cordEnd.y+.263*cat.pull.draw,z-cordEnd.z);
     assert.ok(d<.012,'Paw missed the ring by '+d+' for build '+build)
    }
    if(t<.8)assert.ok(!S.memories.marks.includes('bell'))
   }
   assert.ok(!cat.pull&&frames>4);
   assert.equal(rings,answers);assert.ok(S.memories.marks.includes('bell'))
  }
  assert.equal(rings,3)
 }
 console.log('Bell contact, cancellation and reply verified at 24, 60 and 120 Hz with three builds in both modes.')
}
