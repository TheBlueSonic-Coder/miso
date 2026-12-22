import assert from 'node:assert/strict';

export function checkPort(m,reach){
 const {blocks,inside,onLand,landing,brass,cork,coil,shoal,hamper,lookout,portGate}=m;
 checkLand(m);checkDepartures(m);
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
 const stall={...m.cartPoint(1),f:1,turn:0},ines={x:-19.36,z:3.48,y:0,active:true};
 const clearSide=m.dismount(stall,null,[ines]);
 assert.ok(clearSide.z>stall.z&&Math.hypot(clearSide.x-ines.x,clearSide.z-ines.z)>2);
 const otherSide=m.dismount(stall,null,[{...clearSide,active:true}]);
 assert.ok(Math.hypot(clearSide.x-otherSide.x,clearSide.z-otherSide.z)>1.4);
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
 checkFriends(m);checkVisits(m);checkBoats(m);checkCatch(m);checkStreets(m);checkFruit(m);checkSound(m);checkCartCamera(m)
}

function checkLand({zones,beachLand,onLand}){
 // Compare the joined coastline to the pre-inlet shoreline with the
 // same body clearance. The cliff join must never cut away an old path.
 const r=.324;
 let before=0,after=0;
 for(let x=-52;x<46;x+=.25)for(let z=-27;z<55;z+=.25){
  const old=zones.some(([a,b,u,v])=>x>=a+r&&x<=b-r&&z>=u+r&&z<=v-r)||beachLand(x,z,r);
  const now=onLand(x,z,r);
  if(old){before++;assert.ok(now,'Lost C9 land at '+x+', '+z)}
  if(now)after++
 }
 assert.ok(after-before>300*16,'Fishing quarter area');
 console.log('Land before buildings at 0.25 spacing',before/16,'to',after/16,'gain',(after-before)/16)
}

function checkDepartures(m){
 // No manual boarding or clock skips. A clock threshold may fall on
 // either side of a frame, including on a slower phone.
 for(const hz of [15,30,60]){
  const S={day:3,hour:7,cat:{x:0,y:0,z:9},port:m.newPort()},arrivals=[],starts=[];
  const dt=1/hz,step=dt*24/m.dayLength;
  m.syncExpress(S);
  while(S.hour<20.1){
   const waiting=S.port.cart.elapsed<0;
   S.hour+=step;
   const event=m.runExpress(S,dt);
   if(waiting&&S.port.cart.moving)starts.push(S.hour);
   if(event.arrived){
    arrivals.push(S.hour);
    assert.ok(m.activeDelivery(S));
    assert.equal(S.port.rode,0,'A scheduled delivery needs no rider')
   }
  }
  assert.equal(starts.length,2);assert.equal(arrivals.length,2);
  [8.6,17.05].forEach((h,i)=>{
   assert.ok(Math.abs(starts[i]-h)<=step+.000001);
   assert.ok(Math.abs((arrivals[i]-starts[i])*m.dayLength/24-m.crossing)<=dt+.000001)
  });
  assert.ok(!m.activeDelivery(S)&&!m.canRide(S));
  assert.equal(S.port.cart.elapsed,-1)
 }
 console.log('Two unassisted deliveries and closing time passed at 15, 30 and 60 steps per second.')
}

function checkCartCamera(m){
 const f=Math.cos(.415),dy=Math.sin(.415);
 let closest=6,exits=0;
 const porter=m.neighboursOut()[0];
 const open=(x,z,r)=>!m.nearbyBlocks(x,z,r).some(b=>b.top>.05&&b.bottom<1.79&&m.inside(b,x,z,r));
 for(const back of [false,true]){
  const start=back?m.cartPoint(1):m.landing;
  const S={hour:back?9.1:8,day:1,cat:{...start,y:0,yaw:1.81},port:m.newPort(),yaw:back?-.127:1.81};
  m.syncExpress(S);assert.ok(m.aboard(S));
  for(let i=0;i<1100;i++){
   if(m.runExpress(S,1/60).done)break;
   const d=m.viewDistance(S.cat,S.cat.y+1.27,Math.sin(S.yaw)*f,dy,Math.cos(S.yaw)*f,5.98,true);
   closest=Math.min(d,closest);
   assert.ok(d>2.94,'Abrupt cart zoom at '+S.port.cart.f)
   // Check the whole jump at each possible departure frame. The old
   // walking-radius check let a cat land with its head inside a cottage.
   m.movePorter(porter,S,1/60);
   const target=m.dismount(S.port.cart,null,[porter],S);
   const cat={...S.cat};
   m.startRoute(cat,{kind:'leap',point:{...S.cat},target,alight:true});
   cat.route.arc=1.08;
   const step=cat.route.duration/10+.000001;
   for(let j=0;j<10;j++){
    m.updateRoute(cat,step);
    assert.ok(open(cat.x,cat.z,.39),'Body on cart exit '+i);
    assert.ok(open(cat.x-.66*Math.sin(cat.yaw),cat.z-.66*Math.cos(cat.yaw),.42),'Head on cart exit '+i)
   }
   assert.ok(!cat.route&&cat.y===0&&open(cat.x,cat.z,.74));
   assert.ok(open(cat.x-.8*Math.sin(cat.yaw),cat.z-.8*Math.cos(cat.yaw),.8),'Turn before landing');
   assert.ok(m.viewDistance(cat,1.27,Math.sin(S.yaw)*f,dy,Math.cos(S.yaw)*f,5.54)>1.85,'Exit view '+i);
   exits++
  }
  m.leaveCart(S);
  S.hour=8;m.syncExpress(S);m.aboard(S);
  S.yaw=1.142;
  for(let i=0;i<100;i++)m.runExpress(S,1/60);
  assert.equal(S.yaw,1.142,'Respect manual orbit')
 }
 console.log('Cart camera at 60 samples per second, both directions and manual control passed. Closest view',closest.toFixed(2))
 console.log(exits,'timed hops off passed with body, head and view clearance.')
}

