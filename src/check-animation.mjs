import assert from 'node:assert/strict';

export function checkAnimation(game){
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
