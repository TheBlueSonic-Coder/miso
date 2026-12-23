import assert from 'node:assert/strict';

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
  for(const p of [G.mouseHole,G.shellPool,G.chimes,{x:27.73,z:-82.52},{x:25.61,z:-64.87}]){
   console.log('Walk to',p,JSON.stringify(G.islandPaths().path(faroPier,p)))
  }
 }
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
