import {moving} from './motion.js';
import {boatModel,cloud,wing} from './harbour.js';
import {geo,town,mesh,orb,rock,cyl,group,box,plane,painted,T,PI,cos,sin,R,rng,pick,wall,zones,TAU,v} from './engine.js';
import {makeSky,beacon,halo} from './summer.js';
import {cobbledSquare,rolled,slab} from './mould.js';
import {thrown} from './sculpt.js';
export function paving(){
 const map=painted(1536,(g,n)=>{
  g.fillStyle='#c49d78';g.fillRect(0,0,n,n);
  const colors=['#f6dfbc','#f7deba','#f7dfbf','#f4d8b2','#efd2ae','#edcfac','#efd6b1','#f0cfac','#fee6c5'];
  for(let j=0;j<15;j++){
   let y=j*n/15,h=n/15,count=pick([9,10,11]),p=R(-130,0),start=p;
   for(let i=0;i<count;i++){
    const end=i===count-1?start+n:start+(i+1)*n/count+R(-23,23),w=end-p;
    let c=pick(colors),rad=R(5,17);
    for(let x of [p,p+n]){
     g.beginPath();g.roundRect(x+2,y+2,w-4,h-4,rad);
     g.fillStyle='#e0bea0';g.fill();g.strokeStyle='#d6b595';g.lineWidth=1.3;g.stroke();
     g.beginPath();g.roundRect(x+2,y+2,w-5,h-7,rad);g.fillStyle=c;g.fill();
     g.strokeStyle='#ffefd2';g.lineWidth=1.65;g.stroke();
    }
    p=end;
   }
  }
  for(let i=0;i<47000;i++){
   g.fillStyle=i%2?'#91684412':'#ffffef33';g.beginPath();g.ellipse(rng()*n,rng()*n,R(.35,3.9),R(.32,2),rng()*3.14,0,TAU);g.fill()
  }
  for(let i=0;i<3900;i++){g.fillStyle=pick(['#d8ab7d10','#fffdec14']);g.beginPath();g.ellipse(rng()*n,rng()*n,R(4,30),R(3,15),rng()*PI,0,TAU);g.fill()}
 });
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(8,7);
 const p=plane(town,new T.MeshLambertMaterial({map}),0,-.037,12,68,56);p.rotation.x=-PI/2;p.userData.finish='paving';p.renderOrder=800;
 cobbledSquare();
 // Draw the island foundation after the pavement. Only the exposed
 // edges along the sea wall need the full clay and shadow shader.
 box(town,0xbd9272,0,-1.05,12,67.98,2,55.98).renderOrder=810;
 for(let [x,z,w,d] of [[0,-15.78,68,.45],[0,39.78,68,.45],[-33.78,12,.45,55.25],[33.78,12,.45,55.25]]){
  const n=Math.round((w+d)/1.1);
  for(let i=0;i<n;i++){
   const a=(i+.5)/n-.5;
   const colour=pick([0xffedca,0xf5d6ae,0xffdfbc]);
   const block=rolled(town,colour,x+(w>d?w*a:0),-.128,z+(d>w?d*a:0),1.08,.39,.455,.116);
   block.scale.x=(Math.max(w,d)/n-.012)/1.08;
   block.rotation.y=(w>d?0:PI/2)+i%2*PI+.005*sin(i*2.3)
  }
 }
 return map
}
const boats=[],gulls=[],flashes=[];
function sailBoat(x,z,scale,angle,color,length=scale){
 const o=group(moving,x,-.8,z,angle);o.scale.set(length,scale,scale);
 boats.push({o,angle,phase:rng()*8});
 boatModel(o,color)
}
// Silhouettes for the far shore. Only the seaward faces need windows.
function farRoof(){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([
  -.58,0,.57,.58,0,.57,.52,.31,0,-.52,.31,0,-.58,0,-.57,.58,0,-.57
 ],3));
 g.setIndex([0,1,2,0,2,3,3,2,5,5,4,3,0,3,4,1,5,2,4,5,1,1,0,4]);
 g.computeVertexNormals();return g
}
function makeIsland(x,z,w,height,d,light=false){
 const angle=Math.atan2(-x,12-z),g=group(town,x,-1.41,z,angle);
 for(let j=0;j<9;j++){
  const f=(j-4)/4;
  let r=R(.24,.55)*w,h=R(.5,1)*height*(1-Math.abs(f)*.67);
  orb(g,pick([0x559b97,0x609b91,0x4e958e,0x528a89]),f*w*.8,0,R(-d*.32,d*.2),r,h,d*.6,12).castShadow=false;
  rock(g,0xbbab90,f*w*.8,.1,d*.34,r,h*.4,d*.48).castShadow=false;
 }
 for(let j=0;j<26;j++){
  const f=R(-.81,.81),u=R(.9,2.5),y=R(.17,.6)*height*(1-Math.abs(f));
  const front=d*.638+.62*cos(j*3.359);
  const home=group(g,f*w,y*.05,front,.063*sin(j*12));
  box(home,pick([0xfff6db,0xffd1ab,0xffd695]),0,y*.5,0,u,y,u,.084).castShadow=false;
  mesh(home,geo('farRoof',farRoof),j%3?0xcd5b3e:0xe47948,0,y-.046,0,u,u,u).castShadow=false;
  if(y>1.68)for(const k of [-1,1])box(home,0x1d5964,k*u*.22,y-.631,u*.502,.185*u,.568,.09).castShadow=false;
  orb(g,0x407b58,f*w+u*.5,y*.581,front+.39,.603,R(.92,2.2),.57,7).castShadow=false;
 }
 if(light){
  const p=group(g,1,0,d*.62);
  cyl(p,0xfff7d9,0,6,0,1.34,2.23,12);
  cyl(p,0xd94737,0,8.42,0,1.57,1.814,2.21);
  for(const y of [6.01,10.784])box(p,0x24476e,0,y,y<7?1.73:1.384,.534,.907,.231,.22).castShadow=false;
  cyl(p,0x3b596e,0,12,0,1.923,1.812,.52);
  cyl(p,beacon,0,13,0,1.15,1.23,1.72);
  const bulb=p.localToWorld(v(0,13,0));halo(bulb.x,bulb.y,bulb.z,10);
  cyl(p,0xdf402f,0,14.55,0,.135,1.66,1.41);cyl(p,0x394954,0,15.55,0,.065,.086,1.35);
 }
}
export function scenery(){
 makeSky();
 const clouds=group(town,0,0,0,0,'cloud');
 for(let i=0;i<24;i++){
  const a=TAU*i/24,dx=sin(a)*90,dz=cos(a)*90,y=R(10,27);
  // Each bank uses the same 24 samples as the old eight puffs. Keep the
  // remaining coastline, foliage and roof generation in their original sequence.
  let mass=0,squash=0;
  for(let j=0;j<8;j++){
   mass+=R(.2,3)+R(3,6.2);squash+=R(1.2,4)
  }
  const hero=i===12,r=hero?15.04:mass*.182;
  const m=cloud(clouds,dx+(hero?3.17:i===11?6.05:0),hero?24.945:y+1.73,dz,a,r,i%3);
  if(!hero)m.scale.y*=squash/24;
  if(i%4===1)cloud(clouds,dx+10.5*cos(a),y-.28,dz-10.5*sin(a),a,4.017,2)
 }
 // Overlap two receding headlands. Use the existing soft sphere batch
 // and material fog, leaving an open channel behind the main sail.
 for(const [side,tint] of [[-1,0x677e99],[1,0x7d779c]]){
  for(let i=0;i<7;i++){
   const rise=3.6+i*2.4+2.45*sin(i*4.19+side);
   const ridge=orb(town,tint,side*(19+i*7.9),-1.72,-103+7.1*sin(i*7.9),
     8.62+1.96*cos(i*4.63),rise,7.25,12);
   ridge.rotation.z=side*.22*cos(i*6.3);ridge.castShadow=false
  }
 }
 makeIsland(-47,-77,28,17,19);makeIsland(33,-75,19,11,16,true);makeIsland(88,-37,32,16,27);makeIsland(-80,23,23,14,13);makeIsland(-46,84,32,21,22);
 makeIsland(34,96,28,12,17);makeIsland(95,48,33,17,19);
 for(let [x,z,s,a,c,length] of [[1.319,-43.56,1.332,-.17,0xba4436,1.858],[-11,-43,1.19,.59,0x19899e],[18,-51,1.3,.6,0xea9747],[-25,-22,.84,1.57,0xef5738],[15.8,-20,.89,1.56,0x116aa1],[45,8,1.4,1.02,0xed5947],[-46,25,1.14,.12,0x2386c1],[6,49,1.3,.28,0xee8651]])sailBoat(x,z,s,a,c,length);
 for(let j=0;j<11;j++){
  const g=group(moving),wings=[];
  for(let k of [-1,1]){
   let a=group(g);wings.push(a);
   wing(a,k)
  }
  orb(g,0xffebcb,0,-.004,0,.116,.091,.192,8);
  orb(g,0xe99043,0,.011,-.167,.052,.037,.071,6);
  const b={g,wings,h:R(5,13),x:R(-27,25),z:j<6?-27:R(5,42),f:R(0,7)};
  if(j<3){
   b.x=-.235+j*2.51;b.z=-37-j*2.87;b.h=5.948+j*1.26;
   g.scale.setScalar(1.08+.12*j)
  }
  gulls.push(b);
 }
 for(let i=0;i<600;i++){
  let x=R(-66,66),z=R(-60,64);if(Math.abs(x)<34&&z>-16&&z<40)continue;
  const m=orb(town,pick([0xd8ffff,0x80f8eb,0x66e9f8]),x,-.824,z,R(.14,1.37),.014,R(.021,.104),6);
  // The cove has its own rolling highlights. At this lower angle the
  // old flat flecks slice through them as isolated one-pixel lines.
  if(x>-6&&x<55&&z>22)m.removeFromParent();
  m.castShadow=false;
 }
 for(let j=0;j<55;j++){
  const m=orb(moving,j%3?0xffd497:0xffaec1,R(-32,32),-.781,R(-44,-17),.32,.04,.064,6);
  flashes.push({m,x:m.position.x,z:m.position.z})
 }
 for(const [x1,x2,z1,z2] of zones.slice(1))pier(x1,x2,z1,z2)
}

