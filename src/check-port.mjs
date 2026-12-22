import assert from 'node:assert/strict';

export function checkPort(m,reach){
 const {blocks,inside,onLand,landing,brass,cork,coil,shoal,hamper,lookout,portGate}=m;
 for(const point of [landing,brass,cork,coil,shoal,hamper,portGate]){
  assert.ok(reach(point.x,point.z,1.33,0),'Walk to '+JSON.stringify(point))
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
}
