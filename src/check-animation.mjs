import assert from 'node:assert/strict';

// Check the rendered paw, including the toes. A test of the wrist alone
// misses the case where the pads come out through the forehead.
function checkWash({Cat,T,defaults,v}){
 const inv=new T.Matrix4(),toHead=new T.Matrix4(),point=v(),tip=v();
 for(const build of [0,1,2])for(const stopped of [false,true]){
  const cat=new Cat(0,0,0,1,{...defaults,build},new T.Scene());
  const {paw,lower}=cat.legs.find(l=>l.a===1&&l.b===-1);
  const rate=stopped?48:60,dt=1/rate;
  const touches=[false,false],strokes=[false,false];
  for(let i=1;i<=rate*4.2;i++){
   const t=i*dt,round=t<2?0:1;
   cat.trick=t<3.78?'wash':'';
   cat.trickTime=t;
   cat.animate(dt,t,stopped);cat.root.updateMatrixWorld();
   inv.copy(cat.head.matrixWorld).invert();
   tip.set(0,-1,0).applyMatrix4(cat.tongue.matrixWorld).applyMatrix4(inv);
   let gap=Infinity,lip=Infinity;
   for(const m of [...paw.children,lower]){
    toHead.multiplyMatrices(inv,m.matrixWorld);
    const p=m.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
     point.fromBufferAttribute(p,j).applyMatrix4(toHead);
     // Approximate the cheek surface in head space. Allow a little
     // compression as the back of the paw touches the soft clay.
     const x=point.x/.654,y=point.y/.526,z=point.z/.52;
     gap=Math.min(gap,x*x+y*y+z*z);
     if(m!==lower&&cat.jaw.scale.y>.85)lip=Math.min(lip,point.distanceToSquared(tip))
    }
   }
   assert.ok(gap>.94**2,'Wash crossed the face at '+t);
   // The forearm is a scaled unit sphere. Keep even the whisker tips
   // outside it when the elbow swings across the side of the face.
   const arm=toHead.copy(lower.matrixWorld).invert();
   for(const whisker of cat.washWhiskers.children){
    const p=whisker.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
     point.fromBufferAttribute(p,j).applyMatrix4(whisker.matrixWorld).applyMatrix4(arm);
     assert.ok(point.lengthSq()>1,'Whisker through the forearm at '+t)
    }
   }
   if(lip<.045**2)touches[round]=true;
   const centre=point.setFromMatrixPosition(paw.matrixWorld).applyMatrix4(inv);
   if(centre.x>.48&&centre.y>-.09&&gap<1.04**2)strokes[round]=true;
   for(const leg of cat.legs)if(leg.paw!==paw||t>4.08){
    assert.ok(Math.abs(leg.paw.matrixWorld.elements[13]/cat.bodySize-.112)<.002,'Unplanted wash paw')
   }
  }
  assert.ok(touches.every(Boolean)&&strokes.every(Boolean),'Both washes must reach the tongue and cheek');
  assert.equal(cat.tongue.rotation.x,0);
  assert.ok(cat.washWhiskers.rotation.y===0);
  cat.autoTrick='wash';
  for(let i=1;i<=14;i++)cat.animate(.1,5+i*.1,stopped);
  assert.equal(cat.wash,1);
  cat.speed=3.9;cat.autoTrick='';
  for(let i=1;i<=6;i++)cat.animate(.05,6.4+i*.05,stopped);
  assert.equal(cat.wash,0,'Walking should release the raised paw')
 }
 console.log('Both wash strokes reached the tongue and cheek for all three builds in Smooth and Stop motion.')
}

function checkPetal({Cat,T,defaults,fallingPetal}){
 for(const stopped of [false,true])for(const rate of [15,30,60]){
  const cat=new Cat(0,0,9,1,defaults,new T.Scene());
  const drift=fallingPetal();
  const positions=new Set();
  cat.trick='sit';cat.yaw=Math.PI;
  let heard=false,blinked=false,landed=false,watched=false;
  for(let i=0;i<=rate*10;i++){
   const t=i/rate,dt=1/rate;
   cat.petal=drift.tick(cat,dt,t,stopped);cat.attention=cat.petal?.point;
   cat.animate(dt,t,stopped);
   if(!cat.petal)continue;
   const {point,ear,blink,fall}=cat.petal;
   positions.add(point.y);
   assert.ok(point.y>=.032&&point.y<=3.5);
   assert.ok(cat.trick==='sit'&&cat.x===0&&cat.z===9,'Petal moved the player');
   if(Math.abs(ear)>.67)heard=true;
   if(Math.abs(cat.lookYaw)>.37&&cat.lookPitch>.15)watched=true;
   if(fall===1){
    assert.ok(Math.hypot(point.x,point.z-9)<1.56);
    assert.ok(cat.lookPitch<-.14);
    landed=true
   }
   if(blink>.79){assert.ok(landed&&cat.eyes.every(e=>e.lid.visible));blinked=true}
  }
  assert.ok(heard&&landed&&blinked&&watched&&!drift.wind.visible,'Missing a petal pose at '+rate);
  assert.ok(stopped?positions.size<=36:positions.size>38);
  for(const action of [{speed:3.8},{trick:'wash'},{hiding:true},{y:7},{sleeping:true}]){
   const air=fallingPetal();
   const a={x:0,y:0,z:9,yaw:Math.PI,speed:0,vy:0,trick:'sit'};
   assert.ok(air.tick(a,4,4,stopped));
   assert.equal(air.tick({...a,...action},.1,4.1,stopped),null);
   assert.equal(air.tick(a,.1,4.2,stopped,true),null);
   assert.ok(!air.wind.visible)
  }
 }
 console.log('Petals, listening, landing, slow blink and interruptions passed in both timings.')
}

