import {T,mesh,geo,group,orb,cyl,cos,sin,PI,TAU} from './engine.js';
import {cord,pressBlock} from './sculpt.js';
import {slab} from './mould.js';

// Join the cross sections into one skin. The first and last loops pinch
// to a point so a deck or a cloud can be viewed from either side.
function skinned(p,n){
 const index=[];
 for(let i=0;i<p.length/3-n;i++){
  const j=i%n===n-1?i+1-n:i+1;
  index.push(i,i+n,j,j,i+n,j+n)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals();
 return g
}

function hull(rim){
 const p=[],section=rim?
  [[.359,0],[.371,.878],[.42,.995],[.508,.967],[.533,.851],[.501,0]]:
  [[-.252,0],[-.183,.521],[-.032,.749],[.208,.901],[.33,.927],[.416,.928],[.419,0]];
 for(let j=0;j<=22;j++){
  const u=cos((1-j/22)*PI),width=(1-.153*u)*Math.pow(Math.max(0,1-u*u),.635);
  const lift=.235*u*u+.043*u;
  for(const s of [1,-1])for(let k=0;k<section.length-1;k++){
   const [y,z]=section[s===1?k:section.length-1-k];
   p.push(2.231*u*(1+.137*(y-.427)),lift+y,s*z*width)
  }
 }
 return skinned(p,2*(section.length-1))
}
function sail(dir){
 const g=pressBlock(1,1,.127,.061,2),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)+.5,y=p.getY(i)+.5,z=p.getZ(i);
  // The leech is hollow near the top. The foot and the middle billow
  // out away from the spar while the luff stays fast against the mast.
  p.setXYZ(i,.053+x*(.117+1.731*Math.max(0,1-y)**1.22),
    1.039+y*(dir===1?3.432:3.764)+.144*x*(1-y),
    z+.354*sin(x*PI)*(1-y)+.162*sin(PI*y)*x)
 }
 g.computeVertexNormals();return g
}
export function boatModel(parent,color){
 const g=group(parent,0,0,0,0,'wood');
 mesh(g,geo('boat-shell',()=>hull(false)),color,0,0,0);
 mesh(g,geo('boat-rail',()=>hull(true)),0xffdb99,0,0,0);
 slab(g,0x915132,-.333,.576,0,2.352,.127,1.213,.061);
 slab(g,0xffe9ba,-.787,.725,0,.912,.336,.907,.107);
 for(const s of [-1,1])for(const j of [-1,1])orb(g,0x2a5c68,-.782+j*.211,.739,.448*s,.093,.092,.027,9);
 cyl(g,0x83432f,0,2.731,0,.068,.104,4.583,12);
 for(const s of [-1,1]){
  const rig=group(g,0,0,0,s<0?PI:0,'fabric');
  mesh(rig,geo('wind-sail'+s,()=>sail(s)),s===1?0xfff6da:0xffe4bb,0,0,0);
  cord(rig,'yard',0x9a5736,[[.021,1.006,0],[.797,1.038,0],[1.931,1.147,.021]],u=>.059-.019*u,6);
 }
 const pennant=geo('mast-flag',()=>{
  const f=pressBlock(.712,.362,.085,.042,2,true),p=f.attributes.position;
  for(let i=0;i<p.count;i++){
   const t=p.getX(i)/.712+.5;
   p.setXYZ(i,-.354+p.getX(i),p.getY(i)*(.273+.74*t)+.044*sin(7*t),p.getZ(i)+sin(5*t)*.086)
  }
  f.computeVertexNormals();return f
 });
 mesh(g,pennant,0xe43e39,0,4.818,0);
 orb(g,0xfabc52,0,5.016,0,.104,.108,.099,9)
}

// The upper envelope of five squeezed lobes forms one continuous cloud.
// Keep the base low, with smaller lobes and a shallow thumb groove.
function bank(kind){
 const p=[],lobes=[[-.719,.281,.289],[-.389,.31,.474],[.018,.392,.624],[.39,.312,.435],[.739,.261,.261]];
 for(let j=0;j<=42;j++){
  const u=-cos(PI*j/42);
  let crown=0,base=0;
  for(let i=0;i<lobes.length;i++){
   const [x,r,h]=lobes[i],t=(u-x)/r;
   const f=Math.sqrt(Math.max(0,1-t*t));
   crown=Math.max(crown,h*f*(.918+.164*sin(kind+i*6.98)));
   base=Math.max(base,(.126+.038*cos(4.9*i+kind)+.062*(1-x*x))*f)
  }
  const a=(crown+base)/2,b=(crown-base)/2;
  for(let i=0;i<16;i++){
   const t=TAU*i/16;
   const thumb=.926+.084*cos(u*9+kind)+.049*sin(6*t+u*12);
   p.push(u+.018*a*sin(3*t+11*u),b-a*cos(t)+.032*sin(4*u+kind),a*thumb*sin(t))
  }
 }
 return skinned(p,16)
}
// Keep the sculpted side of the clouds visible through the seaside haze.
const puff=new T.MeshLambertMaterial({color:0xffedda,fog:false,emissive:0x110904});
export function cloud(parent,x,y,z,angle,r,k){
 const m=mesh(parent,geo('cloud-bank'+k,()=>bank(k)),puff,x,y,z,r,r*.811,r*.82);
 m.rotation.y=angle;m.rotation.z=.037*cos(k*3.9+x);m.castShadow=false;m.receiveShadow=false;
 return m
}

// A pair of tapered rolls pivot independently at the chest.
export function wing(parent,side){
 const m=cord(parent,'gull-wing',0xffedbe,[[0,0,0],[.167,.162,.016],[.438,.258,.03],[.771,.191,0]],
  u=>.061-.041*u,9,7);
 if(side<0)m.rotation.y=PI;
 return m
}
