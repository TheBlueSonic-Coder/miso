import assert from 'node:assert/strict';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),nothing=()=>{};
const hooks={say:nothing,sound:nothing,menu:nothing,save:nothing,together:nothing,share:nothing,burst:nothing,toast:nothing};
function example(G){
 const point=(id,x=0,z=9)=>({id,x,y:G.terrain(x,z),z,speed:0,yaw:0,vy:0,climb:0});
 const S={...G.restore({}),hour:13.15,day:24,cat:point(0),insideCafe:false,port:{},people:G.createPeople(),keeper:G.createKeeper()};
 S.pals=G.catData.map(([name,x,z],i)=>({...point(i+1,x,z),name}));
 for(const c of S.pals)G.placeForHour(c,S.hour);
 S.skipper=G.watchFaro(S,hooks);
 S.pocket=G.collection(S,{...hooks,skipper:S.skipper});
 return S
}

function rescues(G){
 const S=example(G),{pocket:p,cat}=S;
 const step=seconds=>{for(let n=0;n<seconds*60;n++)p.step(1/60)};
 // A loaded game cannot equip a gift or retrieve a second copy of it.
 const imported=G.restore({memories:{found:['__proto__','mouse','fish','pearl','constructor','fish','plume','peg','mint'],
  mouth:'mouse',shelf:['mouse','pearl','plume','plume','fish','peg','mint'],marks:['mouse','toString','mouse'],shell:'Ada',trust:1.4}});
 assert.deepEqual(imported.memories.found,['mouse','fish','pearl','plume','peg','mint']);
 assert.deepEqual(imported.memories.shelf,['plume','fish','peg']);assert.equal(imported.memories.mouth,'');
 assert.deepEqual(imported.memories.marks,['mouse']);assert.equal(imported.memories.trust,0);
 assert.ok(!G.acquire(imported,'pearl')&&!G.acquire(imported,'mouse'));
 assert.equal(G.restore({memories:{shell:'<b>',mouth:'plume'}}).memories.shell,'');
 for(const a of p.list){
  const {x,y,z,id}=a;
  Object.assign(cat,{x:x-.31,y,z});
  assert.equal(p.prompt(true).target.id,id);
  p.handle('carry');step(.7);
  assert.equal(S.memories.mouth,id);assert.ok(!p.available(a));
  p.handle('drop');step(.75);assert.ok(p.available(a));
  assert.deepEqual(G.restore(JSON.parse(G.serialize(S))).memories,S.memories);
  p.reset()
 }
 const {memories:m}=S;
 assert.equal(m.found.length,11);
 for(const who of G.recipients.filter(Boolean)){
  m.shell='';assert.ok(G.acquire(S,'pearl'));p.reset();
  const home=who==='Home',to=[...S.pals,...S.people,S.keeper].find(a=>a.name===who);
  if(home)Object.assign(cat,G.piazzaDisplay);
  else{
   assert.ok(to,who);Object.assign(cat,{x:2.33,y:0,z:13.84});
   Object.assign(to,{x:2,y:0,z:12.82,active:true,departing:0})
  }
  const a=p.prompt(true);
  assert.equal(a.choice,home?'home':'give');assert.equal(a.target?.name||'Home',who);
  p.take(a);assert.equal(m.mouth,'pearl');assert.equal(m.shell,'');assert.equal(p.offer(),who);
  p.accept('wrong');assert.equal(m.mouth,'pearl');p.accept(who);step(.8);
  assert.equal(m.shell,who);assert.ok(!m.mouth);assert.equal(p.available(p.byId.pearl),false);
  assert.ok(!G.arrange(m,'pearl'));const copy=G.restore(JSON.parse(G.serialize(S)));
  assert.equal(copy.memories.shell,who);assert.ok(!G.acquire(copy,'pearl'));
  if(to)Object.assign(to,{x:-15,z:18})
 }
 Object.assign(cat,G.piazzaDisplay);
 p.display('boat');p.display('daisy');p.display('fish');p.display('mint');
 assert.deepEqual(m.shelf,['daisy','fish','mint']);p.fetch('fish');step(.76);
 assert.equal(m.mouth,'fish');assert.deepEqual(m.shelf,['daisy','mint']);
 p.fetch('mint');assert.equal(m.mouth,'fish');p.handle('carry');step(.74);
 assert.deepEqual(m.shelf,['daisy','mint','fish']);assert.equal(m.mouth,'');
 S.bond=4;assert.ok(!p.storage());Object.assign(cat,G.windowDisplay);
 S.insideCafe=true;assert.ok(p.storage());
 p.fetch('fish');step(.8);p.handle('drop');step(4.7);
 assert.ok(p.byId.fish.room);assert.ok(p.available(p.byId.fish));S.insideCafe=false;
 assert.ok(!p.available(p.byId.fish));assert.equal(p.byId.fish.play,0);
 console.log('All eleven finds, personal basket, café, legacy data and '+(G.recipients.length-1)+' shell choices passed.')
}

