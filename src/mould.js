import {T,group,orb,mesh,geo,box,finishAs,cos,sin,TAU,town,PI} from './engine.js';
import {atDistance} from './distance.js';
import {imprint} from './imprint.js';
import {pressBlock,rolledStrip,thrown} from './sculpt.js';

// Model a physical rolled edge in world units, even on long thin pieces.
export function slab(parent,c,x,y,z,w,h,d,r,hand=0){
 const geometry=geo(['slab',w,h,d,r,hand].join(':'),()=>atDistance(pressBlock(w,h,d,r,hand,!hand),new T.BoxGeometry(w,h,d),.047,.083));
 return mesh(parent,geometry,c,x,y,z)
}

// Wide pieces that break the skyline still need rolled ends at a distance.
// Both levels have the same centres, rounding radius and shallow tool marks.
export function rolled(parent,c,x,y,z,w,h,d,r,hand=1){
 const shape=geo(['rolled',w,h,d,r,hand].join(':'),()=>atDistance(
  rolledStrip(w,h,d,r,hand),rolledStrip(w,h,d,r,hand,true),.084,.139));
 return mesh(parent,shape,c,x,y,z)
}

// Five pinched petals, including their backs, share a single instanced
// geometry. The rolled rim and central groove catch light even side-on.
function petals(simple=false){
 const points=[],idx=[],pressure=[],n=simple?6:10;
 for(let lobe=0;lobe<5;lobe++){
  const a=lobe*TAU/5+.045*sin(lobe*7),cs=cos(a),sn=sin(a),first=points.length/3;
  function point(u,w,z){
   const x=(.539+.492*u)*(1+.073*sin(4*a)),y=.366*w*(1+.24*u)+.038*u*u;
   const groove=Math.exp(-32*w*w)*(.69-.31*u),root=Math.max(0,1-x*1.76);
   // The thumb scoops towards the centre. Press the inner end under the
   // yellow bead and roll up the loose outside end of each petal.
   const cup=.112*w*w+.086*u*u+.048*w-.073*groove-.116*root;
   points.push(x*cs-y*sn,x*sn+y*cs,z+.085*x*sin(7*a)+cup);
   pressure.push([.19+.49*Math.abs(w),root+.25*groove+.59*Math.max(0,.34-z)])
  }
  if(simple){
   point(0,0,.411);
   for(let i=0;i<n;i++){
    const t=TAU*i/n;
    point(cos(t),sin(t),.067);
    const u=first+1+i,q=first+1+(i+1)%n;
    idx.push(first,u,q,first+n+1,q,u)
   }
   point(0,0,-.119);continue
  }
  point(0,0,.384);
  for(let rim=0;rim<3;rim++)for(let i=0;i<n;i++){
   const t=TAU*i/n,f=[.666,1,.787][rim];
   point(f*cos(t),f*sin(t),[.324,.097,-.117][rim]-.033*Math.max(0,-cos(t)));
   const k=first+1+rim*n+i,q=first+1+rim*n+(i+1)%n;
   if(rim===0)idx.push(first,k,q);
   else idx.push(k-n,k,q,q,q-n,k-n);
   if(rim===2)idx.push(first+3*n+1,q,k)
  }
  point(0,0,-.181)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();
 return imprint(g,i=>pressure[i])
}
export function bloom(p,c,x,y,z,r,twist=0){
 const a=group(p,x,y,z,0,'petal');
 mesh(a,geo('pressedPetals',()=>atDistance(petals(),petals(true),.033,.057)),c,0,0,0,r,r,r).rotation.z=twist;
 orb(a,0xffb733,.017*r,-.019*r,.243*r,.192*r,.184*r,.167*r,10);
 return a
}
// Half-open buds fill the gaps between the large flowers. Pinch a single
// bead into five folds, with a hollow where the petals meet.
export function bud(p,c,x,y,z,r,twist){
 const shape=geo('curled-bud',()=>{
  const g=new T.SphereGeometry(1,10,7),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),v=pos.getZ(i),w=pos.getY(i);
   const fold=Math.cos(5*Math.atan2(v,u)+.73*w);
   const a=1+.18*w+.125*fold;
   pos.setXYZ(i,u*a,v*a,-.74*w+.24*fold*(1-w*w)-.43*Math.pow(Math.max(0,-w),12))
  }
  g.computeVertexNormals();
  imprint(g,(i,x,y,z)=>[.3,.81*Math.max(0,.71-Math.hypot(x,y))]);
  return atDistance(g,new T.SphereGeometry(1,5,4),.024)
 });
 const b=mesh(p,shape,c,x,y,z,r,.957*r,.96*r);
 b.rotation.set(.48*sin(twist*3),.51*cos(5*twist),twist);
 return b
}
export function leaf(p,c,x,y,z,r,a,sprig=false){
 const shape=geo(sprig?'citrus-leaf':'leafPress',()=>{
  function mould(g){
   const pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const ridge=Math.exp(-x*x*99),fold=.105*sin(12*y-5*Math.abs(x))*(1-y*y);
    const roll=.89+.136*x*x;
    pos.setXYZ(i,x*roll*(1.038-.364*y*y-.093*y)+.073*y*y,y,
     z*(1-.29*y*y)-.496*y*y-.415*ridge*(1-y*y)+fold+.129*x*y)
   }
   g.computeVertexNormals();
   return imprint(g,(i,x,y,z)=>[.55*Math.abs(y),.681*Math.exp(-102*x*x)+.577*Math.max(0,-y)])
  }
  // Leaves on the outer silhouette of a lemon tree have no other
  // greenery behind their tips. Keep a curved lip on the low model.
  if(sprig)return atDistance(mould(new T.SphereGeometry(1,12,6)),mould(new T.SphereGeometry(1,8,4)),.021,.034);
  return atDistance(mould(new T.SphereGeometry(1,12,6)),mould(new T.SphereGeometry(1,6,3)),.05,.083)
 });
 return finishAs(mesh(p,shape,c,x,y,z,r*.546,r,r*.428),'leaf').rotateZ(a)
}

