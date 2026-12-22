import assert from 'node:assert/strict';

export function checkPort(m,reach){
 const {blocks,inside,onLand,landing,brass,cork,coil,shoal,hamper,lookout,portGate}=m;
 for(const point of [landing,brass,cork,coil,shoal,hamper,portGate]){
  assert.ok(reach(point.x,point.z,1.33,0),'Walk to '+JSON.stringify(point))
 }
 for(const point of m.portSpots){
  const cat=new m.Cat(0,point.x,point.z+1,1,null,new m.T.Scene());
  cat.attention=m.interest(cat,[point]);
  assert.equal(cat.attention,point);
  cat.animate(.031,.39,false,false);cat.root.updateMatrixWorld();
  cat.root.traverse(piece=>assert.ok(piece.matrixWorld.elements.every(Number.isFinite),point.action+' matrix'))
 }
 assert.ok(onLand(-41.9,-10,.38)&&!onLand(-44,-10,0),'Keep the inlet open');
 assert.ok(m.roofChoices(m.trellises.find(p=>p.net).bottom).label.includes('net'));
 assert.ok(Math.abs(lookout.y-m.floorAt(lookout.x,lookout.z,20,.22))<.02);
 const S={hour:8,day:2,port:m.newPort(),cat:{x:-40.47,y:0,z:-11},yaw:0};
 const porter=m.neighboursOut()[0];
 const check=(x,z,r,role)=>{
  const b=blocks.find(b=>b.bottom<=1.23&&b.top>.14&&inside(b,x,z,r));
  assert.ok(!b&&onLand(x,z,Math.min(r,.4)),role+' at '+x+', '+z)
 };
 m.syncExpress(S);assert.ok(m.aboard(S));
 assert.ok(!m.canRide(S));
 const dt=1/60;
 let arrivals=0;
 for(let i=0;i<2300;i++){
  const event=m.runExpress(S,dt),cart=S.port.cart;
  if(event.done){arrivals++;m.leaveCart(S)}
  const {x,z,angle:a}=cart,s=Math.sin(a),c=Math.cos(a);
  check(x,z,.875,'Cart');
  for(const u of [-.74,.74])for(const w of [-1,0,1.29])check(x+s*w+c*u,z+c*w-s*u,.031,'Corner');
  for(const k of [-1,1])check(x+c*k,z-s*k,.055,'Wheel');
  m.movePorter(porter,S,dt);
  check(porter.x,porter.z,.4,'Porter');
  const q=m.dismount(cart);
  check(q.x,q.z,.343,'Landing');
  assert.ok(Math.hypot(q.x-x,q.z-z)>=1.2,'Safe jump')
 }
 assert.equal(arrivals,1);assert.equal(S.port.cart.elapsed,-1);
 assert.equal(S.port.rode,S.day);assert.ok(m.activeDelivery(S));assert.equal(S.cat.inBasket,false);
 S.hour=20.55;m.syncExpress(S);assert.ok(!m.canRide(S)&&!m.activeDelivery(S));
 S.hour=8.17;S.day++;m.syncExpress(S);
 S.hour=8.184;assert.ok(m.runExpress(S,dt).bell);
 S.hour=8.6;m.runExpress(S,dt);assert.ok(S.port.cart.moving);
 S.hour=9.1;S.still=true;m.syncExpress(S);
 const t=S.port.cart.elapsed;
 m.runExpress(S,dt);assert.equal(S.port.cart.elapsed,t);
 assert.ok(m.aboard(S)&&S.port.ride.back);
 let back=false;
 for(let i=0;i<1100;i++)if(m.runExpress(S,dt).done){back=true;m.leaveCart(S);break}
 assert.ok(back);assert.equal(S.port.cart.f,0);
 S.hour=16;m.syncExpress(S);assert.ok(m.aboard(S));
 for(let i=0;i<450;i++)m.runExpress(S,dt);
 assert.ok(S.port.cart.f>.25&&S.port.cart.f<.75);
 const q=m.leaveCart(S);check(q.x,q.z,.343,'Early exit');
 assert.equal(S.port.ride,null);assert.equal(S.cat.inBasket,false);
 assert.equal(S.port.rode,S.day-1,'An early exit is not a delivery');
 console.log('Pescatori, 2,300 cart and landing checks, porter, clock, early exit and return passage passed.')
 checkFriends(m);checkBoats(m);checkCatch(m);checkStreets(m)
}