function trails(G){
 const check=(from,to,high=false)=>{
  const line=G.nosePath(from,to);
  assert.ok(line.length>=4&&line.length<=22);
  for(const p of line){
   assert.ok(G.onLand(p.x,p.z,.16));assert.ok(Number.isFinite(p.bearing+p.y));
   assert.ok(!G.blocks.some(b=>b.top>p.y+.21&&b.bottom<p.y+.62&&G.inside(b,p.x,p.z,.04)&&!b.surface&&b.kind!=='beam'),'Trail inside a wall at '+JSON.stringify(p));
   if(high)assert.ok(p.y>G.gallery&&gap(p,G.lamp)>1.9)
  }
 };
 check(G.faroPier,G.mouseHole);check({x:28.22,z:-63.72,y:0},G.shellPool);
 check({x:0,y:0,z:9},G.woolReturn);check({x:35,y:G.gallery,z:-79.58},G.cushion,true);
 for(const hz of [30,60,120])for(const id of Object.keys(G.finds)){
  for(let n=0;n<8;n++){
   const a=G.findState(id),origin={...a,yaw:Math.PI*.25*n};
   G.putDown(a,origin,.7);G.kickOff(a,origin);
   for(let i=0;i<hz*7&&a.play;i++)G.rollFind(a,1/hz);
   assert.ok(G.onLand(a.x,a.z,.114),'Lost '+id+' at '+a.x+','+a.z);
   assert.ok(Number.isFinite(a.x+a.y+a.z+a.roll+a.spin));assert.equal(a.play,0);
   assert.ok(Math.abs(a.y-G.floorAt(a.x,a.z,a.y+.11,.145))<.12)
  }
 }
 console.log('Curved scent trails and 264 toy rolls across the shore and market passed.')
}