export function flowerpot(parent,c,x,y,z,s){
 const body=geo('planter',()=>atDistance(thrown([
  [0,.012],[.22,.012],[.252,.027],[.263,.066],[.291,.211],
  [.292,.243],[.305,.266],[.308,.309],[.316,.344],[.319,.39],
  [.326,.432],[.364,.452],[.398,.482],[.414,.538],[.404,.591],
  [.382,.623],[.353,.636],[.325,.615],[.311,.576],[.309,.51]
 ],17,1.6,.043),thrown([[0,.012],[.252,.026],[.33,.452],[.414,.49],[.395,.61],[.315,.605],[.31,.51]],9,1.6,.043),.038,.061));
 mesh(parent,body,c,x,y,z,s,s,s).rotation.y=4.51*(x+z)+s*8.39;
 orb(parent,0x69362a,x,y+.555*s,z,.326*s,.046*s,.326*s,12)
}
// Each stone has four independently rolled corners. Between them a worn
// notch dips towards the grout, safely below the cats' contact shadows.
function cobble(kind,simple=false){
 const p=[],idx=[],q=simple?2:4,n=4*q,layers=simple?2:3;
 for(let j=0;j<layers;j++){
  const margin=simple?[.003,.071][j]:[0,.027,.103][j];
  for(let i=0;i<n;i++){
   const k=Math.floor(i/q),side=!simple&&i%q===q-1,angle=(k+(i%q)/(simple?1:q-2))*PI/2;
   const key=k*5.4+kind*3,rx=.135-.7*margin+.03*cos(key),rz=rx*1.17;
   let x=(k===0||k===3?1:-1)*(.5-margin-rx)+rx*cos(angle);
   let z=(k<2?1:-1)*(.5-margin-rz)+rz*sin(angle);
   if(side){
    const s=k<2?1:-1;
    if(k%2){x=-s*(.5-margin);z=.16*cos(key)}
    else{z=s*(.5-margin);x=.16*sin(key)}
   }
   const notch=side&&sin(key)>.25?.028:0;
   const y=(simple?[-.033,.005][j]:[-.041,-.005,.005][j])-(j===1?notch*.52:0)+.0035*sin(10*x+4*z+kind);
   p.push(x+.018*sin(5*z+kind*1.1)-x*notch,y,z+.018*cos(6*x+kind)-z*notch);
   const a=j*n+i,b=j*n+(i+1)%n;
   if(j)idx.push(a-n,a,b,b,b-n,a-n)
  }
 }
 p.push(.104*cos(kind),.009,.059*sin(kind));
 for(let i=0;i<n;i++)idx.push(layers*n,(layers-1)*n+(i+1)%n,(layers-1)*n+i);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return imprint(g,(i,x,y,z)=>{
  const edge=i<n*(simple?1:2);
  const wear=.5+.5*cos(x*8+kind*1.61+5*z);
  return [edge?.46+.25*wear:.04+.16*wear,Math.max(0,-y*17)+.07*wear]
 })
}
export function cobbledSquare(){
 let seed=73;
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const colors=[0xe8b499,0xf0c6b0,0xf3c9b1,0xf2bea0,0xeab7a1,0xedbc9d,0xdeb2a0,0xf6ceac,0xeec5a6];
 const square=group(town,0,0,0,0,'paving');
 const stones=Array.from({length:5},(_,i)=>atDistance(cobble(i),cobble(i,true),.041,.071));
 // Let the depth buffer reject the hidden areas of the clay backing.
 // Props go first, then the stones, then the small gaps between them.
 const bed=box(square,0xc58c77,0,-.038,-.76,11.75,.039,29.86);
 bed.castShadow=false;bed.renderOrder=790;
 let z=-15.79;
 for(let row=0;z<14;row++){
  const d=.392+.192*roll();
  let x=-5.74-.353*(row%2);
  while(x<5.65){
   const w=.502+.472*roll(),wave=(x+w*.5)*1.32+z*.57;
   const o=mesh(square,stones[Math.floor(roll()*5)],colors[Math.floor(roll()*colors.length)],
    x+w*.5,.004*roll(),z+d*.5+.033*sin(wave),w-.008,1,d-.007);
   o.rotation.y=(roll()-.5)*.051-.042*cos(wave);o.castShadow=false;o.renderOrder=780;
   x+=w
  }
  z+=d
 }
}