function checkVisits(m){
 // Walk all the way from the preceding landmark with a spectator close.
 const cases=[[3,8,-41.04,-12],[1,9,-42.13,-3.43],[4,18,-42.99,-6.48],[5,15,1.4,5.85]];
 for(const [id,hour,x,z] of cases){
  const S={hour,day:2,time:0,port:m.newPort(),cat:{x,y:0,z,speed:0},friends:new Set([id])};
  const c={id},dt=1/60;
  m.placeForHour(c,hour);
  let seen=false;
  for(let j=0;j<(id===3?1800:4920)&&!seen;j++){
   S.hour+=dt/30;S.time+=dt;c.speed=0;
   if(!m.portFriends(c,S,dt,()=>{seen=true}))m.updateRoutine(c,S,dt)
  }
  assert.ok(seen,'Arrive at the activity without stopping early for a greeting '+id)
 }
 console.log('Four continuous visits with a familiar player waiting nearby passed.')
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
 let arrived=false,returned=false,haul=false;
 for(let j=0;j<6000;j++){
  const oldX=p.x,oldZ=p.z;
  S.hour+=1/1800;m.movePeople(people,S,1/60);
  assert.ok(Math.hypot(oldX-p.x,oldZ-p.z)<.04,'Nico must walk to and from the inlet');
  if(p.wharf&&p.x< -44&&p.work>.95)arrived=true;
  if(arrived&&p.duty?.pose==='haul')haul=true;
  if(arrived&&!p.wharf&&p.x> -24)returned=true
 }
 assert.ok(arrived&&returned&&haul,'Fish shift');
 for(const [hour,day,pose] of [[8.85,1,'unload'],[8.85,2,'paint'],[16.56,3,'haul']]){
  Object.assign(S,{hour,day});m.movePeople(people,S,0);
  assert.equal(p.duty.pose,pose)
 }
 console.log('Two sailing schedules and continuous walk from pier to landing and back passed.')
}

function checkStreets(m){
 const S={cat:{x:0,y:0,z:10},walkers:m.neighboursOut(),port:m.newPort()};
 const stops=[new Set(),new Set()];
 for(let tick=0;tick<5760;tick++){
  S.hour=6+tick/360;m.promenade(S,1/12);
  for(const p of S.walkers.slice(1)){
   if(!p.active)continue;
   if(p.role==='baker'&&S.hour>=20&&S.hour<=20.1)
    assert.ok(Math.hypot(p.x,p.z-9)>4,'Keep the sunset portrait clear');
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

function checkFruit(m){
 const ines={x:-21,z:6.6,angle:Math.PI/2,active:true};
 const S={cat:{x:-18.3,y:0,z:6.66,speed:0},hour:9,day:1,port:m.newPort(),people:[null,null,ines]};
 const lines=[],sounds=[],o=m.orangeGame(S,(p,line)=>lines.push(line),s=>sounds.push(s));
 const run=n=>{while(n--)o.step(1/60)};
 S.port.ride={};run(121);assert.equal(o.prompt,null);assert.ok(!ines.dropped);
 S.port.ride=null;run(220);
 assert.ok(ines.dropped&&o.prompt?.action==='orange');
 const fruit=o.prompt;
 o.bat();assert.equal(o.prompt,null);run(39);
 assert.ok(fruit.y>=0&&Math.hypot(fruit.vx,fruit.vz)>.9);
 assert.ok(sounds.includes('boop')&&lines.length===2);
 run(2600);assert.ok(!ines.dropped&&!o.prompt);assert.equal(lines.length,2);
 S.day++;run(155);assert.ok(ines.dropped);assert.equal(lines.length,3);
 o.reset();assert.ok(!ines.dropped&&!o.prompt)
}
function checkSound(m){
 const cat={x:1,y:0,z:0},walk={x:2,y:0,z:0,active:true,speed:.9};
 const S={cat,hour:11.99,port:m.newPort(),sound:true,time:0,cast:[walk,walk],customers:[{active:true,sit:1}],insideCafe:false};
 const heard=[],step=()=>m.townSound(S,1/60,s=>heard.push(s));
 step();S.hour=12;step();step();
 assert.deepEqual(heard,['foot','church']);
 S.hour=18;S.cast=[];
 for(let i=0;i<140;i++)step();
 assert.deepEqual(heard,['foot','church','china']);
 S.sound=false;S.hour=7.99;step();S.hour=8;step();S.sound=true;step();
 assert.equal(heard.length,3);
 Object.assign(cat,{x:-42,z:-12});S.port.cart.speed=1;
 for(let i=0;i<105;i++)step();
 assert.ok(heard.includes('creak')&&heard.includes('axle'));
 assert.ok(m.harbourWaves(cat.x,cat.z)>m.harbourWaves(0,0));
 console.log('Daily orange, muted sound, single church chime, café, footsteps and harbour passed.')
}