function friends(G){
 const S=example(G),{cat,pals,skipper,pocket}=S;
 const [luna,olive,pip,fig,sunny,faro]=pals,walk=G.outings(S,hooks);
 const dt=1/60;
 for(const c of [fig,sunny]){
  const shortcuts=c===fig;
  const where=shortcuts?{x:25.61,z:-64.87}:{x:27.73,z:-82.52};
  const near={x:28.19,z:shortcuts?-63.71:-72.38};
  Object.assign(cat,near,{y:G.terrain(near.x,near.z)});
  Object.assign(c,{x:near.x,z:near.z+1.15,y:G.terrain(near.x,near.z+1.15),climb:0,vy:0});
  S.companion=c;
  assert.ok(walk.company(c,dt));assert.ok(c.guiding);
  for(let n=0;n<160;n++)walk.company(c,dt);
  assert.ok(gap(c,cat)<7.1,'Look back and wait');
  Object.assign(cat,where,{y:G.terrain(where.x,where.z)});
  for(let n=0;n<300;n++)walk.company(c,dt);
  assert.ok(!c.guiding);assert.ok(gap(c,where)<.06);
  assert.ok(S.memories.marks.includes(shortcuts?'fig':'sunny'));
  S.day++;Object.assign(cat,near,{y:G.terrain(near.x,near.z)});
  Object.assign(c,near,{y:cat.y});
  if(!walk.company(c,dt)){
   G.placeForHour(c,S.hour);
   Object.assign(c,{x:near.x,z:near.z+.7,y:G.terrain(near.x,near.z+.7)});
   assert.ok(walk.company(c,dt))
  }
  cat.route={};assert.ok(!walk.company(c,dt));assert.ok(!c.guiding);cat.route=null;walk.cancel(c)
 }
 S.companion=null;S.friends.add(1);S.bond=4;
 Object.assign(luna,{x:-3.46,y:0,z:4.89,sleeping:false,departing:0});
 Object.assign(cat,{x:2.21,y:0,z:5.15});
 assert.ok(walk.welcome(luna,dt));assert.ok(luna.homeVisit&&luna.carrying);
 assert.ok(!pocket.available(pocket.byId.mint));walk.reset();
 assert.ok(!luna.carrying);assert.ok(pocket.available(pocket.byId.mint));
 S.day++;luna.departing=0;
 for(let n=0;n<4*60;n++)walk.welcome(luna,dt);
 assert.ok(!luna.carrying);assert.ok(gap(pocket.byId.mint,cat)<3.87);
 for(let n=0;n<8*60;n++)walk.welcome(luna,dt);
 assert.ok(!luna.homeVisit);assert.equal(S.companion,null);
 // An island visitor and a town visitor may each go home out of shot.
 for(const c of [olive,pip,faro]){
  Object.assign(c,c===faro?G.eastPier:G.faroPier);
  Object.assign(cat,{x:c.x,z:c.z-.42,y:0});G.resumeDay(c);
  G.updateRoutine(c,S,dt);assert.ok(gap(cat,c)<.5);
  Object.assign(cat,{x:0,z:29});G.updateRoutine(c,S,dt);
  assert.ok(gap(c,G.plan(c.id,S.hour))<.01)
 }
 Object.assign(cat,{x:faro.x,y:faro.y,z:faro.z+.38,speed:0});
 for(let j=0;j<157;j++)skipper.step(dt,1);
 assert.equal(S.memories.trust,3);assert.ok(S.memories.marks.includes('faro'));
 assert.ok(!S.friends.has(6),'Trust alone never starts a walk');
 console.log('Fig, Sunny, interrupted walks, home visitors, returning from the opposite shore and gaining trust passed.')
}
function balcony(G){
 const cat={y:G.gallery,vy:0,speed:0,yaw:0},c={...cat};
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,b=a+(i%2?1:-1)*.824;
  const place=(c,a,r)=>Object.assign(c,{x:G.lamp.x+r*Math.sin(a),z:G.lamp.z+r*Math.cos(a),yaw:a-.25,y:G.gallery});
  place(cat,a,i%2?2.89:2.07);place(c,b,2.416);G.startTrail(c,cat);
  for(let j=0;j<120;j++){
   G.walkTrail(c,cat,1/60,false);
   assert.ok(gap(c,G.lamp)>1.84&&gap(c,G.lamp)<2.791)
  }
  assert.ok(gap(c,cat)>2&&gap(c,cat)<2.86)
 }
 console.log('Companions settled within the rail and clear of the lamp at 24 positions.')
}
function steppingStones(G){
 const {rockRun:r}=G;
 for(const hz of [30,60,120]){
  const cat={...r[0],yaw:0,vy:0,climb:0,speed:0};
  const c={...cat,x:cat.x-1.87,z:cat.z+.21};G.startTrail(c,cat);
  let min=Infinity,location;
  const frame=()=>{
   G.walkTrail(c,cat,1/hz,false);
   const d=Math.hypot(gap(cat,c),cat.y-c.y);
   if(d<min){min=d;location=[c.x,c.y,c.z,cat.x,cat.y,cat.z]}
  };
  for(let i=1;i<r.length;i++){
   const offer=G.roofChoices(cat);assert.equal(offer?.ridge,i);
   G.startRoute(cat,offer);
   min=Infinity;
   cat.route.arc=i===5?1.12:.849;
   if(i===5)cat.route.duration=.953;
   while(cat.route){G.updateRoute(cat,1/hz);frame()}
   for(let j=0;j<hz*2;j++)frame();
   assert.ok(Math.abs(cat.y-G.floorAt(cat.x,cat.z,cat.y+.12,.324))<.05);
   assert.ok(Math.hypot(gap(cat,c),cat.y-c.y)>1.42,'Friend on the same landing at '+i+' '+[c.x,c.y,c.z]);
   if(process.argv.includes('--routes'))console.log('Clearance',hz,i,min,location.map(v=>v.toFixed(2)).join(','));
   assert.ok(min>(i===5?2.15:1.25),'Paths touch in leap '+i+' at '+hz+' Hz. Clearance '+min);
   if(i!==r.length-1){
    assert.ok(gap(c,r[i-1])<.101);assert.ok(Math.abs(c.y-r[i-1].y)<.151)
   }
  }
  assert.ok(gap(cat,c)<3.32)
 }
 console.log('Five consecutive leaps with separate landings passed at three rates.')
}
export function checkAdventures(G){
 rescues(G);trails(G);friends(G);balcony(G);steppingStones(G)
}
