import {T,PI,TAU,cos,sin,painted,group,box,orb,overheadGroup} from './engine.js';
import {leaf,bloom,bud,flowerpot,slab} from './mould.js';
import {islandHeight} from './faro.js';

const leaves=[0x5d8737,0x467632,0x9db534,0x77953a,0x8aa244];
const poppies=[0xeb4b3b,0xfa8b32,0xffeec0,0xf5bc22,0xd93166];
const olives=[
 [20.62,-65.58,.84],[36.492,-63.84,1.03],[40.04,-66.26,.8],[47.31,-73.51,1.17],
 [29.63,-72.2,1.04],[22.48,-74.45,1.1],[19.86,-78.84,.95],[28.26,-84.02,1.09],
 [40.43,-85.4,.77],[34.06,-87.82,.64]
];
export {olives};

// Colour pressed into the turf. The texture stays registered to the
// pebbles, paths and olive roots. It is made only once at startup.
export function meadow(geometry){
 const {position:p}=geometry.attributes,uv=[];
 for(let i=0;i<p.count;i++)uv.push(.5+p.getX(i)/44,.5-p.getZ(i)/33);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const map=painted(896,(ctx,w,h)=>{
  let seed=53141;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  ctx.scale(w/44,h/33);ctx.translate(-11,91.5);ctx.fillStyle='#9eb84f';ctx.fillRect(11,-91.5,44,33);
  function dab(x,z,a,b,spin,ink){
   ctx.beginPath();ctx.ellipse(x,z,a,b,spin,0,TAU);ctx.fillStyle=ink;ctx.fill()
  }
  const moss=['#d0c05033','#efcc6338','#67924340','#52863c33','#dfbf4f38'];
  for(let i=0;i<670;i++){
   const x=11+44*random(),z=-91+33*random(),a=.65+1.79*random();
   dab(x,z,a,.37+.826*random(),.66*sin(x*.7+z*.2),moss[i%5])
  }
  // A couple of scuffed paths hint at the two routes up from the landing.
  for(let i=0;i<185;i++){
   const t=i/184,r=.56+.147*cos(3.84*i),z=-64.58-18.24*t;
   const x=28.18+.71*cos(t*4.8)+.157*sin(30*t);
   dab(x,z,r,.38,.4*sin(i),'#f6c77333');
   dab(45.34+.202*sin(i*.13),z,r*.91,.29,.37,'#edc47629')
  }
  for(const [x,z,s] of olives){
   for(let i=8;i>0;i--)dab(x,z,s*i*.184,s*i*.142,x,'#44551121')
  }
  const flecks=['#496d2d70','#e8ce718c','#5f843d80','#f5db7687','#eeee8c80'];
  for(let i=0;i<2633;i++){
   const x=11+44*random(),z=-91+33*random();
   const a=.18+random()*2.49,w=.069+.115*random();
   dab(x,z,w,.041,a,flecks[i%5]);
   if(i%3===1)dab(x+.119,z+.034,.691*w,.038,a-.641,flecks[i%5])
  }
 },672);
 return new T.MeshLambertMaterial({map})
}

function spray(p,x,y,z,i,s=1){
 const tuft=group(p,x,y,z,i*2.47,'leaf');tuft.scale.setScalar(s);
 for(let j=0;j<4;j++){
  const a=j*1.76,t=group(tuft,.112*sin(a),.037,.112*cos(a),a,'leaf');
  const m=leaf(t,leaves[(j+i)%5],0,.143,.11,.312+(j%2)*.069,(j%2?1:-1)*.46,true);
  m.rotation.x=.804+.131*sin(i+j)
 }
 for(let j=0;j<2;j++){
  const a=group(tuft,(j-.5)*.201,.336+.09*cos(i*2+j),.034,3*j,'petal');
  bloom(a,poppies[(i+j)%5],0,.018,.034,.151+.04*sin(i+j),i*.725).rotation.x=-.81
 }
}
export function banks(p){
 let n=0;
 for(const [x,z,count,dx,dz] of [
  [24.1,-63.8,4,.737,.094],[31.54,-63.75,5,.535,.019],
  [32.72,-71.82,3,.134,-.58],[36.78,-71.93,5,.62,-.486],
  [42.71,-76.1,5,.364,-.211],[38.27,-83.42,4,.46,.08],
  [23.37,-73.58,6,.61,-.138],[29.71,-81.12,3,.743,.153],
  [17.69,-71.16,4,.182,.686],[33.97,-86.58,6,.774,.06]
 ]){
  for(let i=0;i<count;i++){
   const a=x+i*dx,b=z+i*dz+.156*sin(4.82*i);
   spray(p,a,islandHeight(a,b)-.034,b,n++,1+.217*cos(2.619*n))
  }
 }
 for(let i=0;i<25;i++){
  const z=-65.47-.674*i,x=28.29+.68*cos(.219*i)+.138*sin(3.619*i);
  if(i%4===1)continue;
  for(const s of [-1,1]){
   const b=i*5+s,u=x+s*(.181+.173*sin(b));
   const stone=orb(p,s>0?0xdfac77:0xf3ca8d,u,islandHeight(u,z)-.044,z,.194+.091*sin(b),.073,.145+.052*cos(b),9);
   stone.rotation.x=Math.atan((islandHeight(u,z-.08)-islandHeight(u,z+.08))/.16)
  }
 }
}

// A bougainvillea trained up the warm end wall, two pots of herbs,
// and a little brass sunburst above the keeper's front door.
export function porch(g){
 const cream=0xffecbf;
 for(let s of [-1,1]){
  const leafy=overheadGroup(g,.03);
  const x=s*2.79;
  const pot=group(leafy,x,0,2.162);
  flowerpot(pot,s>0?0x228580:0xc45533,0,0,0,1.037);
  spray(pot,0,.567,0,s+4,1.36);
  for(let j=0;j<12;j++){
   const u=x+.104*sin(j*.86),v=.731+.197*j;
   const vine=group(leafy,u,v,1.962+.043*cos(.381*j),.373*s,'leaf');
   leaf(vine,leaves[j%5],.049*s,0,.021,.27,s*sin(2*j),true);
   if(j%3!==1)bloom(vine,j%2?0xd62158:0xed3657,.077*sin(j),.114,.112,.191,.725*j);
   if(j%2)bud(vine,0xf94666,.168*s,-.007,.063,.089,j)
  }
  for(let i=0;i<9;i++){
   const vine=group(g,s*(2.722-i*.193),2.95+.072*sin(i*1.654),2.024,0,'leaf');
   leaf(vine,leaves[i%5],0,0,0,.332,.781*i,true);
   if(i%3)bloom(vine,i%2?0xff5872:0xc42353,0,-.088,.112,.184,.256*i)
  }
 }
 const plaque=group(g,0,2.754,1.961);
 orb(plaque,0xf59921,0,0,0,.194,.194,.086,12);
 for(let j=0;j<12;j++){
  const a=TAU*j/12;
  orb(plaque,0xf5ad2d,.27*sin(a),.27*cos(a),.009,.026,.066,.027,8).rotation.z=-a
 }
 for(const s of [-1,1]){
  const y=group(g,s*2.909,1.659,-1.117,s*PI/2,'wood');
  slab(y,cream,0,0,0,.939,1.41,.118,.055);
  slab(y,0x306479,0,0,.061,.758,1.221,.083,.038);
  for(let j=0;j<2;j++)box(y,cream,0,0,.121,j?.783:.075,j?.075:1.251,.062,.158)
 }
}