export function checkAnimation(game){
 checkPetal(game);
 checkWash(game);
 const {Cat,T,defaults,readMotion,toggleMotion,poseTime,animationKey,blinkPose}=game;
 assert.equal(readMotion(),false);
 assert.equal(toggleMotion({stopMotion:false}),false,'Missing storage should be harmless');
 assert.notEqual(animationKey,game.focusKey);
 assert.notEqual(animationKey,game.storageKey);
 for(const rate of [15,20,24,30,60,90,120]){
  const times=Array.from({length:rate},(_,i)=>i/rate);
  assert.equal(new Set(times.map(t=>poseTime(t,true))).size,12);
  assert.deepEqual(times.map(t=>poseTime(t,false)),times)
 }
 assert.equal(blinkPose(2/12,0),1);
 assert.equal(blinkPose(4/12,0),.27);
 assert.equal(poseTime(3.5,true),3.5);
 assert.ok(poseTime(.082,true,1)!==poseTime(.082,true,0));
 const hero=()=>new Cat(0,0,9,1,defaults,new T.Scene());
 const dressed=hero();
 for(const wear of [0,1,2,3,4,0]){
  dressed.style({...defaults,wear});
  assert.equal(dressed.knot.visible,wear===0);
  assert.ok(dressed.charm.parent===(wear===0?dressed.neck:dressed.torso));
  if(wear===0)assert.ok(dressed.charm.position.distanceTo(dressed.knot.position)<.12)
 }
 for(const build of [0,1,2])for(const step of [true,false]){
  const a=new Cat(0,0,9,1,{...defaults,build},new T.Scene());
  for(const key of ['loaf','belly','crab','rub','dab','shake','peek','bump','pounce','chatter','sniff','bow','window','knead','blink']){
   for(let i=0;i<74;i++){
    a.trick=i<55?key:'';a.speed=i<55?0:3.96;a.trickTime=i/30;
    a.animate(1/30,i/30,step);a.root.updateMatrixWorld(true);
    for(const joint of [a.torso,a.head,...a.legs.map(l=>l.paw),...a.ears]){
     if(!joint.matrixWorld.elements.every(Number.isFinite))assert.fail(key+' lost a joint at '+i)
    }
   }
  }
 }
 console.log('Fifteen behaviours and interruptions kept all paws, ears and heads finite in every build and animation mode.');
 const held=hero(),smooth=hero(),angles=new Set(),roots=new Set(),smoothEyes=new Set();
 const tip=cat=>{
  const p=cat.tail.mesh.geometry.attributes.position;
  return p.getX(p.count-1)
 };
 for(let i=0;i<60;i++){
  const t=i/60;
  for(const a of [held,smooth]){
   Object.assign(a,{speed:3.96,yaw:t*.47,z:9-t*3.96});
   a.animate(1/60,t,a===held);a.root.updateMatrixWorld(true)
  }
  angles.add(held.head.rotation.z);smoothEyes.add(smooth.head.rotation.z);
  roots.add(held.root.position.z);
  assert.ok(held.root.matrixWorld.equals(smooth.root.matrixWorld),'Stepping changed travel');
  for(let leg=0;leg<4;leg++){
   assert.ok(held.legs[leg].paw.matrixWorld.equals(smooth.legs[leg].paw.matrixWorld),'Walking paws stepped')
  }
  if(i%5===0){
   held.lastTip=tip(held);held.earY=held.ears[0].rotation.y;held.lid=held.eyes[0].lid.visible
  }
  assert.equal(tip(held),held.lastTip);assert.equal(held.ears[0].rotation.y,held.earY);
  assert.equal(held.eyes[0].lid.visible,held.lid)
 }
 assert.equal(angles.size,12);assert.equal(smoothEyes.size,60);assert.equal(roots.size,60);
 for(let i=0;i<48;i++){
  const t=i/60;
  for(const a of [held,smooth]){
   a.y=7.92*t-9.9*t*t;a.vy=7.92-19.8*t;
   a.animate(1/60,1+t,a===held);a.root.updateMatrixWorld(true)
  }
  assert.equal(held.root.position.y,smooth.root.position.y);
  assert.equal(held.pawsDown,smooth.pawsDown)
 }
 const friend=new Cat(1,0,9,1,defaults,new T.Scene());
 const bend=friend.tail.mesh.geometry.attributes.position;
 const version=bend.version;
 friend.happy=.75;friend.speed=2;
 friend.animate(.05,1,true,true);
 assert.equal(bend.version,version,'Offscreen tail still updated');
 assert.ok(friend.happy<.75&&friend.step>0,'Offscreen clocks must advance');
 friend.z=-9;friend.animate(.01,1.01,true,true);
 assert.ok(bend.version>version,'Returning cat lost its first pose');
 const last=held.head.rotation.z;
 held.animate(.01,1.802,false);
 assert.notEqual(held.head.rotation.z,last,'Switching to smooth should release the held frame');
 console.log('Twelve expressive poses per second at seven refresh rates, smooth steps, jumps and immediate switching passed.')
}
