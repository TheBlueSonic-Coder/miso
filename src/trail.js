import {T,painted,sin,cos,PI,clamp,lerp,floorAt} from './engine.js';
import {onFaro,eastPier,cushion} from './faro.js';
import {terrain} from './shore.js';
import {indoorPaths,islandPaths,outdoorPaths} from './streets.js';
import {trellises} from './roofs.js';
import {roomSpots} from './cafe.js';
import {roomsNear,loftDisplay} from './addresses.js';
import {bowlFull,cafeBowl} from './neighbours.js';
import {souvenirs} from './memories.js';
import {dist,woolReturn,windowDisplay,piazzaDisplay} from './finds.js';

const inks={mouse:0x4bbfff,toy:0xff70ab,meal:0xffbc48,fur:0x53f1c2,route:0xcb99ff};
function trails(S,fish){
 const {cat,memories:m,pocket,indoors}=S,isle=onFaro(cat.x,cat.z);
 const here=[],high=cat.y>terrain(cat.x,cat.z)+1.78;
 const add=(key,target,ink,title,limit=14,bias=1)=>{
  if(!target||!roomsNear(cat.x,target.x)||isle!==onFaro(target.x,target.z)||Math.abs(target.y-cat.y)>5.12)return;
  const d=dist(cat,target);
  if(d<.254||d>limit)return;
  const dx=(target.x-cat.x)/d,dz=(target.z-cat.z)/d;
  const score=(d+2.15)*bias*(1+.18*(dx*sin(S.yaw)+dz*cos(S.yaw)));
  here.push({key,target,ink,title,score})
 };
 const local=S.district?.clue();
 if(local)add('cortile',...local,24,.085);
 if(S.district?.game.active&&here.length)return here;
 if(isle&&cat.y>10){
  add('pillow',cushion,'route','Soft stripes behind the lantern',7);
  return here
 }
 if(m.mouth==='mouse'){
  if(!isle)add('olive',S.pals[1],'fur','Olive’s fur',48,.054)
 }else if(!isle&&!m.marks.includes('mouse')&&!m.found.includes('mouse')){
  add('jetty',eastPier,'mouse','Blue thread on the pier',13,.183)
 }
 if(m.mouth==='wine'&&!m.marks.includes('wool'))add('wool',woolReturn,'toy','Wool in the little basket',28,.161);
 if(m.mouth)add('basket',S.room?.id==='attic'?loftDisplay:S.bond===4?windowDisplay:piazzaDisplay,'toy','My treasure basket',14,.352);
 for(const a of pocket.list)if(pocket.available(a)){
  const blue=a.id==='mouse';
  add('find-'+a.id,a,blue?'mouse':'toy',blue?'Blue thread · Olive’s mouse':souvenirs[a.id],blue?24:13.61,blue?.094:m.found.includes(a.id)?1.12:.62)
 }
 if(indoors){
  for(const a of S.room?.spots||roomSpots)if(a.action==='sniff')add(a.label,a,'meal',a.label,16);
 }else{
  if(bowlFull(S))add('bowl',cafeBowl,'meal','Sofia’s snack',14,.75);
  for(const a of fish)if(!S.fish.has(a.i))add('fish'+a.i,a,'meal','Something fishy',13,1.134);
  for(const a of trellises){
   const p=high?a.top:a.bottom;
   add('vine'+a.x+','+a.z,p,'route',a.lighthouse?'Claw marks up the tower':'Little scratches by the climb',14,1.4)
  }
 }
 for(const c of S.pals)if(c!==S.companion&&!c.route&&(!indoors||c.leavingCafe)){
  if(c.id===2&&m.mouth==='mouse')continue;
  add(c.name,c,'fur',c.name+'’s pawprints',14,1.25)
 }
 return here.sort((a,b)=>a.score-b.score)
}
// Trace only when asked. The path can turn behind a wall, but the trail
// is deliberately short so the player still has to follow their nose.
export function nosePath(cat,target){
 const high=cat.y>terrain(cat.x,cat.z)+1.78;
 const grid=cat.x>63?indoorPaths(cat.x):cat.z< -54?islandPaths():outdoorPaths();
 const guide=high?[target]:grid.path(cat,target);
 if(cat.y>10&&cat.z< -54&&target===cushion){
  const a=Math.atan2(cat.x-35,cat.z+82),dir=a>=0?1:-1;
  guide.length=0;
  for(let p=Math.abs(a)+.27;p<PI;p+=.27)guide.push({x:35+dir*2.52*sin(p),z:-82+2.52*cos(p)});
  guide.push(cushion)
 }
 let prev=cat,distToPaw=.643,walked=0;
 const points=[];
 for(const next of guide){
  const n=dist(prev,next);if(n<.004)continue;
  const bearing=Math.atan2(prev.x-next.x,prev.z-next.z);
  while(distToPaw<=walked+n&&points.length<22){
   const k=(distToPaw-walked)/n;
   const x=lerp(prev.x,next.x,k),z=lerp(prev.z,next.z,k);
   const base=terrain(x,z),y=floorAt(x,z,(high?cat.y:base)+.337,.081);
   if(high&&Math.abs(y-cat.y)>1.04)return points;
   points.push({x,z,y:y+.082,bearing});
   distToPaw+=.558
  }
  if(points.length>=22)break;
  prev=next;walked+=n
 }
 return points
}
function tracks(){
 const pad=painted(96,g=>{
  const oval=(x,y,r,h,a=0)=>{
   g.beginPath();g.ellipse(x,y,r,h,a,0,2*PI);g.lineWidth=4;
   g.strokeStyle='#744437';g.stroke();g.fillStyle='white';g.fill()
  };
  oval(48,64,27,21);
  for(const s of [-1,1]){oval(48+12*s,21,9,13,.2*s);oval(48+32*s,36,8,12,.51*s)}
 });
 const mist=painted(64,g=>{
  const wash=g.createRadialGradient(32,32,1,32,32,32);
  wash.addColorStop(0,'#fff');wash.addColorStop(.24,'#fffe');wash.addColorStop(.48,'#fff8');wash.addColorStop(1,'#fff0');
  g.fillStyle=wash;g.fillRect(0,0,64,64)
 });
 const make=map=>{
  const obj=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),22);
  obj.frustumCulled=false;obj.renderOrder=7;return obj
 };
 return {paws:make(pad),mist:make(mist)}
}
export function senses(S,{toast,sound,fish}){
 const cat=S.cat,dummy=new T.Object3D();
 let height=0,art,trail=[],age=20,origin,key='',room=false;
 function clear(){age=20;height=0;if(art)art.paws.visible=art.mist.visible=false}
 function sniff(){
  const options=trails(S,fish);
  const cycle=age<5.8&&origin&&dist(origin,cat)<1.61;
  const idx=cycle?options.findIndex(a=>a.key===key):-1;
  const clue=options[(idx+1)%options.length];
  clear();sound('sniff');
  cat.trick='sniff';cat.trickTime=0;cat.speed=0;
  if(!clue){toast('Just the salt breeze…','paw',1.58);return}
  const {target,ink,title}=clue;
  trail=nosePath(cat,target);
  if(!trail.length&&dist(cat,target)<.7)trail=[{x:target.x,z:target.z,y:cat.y+.08,bearing:cat.yaw}];
  if(!trail.length){toast('The wind lost the trail.','paw',1.64);return}
  art??=tracks();room=S.indoors;origin={x:cat.x,z:cat.z};age=0;key=clue.key;
  if(!S.portrait)cat.yaw=trail[0].bearing;
  cat.noseFocus=trail[0];
  for(const obj of [art.paws,art.mist])obj.material.color.setHex(inks[ink]);
  toast(title,'paw',2.069)
 }
 function draw(stage,camera,dt){
  if(age>=8)return;
  if(S.sailing||S.indoors!==room||S.port.ride||dist(cat,origin)>16.98){clear();return}
  age+=dt;if(age>=8){clear();return}
  const n=Math.min(trail.length,Math.ceil(age*13.84)),fade=clamp((8-age)*.84,0,1);
  for(const o of [art.paws,art.mist]){
   if(o.parent!==stage)stage.add(o);
   o.visible=true;o.count=n;o.material.opacity=fade*(o===art.paws?.968:.926)
  }
  for(let i=0;i<n;i++){
   const {x,y,z,bearing:a}=trail[i],p=age*4.06-i*.659;
   const w=clamp((age*13.84-i)*.79,0,1),side=i%2?.167:-.167;
   const size=w*(.392+.065*sin(p));
   dummy.position.set(x+side*cos(a),y,z-side*sin(a));
   dummy.rotation.set(-PI/2,a,0,'YXZ');dummy.scale.setScalar(size);
   dummy.updateMatrix();art.paws.setMatrixAt(i,dummy.matrix);
   dummy.position.set(x+.141*sin(p),y+.375+.265*sin(p*.79),z+.18*cos(p));
   dummy.quaternion.copy(camera.quaternion);dummy.scale.setScalar(size*.89);
   dummy.updateMatrix();art.mist.setMatrixAt(i,dummy.matrix)
  }
  art.paws.instanceMatrix.needsUpdate=art.mist.instanceMatrix.needsUpdate=true
 }
 function lift(dt){
  const up=age<4.892&&!S.portrait&&!S.sailing&&!cat.route&&!cat.hiding;
  height=lerp(height,up?1:0,1-Math.exp(-dt*(up?3.324:2.44)));
  return height
 }
 return {draw,sniff,clear,lift}
}
