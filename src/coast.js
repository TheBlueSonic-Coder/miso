import {moving} from './motion.js';
import {geo,town,mesh,orb,rock,cyl,group,box,plane,line,painted,T,PI,cos,sin,R,rng,pick,wall,zones,shade,spot,TAU,v} from './engine.js';
import {makeSky,beacon,halo} from './summer.js';
import {cobbledSquare} from './mould.js';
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
 box(town,0xbd9272,0,-1.05,12,67.98,2,55.98);
 for(let [x,z,w,d] of [[0,-15.78,68,.45],[0,39.78,68,.45],[-33.78,12,.45,55.25],[33.78,12,.45,55.25]]){
  const n=Math.round((w+d)/1.1);
  for(let i=0;i<n;i++){
   let a=(i+.5)/n-.5;
   box(town,pick([0xffedca,0xf5d6ae,0xffdfbc]),x+(w>d?w*a:0),-.124,z+(d>w?d*a:0),w>d?w/n-.015:w,.39,d>w?d/n-.015:d,.07)
  }
 }
}
const boats=[],gulls=[],flashes=[];
const sails=[0xffedc9,0xfffef4].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide}));
function sailBoat(x,z,scale,angle,color){
 const o=group(moving,x,-.8,z,angle);o.scale.setScalar(scale);
 boats.push({o,angle,phase:rng()*8});
 let body=cyl(o,0xfff5d6,0,.12,0,1,.76,.66,12);body.scale.x*=2.24;
 const band=cyl(o,color,0,.33,0,.99,.953,.125,12);band.scale.x*=2.25;
 let deck=cyl(o,0xb77851,0,.474,0,.918,.918,.07,12);deck.scale.x*=2.28;
 cyl(o,0x8c5f43,0,2.633,0,.043,.075,4.62);
 box(o,0xfff3e9,-.63,.717,0,1.21,.414,1.18,.12);
 box(o,color,-.63,.935,0,1.28,.084,1.23,.09);
 for(let k of [-1,1])for(let j=0;j<2;j++)box(o,0x47768b,-.4-j*.46,.74,k*.59,.326,.221,.046);
 for(let dir of [-1,1]){
  const w=dir*1.78,top=dir===1?4.38:4.83;
  const sail=geo('sail'+dir,()=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([dir*.1,1.32,0,w,1.32,0,dir*.1,top,0,dir*.68,2.12,.36],3));
   g.setIndex([0,1,3,1,2,3,2,0,3]);g.computeVertexNormals();return g
  });
  mesh(o,sail,sails[dir===1?1:0],0,0,0);
  line(o,0xb17850,[0,1.25,0],[w,1.25,0],.035);
 }
 const flag=cyl(o,color,-.37,4.939,0,0,.226,.78,3);flag.rotation.z=PI/2;
}
function makeIsland(x,z,w,height,d,light=false){
 const angle=Math.atan2(-x,12-z),g=group(town,x,-1.41,z,angle);
 for(let j=0;j<9;j++){
  const f=(j-4)/4;
  let r=R(.24,.55)*w,h=R(.5,1)*height*(1-Math.abs(f)*.67);
  rock(g,pick([0x559b97,0x609b91,0x4e958e,0x528a89]),f*w*.8,0,R(-d*.32,d*.2),r,h,d*.6,1).castShadow=false;
  rock(g,0xbbab90,f*w*.8,.1,d*.34,r,h*.4,d*.48).castShadow=false;
 }
 for(let j=0;j<26;j++){
  const f=R(-.81,.81),u=R(.9,2.5),y=R(.17,.6)*height*(1-Math.abs(f));
  box(g,pick([0xfff6db,0xffecce,0xffd695]),f*w,y*.55,d*.63,u,y,u).castShadow=false;
  box(g,0xcb6e4e,f*w,y*1.055,d*.63,u*1.06,.33,u*1.06).castShadow=false;
  orb(g,0x478579,f*w+u*.5,y,d*.55,.57,R(.92,2.2),.57,7).castShadow=false;
 }
 if(light){
  const p=group(g,1,0,d*.62);
  cyl(p,0xfff7d9,0,6,0,1.34,2.23,12);
  cyl(p,0xd94737,0,8.42,0,1.51,1.684,2.21);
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
  let a=TAU*i/24,dx=sin(a)*90,dz=cos(a)*90,y=R(10,27);
  for(let j=0;j<8;j++){
   const m=orb(clouds,0xfffdf2,dx+cos(a)*(j-4)*3.3,y+R(.2,3),dz-sin(a)*(j-4)*3.3,R(3,6.2),R(1.2,4),4,14);m.castShadow=false
  }
 }
 makeIsland(-47,-77,28,17,19);makeIsland(33,-75,19,11,16,true);makeIsland(88,-37,32,16,27);makeIsland(-80,23,23,14,13);makeIsland(-46,84,32,21,22);
 makeIsland(34,96,28,12,17);makeIsland(95,48,33,17,19);
 for(let [x,z,s,a,c] of [[3.8,-31,1.6,-.47,0xe34b38],[-11,-43,1.19,.59,0x19899e],[18,-51,1.3,.6,0xea9747],[-25,-22,.84,1.57,0xef5738],[15.8,-20,.89,1.56,0x116aa1],[45,8,1.4,1.02,0xed5947],[-46,25,1.14,.12,0x2386c1],[6,49,1.3,.28,0xee8651]])sailBoat(x,z,s,a,c);
 for(let j=0;j<11;j++){
  const g=group(moving),wings=[];
  for(let k of [-1,1]){
   let a=group(g);wings.push(a);
   line(a,0xfff8e6,[0,0,0],[k*.35,.126,0],.056,.036);
   line(a,0xfff8e6,[k*.35,.126,0],[k*.72,.047,0],.039,.008)
  }
  gulls.push({g,wings,h:R(5,13),x:R(-27,25),z:j<6?-27:R(5,42),f:R(0,7)});
 }
 for(let i=0;i<600;i++){
  let x=R(-66,66),z=R(-60,64);if(Math.abs(x)<34&&z>-16&&z<40)continue;
  const m=orb(town,pick([0xd8ffff,0x80f8eb,0x66e9f8]),x,-.824,z,R(.14,1.37),.014,R(.021,.104),6);
  m.castShadow=false;
 }
 for(let j=0;j<55;j++){
  const m=orb(moving,0xffffff,R(-32,32),-.77,R(-44,-17),.32,.04,.064,6);flashes.push(m)
 }
 for(let [x1,x2,z1,z2] of zones.slice(1)){
  const x=(x1+x2)*.5,z=(z1+z2)*.5,rot=x2-x1>5?PI/2:0,d=Math.max(x2-x1,z2-z1);
  const o=group(town,x,0,z,rot);
  for(let j=0;j<d*2;j++){
   let u=j*.5+.25-d/2;
   box(o,pick([0xc9834e,0xd8955e,0xefad6b,0xc88958]),0,-.09,u,4,.19,.485,.034);
   if(j%5===0)for(let k of [-1,1]){
    cyl(o,0x936143,k*1.91,-.395,u,.164,.177,2.15);
    cyl(o,0xfff0be,k*1.91,.46,u,.173,.173,.19)
   }
  }
 }
}
export function coastTick(t){

 for(let {g,wings,h,x,z,f}of gulls){
  let a=f+t*.217;g.position.set(x+cos(a)*14,h+sin(a*3.4)*.55,z+sin(a)*7);g.rotation.y=PI-a;
  wings.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.18+.39*sin(t*4+f)*Math.pow(cos(a*4),4)))
 }
 for(let {o,phase} of boats){o.position.y=-.801+sin(phase+t*1.3)*.094;o.rotation.z=.064*sin(t+phase);o.rotation.x=.046*cos(t+phase)}
 flashes.forEach((m,i)=>{let s=Math.max(0,sin(t*2.81+i*4));m.scale.set(.42*s,.059*s,.074*s)})
}