function checkFriends(m){
 const dt=1/60;
 const cases=[[1,11,-43.35,-1.12],[3,8.45,-40.01,-12.76],[4,20,-42.84,-7.13],[5,17,1.4,5.85]];
 for(const [id,hour,x,z] of cases){
  const c={id},calls=[],S={time:1,hour,day:2,port:m.newPort(),friends:new Set(),cat:{x,z,y:0,speed:0}};
  const step=()=>{
   S.time+=dt;c.speed=0;
   if(!m.portFriends(c,S,dt,(who,line)=>calls.push(line)))m.updateRoutine(c,S,dt)
  };
  m.placeForHour(c,hour);
  let played=false;
  for(let j=0;j<360;j++){
   step();
   played||=id===1&&c.pat>.1&&S.port.float===1||id===3&&c.hop>.1||id===4&&c.climb>.8||id===5&&c.eating>.8;
   assert.ok(Number.isFinite(c.x+c.y+c.z+c.yaw))
  }
  assert.ok(played,'Encounter for '+id);assert.equal(calls.length,1);
  if(id===4){
   assert.ok(c.parked&&Math.abs(c.y-m.lookout.y)<.01);
   Object.assign(S.cat,m.lookout,{sleeping:true});step();assert.ok(c.sleeping)
  }
  S.cat={x:21,z:19,y:0};S.hour=22;
  for(let j=0;j<3500;j++)step();
  const dest=m.plan(id,22);
  assert.ok(Math.hypot(c.x-dest.x,c.z-dest.z)<.08,'Return from Pescatori '+id);
  assert.ok(!c.climb&&!c.route&&!c.eating)
 }
 console.log('Luna’s invitation, Pip’s landing, Fig’s climb and shared nap, Sunny’s snack and returns passed.')
}
function checkBoats(m){
 let furthest=0;
 for(let minute=0;minute<1440;minute++){
  const p=m.boatPositions(minute/60);
  assert.ok(!m.onLand(p.x,p.z,0));
  assert.ok(!m.onLand(-39.08-16.78*p.second,-17.64-13.19*p.second,0));
  furthest=Math.max(furthest,p.out)
 }
 assert.equal(furthest,1);
 assert.ok(m.boatPositions(8.2).out===0&&m.boatPositions(16.66).out===0)
}
function checkCatch(m){
 const S={day:1,hour:7,cat:{x:0,y:0,z:8},port:m.newPort()},people=m.createPeople(),p=people[1];
 m.movePeople(people,S,0);
 let arrived=false,returned=false;
 for(let j=0;j<6000;j++){
  const oldX=p.x,oldZ=p.z;
  S.hour+=1/1800;m.movePeople(people,S,1/60);
  assert.ok(Math.hypot(oldX-p.x,oldZ-p.z)<.04,'Nico must walk to and from the inlet');
  if(p.wharf&&p.x< -44&&p.work>.95)arrived=true;
  if(arrived&&!p.wharf&&p.x> -24)returned=true
 }
 assert.ok(arrived&&returned,'Fish shift');
 console.log('Two sailing schedules and continuous walk from pier to landing and back passed.')
}

function checkStreets(m){
 const S={cat:{x:0,y:0,z:10},walkers:m.neighboursOut(),port:m.newPort()};
 const stops=[new Set(),new Set()];
 for(let tick=0;tick<5760;tick++){
  S.hour=6+tick/360;m.promenade(S,1/12);
  for(const p of S.walkers.slice(1)){
   if(!p.active)continue;
   if(p.before)assert.ok(Math.hypot(p.x-p.before.x,p.z-p.before.z)<.135,'Continuous street walk');
   p.before={x:p.x,z:p.z};
   assert.ok(m.onLand(p.x,p.z,.32));
   assert.ok(!m.nearbyBlocks(p.x,p.z,.38).some(b=>b.top>p.y+.108&&b.bottom<2.86+p.y&&m.inside(b,p.x,p.z,.35)),
    p.role+' meets a wall at '+p.x+', '+p.z);
   if(p.chat||p.z>38||p.x< -34)stops[p.id-5].add(p.chat?'chat':p.z>38?'cove':'harbour')
  }
 }
 for(const visits of stops)assert.deepEqual(visits,new Set(['chat','cove','harbour']));
 console.log('Both market walks, noon conversation and beach visits passed.')
}