const timber=[0xd58d51,0xdd9b5b,0xeeae6d,0xd68e53];
function pier(x1,x2,z1,z2){
 const x=(x1+x2)*.5,z=(z1+z2)*.5,rot=x2-x1>5?PI/2:0,d=Math.max(x2-x1,z2-z1);
 const p=group(town,x,0,z,rot,'wood'),shore=rot&&x>0?-1:1;
 // The land rectangles overlap by a metre for continuous footsteps. Stop
 // the actual planks at the coping. Run two joists under the exposed ends.
 for(let side of [-1,1]){
  const seat=slab(p,0x995734,side*1.54,-.256,-.5*shore,.24,.241,5,.088);
  seat.scale.z=(d-1.12)/5
 }
 for(let j=0;j<2*d;j++){
  const u=j*.5+.25-d/2,colour=pick(timber);
  if(d/2-shore*u<1)continue;
  const board=rolled(p,colour,.023*sin(5*j),-.093+.006*cos(4*j),u,4,.203,.496,.094,2);
  board.scale.x=1+.009*sin(j*2.31);
  board.rotation.y=(j%2?PI:0)+.0028*cos(j*3);
  for(const side of [-1,1]){
   const peg=orb(p,0x965332,side*1.538,.02+.006*cos(4*j),u,.048,.013,.047,8);
   peg.castShadow=false
  }
 }
 const piles=Math.ceil((d-1.5)/2.72);
 for(let i=0;i<=piles;i++)for(const side of [-1,1]){
  const u=-.5*shore+(i/piles-.5)*(d-1.5);
  const mooring=group(p,side*1.914,0,u,i*2+side);
  mooring.scale.y=1+.049*sin(u*4+side);
  mesh(mooring,geo('bollard',()=>thrown([[0,-1.5],[.185,-1.48],[.181,-.21],[.171,.23],
   [.164,.512],[.174,.594],[.172,.649],[.146,.68],[.092,.689],[0,.682]],16)),0x8e5537,0,0,0);
  const rope=group(mooring,0,.422,0,0,'fabric');
  mesh(rope,geo('mooring-rope',()=>thrown([[.144,-.116],[.181,-.11],[.204,-.073],[.166,-.036],
   [.203,-.002],[.168,.034],[.204,.07],[.18,.109],[.145,.113]],16,2)),0xffe2a4,0,0,0).rotation.z=.072*side;
 }
}

export function coastTick(t){
 for(let {g,wings,h,x,z,f}of gulls){
  let a=f+t*.217;g.position.set(x+cos(a)*14,h+sin(a*3.4)*.55,z+sin(a)*7);g.rotation.y=PI-a;
  wings.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.18+.39*sin(t*4+f)*Math.pow(cos(a*4),4)))
 }
 for(let {o,phase} of boats){o.position.y=-.801+sin(phase+t*1.3)*.094;o.rotation.z=.064*sin(t+phase);o.rotation.x=.046*cos(t+phase)}
 flashes.forEach(({m,x,z},i)=>{
  const a=t*1.47+i*4,s=Math.max(0,sin(a));
  m.position.set(x+.36*cos(a),-.785+.031*s,z+.145*sin(.79*a));m.scale.set(.681*s,.041*s,.157*s)
 })
}
