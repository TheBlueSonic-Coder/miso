import assert from 'node:assert/strict';

// Follow the exact route out of the piazza and round the headland in both
// directions, traversing both seams with the actual player and friend radii.
export const beachLoop=[
 [[0,9],[0,27.9],[0.8,29.9],[6,30.05],[9.74,30.8],[11.7,31.7],[12.4,33],[12.4,39.57]],
 [[12.4,39.57],[12.4,42.4],[13.5,44.3],[16.8,45.4],[21,45],[25,44.5],[31,45],[34.8,43.6],[36.9,40.3],[36.9,36],[36.4,32.6],[36.5,29.25],[35.5,27.2],[33.59,26.3]],
 [[33.59,26.3],[24.3,26.36],[17,26.45],[13,26.4],[12.35,25.7],[12.37,16.04],[11.28,15.22],[4,15.12],[1.72,14.32],[0.99,11.2],[0,9]]
].flat();
export function checkBeach(m){
 const {inCove,terrain,shoreDistance,waterReach,beachLand,move,onLand,blocks,inside,
  floorAt,walkPath,walkingMap,startTrail,walkTrail}=m;
 const dt=1/60;
 let area=0;
 for(let x=6;x<46;x+=.25)for(let z=21;z<55;z+=.25){
  if(!inCove(x,z)||!onLand(x,z,.324))continue;
  area+=1/16;
  assert.ok(shoreDistance(x,z)>=.864&&terrain(x,z)>=-.76);
  assert.ok(beachLand(x,z,.324))
 }
 console.log('Cove area inside the player boundary',area);
 assert.ok(area>322&&area<535);
 assert.equal(onLand(26,50),false);
 assert.equal(onLand(34.1,19),false);
 assert.equal(onLand(46,33),false);
 for(const path of [beachLoop,[...beachLoop].reverse()]){
  const player={id:0,x:0,z:9,y:0,speed:3.96,yaw:0,vy:0};
  const companion={...player,id:5,x:1.3,z:9.4};
  startTrail(companion,player);
  for(const [x,z] of path){
   const n=Math.ceil(Math.hypot(x-player.x,z-player.z)/(.066)),dx=(x-player.x)/n,dz=(z-player.z)/n;
   player.yaw=Math.atan2(-dx,-dz);
   for(let i=0;i<n;i++){
    const last=player.y;
    move(player,dx,dz,.324,1.19);
    player.y=floorAt(player.x,player.z,player.y,.324);
    assert.ok(Math.abs(last-player.y)<.115,'Ledge '+[player.x,player.z,last,player.y]);
    walkTrail(companion,player,dt,false);
    if(inCove(companion.x,companion.z)){
     const {x,z,y}=companion;
     assert.ok(Math.abs(y-terrain(x,z))<.106,'Grounded companion');
     assert.ok(onLand(x,z,.32)&&!blocks.some(b=>b.bottom<y+1&&b.top>y+.1&&inside(b,x,z,.319)),'Blocked friend '+[x,z])
    }
   }
   assert.ok(Math.hypot(player.x-x,player.z-z)<.01,'Blocked route '+[player.x,player.z]+' -> '+[x,z])
  }
 }
 const streets=walkingMap();
 for(const [x,z] of [[12.4,45],[23,47.32],[37,39],[39.22,34.6],[34.62,46.44]]){
  const actor={x,z,y:terrain(x,z),yaw:0};
  const target={x:9.74,z:30.8};
  actor.path=streets.path(actor,target);
  assert.ok(actor.path.length);
  for(let k=0;k<2100&&actor.path.length;k++)walkPath(actor,dt,2.28);
  assert.ok(Math.hypot(actor.x-target.x,actor.z-target.z)<.05&&actor.y===0,'Return to the park '+[x,z]+' via '+[actor.x,actor.z])
 }
 for(const [x,z] of [[25.1,47.44],[40.51,36.2],[11.42,46]]){
  const wash=Array.from({length:360},(_,i)=>waterReach(x,z,i*dt));
  assert.ok(Math.min(...wash)<.57&&Math.max(...wash)>1.55)
 }
 const print={x:25,z:47.5,d:1.15,end:12};
 for(let i=0;i<300;i++)m.printLife(print,i*dt);
 assert.ok(print.wiped!=null&&m.printLife(print,5)===0,'Foam removes a wet track');
 const dry={x:18,z:45,d:4.3,end:10};
 assert.equal(m.printLife(dry,4),1);assert.equal(m.printLife(dry,10),0);
 assert.equal(m.looseSand({x:26.53,y:-.36,z:43.12}),false);
 assert.equal(m.looseSand({x:24.6,y:-.36,z:44.2}),true);
 console.log('Two-way beach walk, companion clearance, return paths and changing tide passed.')
}
