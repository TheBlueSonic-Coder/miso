import assert from 'node:assert/strict';


// Exercise prompts and the same timed actions as the browser. No DOM,
// save writes or dependency on a particular rendering cadence.
export function checkBeachActions(m){
 const {terrain,beachPlay,shellBeds,rockPools,towels,dinghy,pail,castle,onLand,waterReach}=m;
 const cat={id:0,x:0,y:0,z:0,vy:0,speed:0,yaw:0};
 const S={hour:12,day:1,time:0,cat,yaw:Math.PI,pitch:.22,zoom:5.24};
 const reactions=[],spots=[],fx=()=>{};
 const beach=beachPlay(S,{sound:s=>reactions.push(s),tracks:{step:fx,draw:fx,clear:fx,puff:fx},toast:fx,say:fx,burst:fx,rest:p=>spots.push(p),together:fx});
 function play(x,z,verb,hz=60,cut=null){
  Object.assign(cat,{x,z,y:terrain(x,z),speed:0,vy:0,yaw:Math.PI});
  const offer=beach.prompt();
  assert.equal(offer?.verb,verb,'Prompt at '+[x,z]);
  beach.start(offer);
  const dt=1/hz;
  for(let j=0;j<8*hz&&beach.active;j++){
   beach.advance(dt);S.time+=dt;
   if(j===cut)beach.cancel();
   const shot=beach.frame(dt,false);
   assert.ok(Number.isFinite(cat.x+cat.z+cat.y+cat.yaw+shot.yaw+shot.pitch));
   assert.ok(onLand(cat.x,cat.z,.324),'Stepped into deep water during '+verb)
  }
  assert.ok(!beach.active&&!cat.seaside&&!cat.trick,'Interrupted '+verb)
 }
 for(const [x,z] of shellBeds)play(x,z-.77,'shell');
 assert.equal(beach.count,5);assert.equal(reactions.filter(k=>k==='win').length,1);
 play(13.24,47.16,'bat',30);assert.equal(beach.count,5);
 play(pail.x,pail.z-1.11,'bucket');play(castle.x,castle.z-1.24,'castle');
 for(const [x,z,r] of rockPools)play(x,z-.72*r-.69,'pool',30);
 for(const [x,z] of towels)play(x,z+.15,'towel');
 play(dinghy.x,dinghy.z+1.81,'boat',30);
 assert.equal(spots.length,6);
 for(const p of spots)assert.ok(onLand(p.x,p.z,.34)&&p.y===terrain(p.x,p.z));
 for(const hz of [24,30,60,120]){
  for(const cut of [2,14,null]){
   reactions.length=0;
   play(27.84,47.17,'tide',hz,cut);
   assert.equal(reactions.includes('splash'),cut===null)
  }
 }
 play(20.33,44.98,'gull');
 S.day++;beach.step(.01,S.time);assert.equal(beach.count,0);
 assert.ok(waterReach(cat.x,cat.z,S.time)<2);
 console.log('All five shells, once-only reward, play props, water and pool reactions, towels, shelter and interruption passed.')
}

// Follow the exact route out of the piazza and round the headland in both
// directions, traversing both seams with the actual player and friend radii.
export const beachLoop=[
 [[0,9],[0,27.9],[0.8,29.9],[6,30.05],[9.74,30.8],[11.7,31.7],[12.4,33],[12.4,39.57]],
 [[12.4,39.57],[12.4,42.4],[13.5,44.3],[16.8,45.4],[21,45],[25,44.5],[31,45],[34.8,43.6],[36.9,40.3],[36.9,36],[36.4,32.6],[36.5,29.25],[35.5,27.2],[33.59,26.3]],
 [[33.59,26.3],[24.3,26.36],[17,26.45],[13,26.4],[12.35,25.7],[12.37,16.04],[11.28,15.22],[4,15.12],[1.72,14.32],[0.99,11.2],[0,9]]
].flat();
// The full day is short enough to walk at a sample every six frames.
// Check arrival, departure and schedule skips with the actual scene solids.
export function checkBeachDay(m,visitors){
 const {placeForHour,guideToCove,visitBeach,dayLength,onLand,terrain,blocks,inside}=m;
 const hero={x:20,y:-.36,z:44.2},S={cat:hero,hour:5,time:0,day:1,still:false};
 const hits=new Map(),nearby=new Map(),seen=new Set(),live=()=>visitors.filter(p=>p.active);
 for(let frame=0;frame<dayLength*10;frame++){
  S.time=frame/10;S.hour=S.time/dayLength*24;visitBeach(visitors,S,.1);
  for(const p of live()){
   seen.add(p.index);
   assert.ok(Number.isFinite(p.angle+p.speed+p.step+p.y)&&onLand(p.x,p.z,.22),p.role+' on dry land at '+[p.x,p.z]);
   assert.equal(p.y,terrain(p.x,p.z));
   for(const b of blocks){
    if(b.bottom>=p.y+1.67||b.top<=p.y+.08||!inside(b,p.x,p.z,.22))continue;
    const key=[p.role,b.kind,b.x,b.z].join(' ');
    if(!hits.has(key))hits.set(key,[p.x,p.z].map(n=>n.toFixed(2)))
   }
   for(const peer of live())if(peer.index>p.index){
    const d=Math.hypot(peer.x-p.x,peer.z-p.z),key=p.role+' '+peer.role;
    if(d<.619&&d<(nearby.get(key)?.[0]??1))nearby.set(key,[d,p.x,p.z].map(n=>n.toFixed(2)))
   }
  }
 }
 assert.equal(seen.size,visitors.length);
 assert.deepEqual([[...hits],[...nearby]],[[],[]],'Beach visitor clearance '+JSON.stringify([[...hits],[...nearby]]));
 for(const [hour,expected] of [[8,'mend'],[12,'build dig sun read'],[15,'build dig sun read serve'],[20,'stroll stroll'],[22.25,'']]){
  S.hour=hour;visitBeach(visitors,S,0);assert.equal(live().map(p=>p.role).join(' '),expected)
 }
 S.hour=12;S.insideCafe=true;visitBeach(visitors,S,0);assert.equal(live().length,0);S.insideCafe=false;
 // Claim an occupied towel. A house cat must give both Miso and an
 // invited friend enough space, then be able to return by the same path.
 const lounge={cat:{},hour:14.5,friends:new Set()};
 for(const [id,i] of [[5,0],[2,1]]){
  const guest={id},hero=lounge.cat,[x,z,angle]=m.towels[i];
  placeForHour(guest,lounge.hour);
  Object.assign(hero,{x,z:z+1.3,y:terrain(x,z),speed:0,seaside:{towel:i},restPoint:null});
  const pal={x:x-.728*Math.cos(angle),z:z+.728*Math.sin(angle)};
  for(const b of blocks.filter(b=>b.kind==='picnic'))assert.ok(!inside(b,pal.x,pal.z,.86),'Clear the basket');
  for(let j=0;j<384;j++){
   if(j===29){hero.x=x+.661*Math.cos(angle);hero.z=z-.661*Math.sin(angle)}
   if(j===235){hero.seaside=null;hero.restPoint={...pal,towel:i}}
   m.updateRoutine(guest,lounge,1/60);
   assert.equal(guest.y,terrain(guest.x,guest.z));
   if(j>95)for(const c of [hero,pal]){
    assert.ok(Math.hypot(c.x-guest.x,c.z-guest.z)>1.36,'Space for three on towel '+i)
   }
  }
  assert.ok(guest.sleeping);
  hero.x=1;hero.z=9;hero.restPoint=null;
  for(let j=0;j<300;j++)m.updateRoutine(guest,lounge,1/60);
  assert.ok(guest.sleeping&&Math.hypot(x-guest.x,z-guest.z)<.24,'Take back towel '+i)
 }
 const sunny={id:5};placeForHour(sunny,12);
 Object.assign(hero,{x:12.4,y:0,z:37.64});
 let calls=0;const call=()=>calls++;
 S.companion={id:1};assert.equal(guideToCove(sunny,S,.01,call),false);
 S.companion=null;
 for(let i=0;i<610;i++){
  hero.z=Math.min(45.12,37.64+i*.031);hero.y=terrain(hero.x,hero.z);
  assert.equal(guideToCove(sunny,S,1/60,call),true,'Sunny at '+[i,sunny.x,sunny.z]);
  assert.ok(onLand(sunny.x,sunny.z,.32));
 }
 assert.equal(calls,1);assert.equal(sunny.routinePose,'sit');assert.equal(S.companion,null);
 assert.ok(Math.hypot(sunny.x-14.17,sunny.z-46.25)<.1);
 assert.equal(guideToCove(sunny,S,33,call),false);
 assert.equal(sunny.tour,0);placeForHour(sunny,12);Object.assign(hero,{y:0,z:37.64});
 assert.equal(guideToCove(sunny,S,.01,call),false);
 console.log('Cove visitor routes, changing shifts, empty nights and Sunny’s optional one-time guide passed.')
}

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
 const hull=blocks.find(b=>b.kind==='hull');
 assert.ok(hull&&hull.bottom>1.21);
 const below={id:0,x:hull.x,y:terrain(hull.x,hull.z),z:hull.z+1.69,vy:0};
 const leap={...below,y:.566,vy:3};
 for(let i=0;i<27;i++){move(below,0,-.061,.324,1.19);move(leap,0,-.061,.324,1.19)}
 assert.ok(Math.abs(below.z-hull.z)<.1&&leap.z>hull.front,'Walk under the boat but block a jump through it');
 assert.equal(floorAt(below.x,below.z,below.y),below.y);
 assert.ok(floorAt(below.x,below.z,4)>2,'Hull supports a landing from above');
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
