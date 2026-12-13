import {T,mesh,geo,orb,group,PI,TAU,sin,cos,v} from './engine.js';

// Pigment in the creases where the sculpted parts press together. Author
// it once in local space so it darkens every custom colour consistently.
export function recess(g,where){
 const p=g.attributes.position,tint=new T.Uint8BufferAttribute(new Uint8Array(3*p.count),3,true);
 for(let i=0;i<p.count;i++){
  const c=Math.max(0,Math.min(1,where(p.getX(i),p.getY(i),p.getZ(i))));
  tint.setXYZ(i,1-.438*c,1-.527*c,1-.496*c)
 }
 g.setAttribute('color',tint);
 return g
}

// One padded muzzle with a shallow valley under the nose. Bow the sides
// back around the face and use the same surface for the whisker dimples.
const lipZ=(x,y,z)=>-.425+.14*z+.097*x*x+.011*Math.exp(-47*x*x)*Math.max(0,-z);
export function muzzle(head,clay,dimple){
 const shape=geo('whisker-pads',()=>{
  const g=new T.SphereGeometry(1,40,23),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const pinch=Math.exp(-18*x*x);
   p.setXYZ(i,.418*x*(1-.119*y),-.22+.178*y+.013*x*x-.024*pinch*y,
    lipZ(x,y,z)+.003*sin(5*x-2*y))
  }
  g.computeVertexNormals();
  return recess(g,(x,y,z)=>Math.max(0,-y-.28)*3.1+Math.max(0,Math.abs(x)-.277)*2.61)
 });
 clay.vertexColors=true;
 mesh(head,shape,clay,0,0,0);
 for(const sign of [-1,1])for(const [u,w] of [[.41,.295],[.545,.126],[.435,-.071]]){
  const x=sign*u,y=w+.024*sign,z=-Math.sqrt(1-x*x-y*y);
  orb(head,dimple,.418*x*(1-.119*y),-.22+.178*y+.013*x*x,lipZ(x,y,z)-.004,.0127,.012,.011,8)
 }
}

// A darker upper iris, a pool of colour at the lower rim and a shallow
// step where the coloured clay meets the pupil. Shared by every eye tint.
export function iris(head,tint){
 const shape=geo('inlaid-iris',()=>{
  const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;
  const color=new T.BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i);
   const fade=.603-.538*y+.225*z*z+.132*Math.exp(-50*((y+.61)**2));
   color.setXYZ(i,fade*.96,fade,fade*.972);
   p.setZ(i,z*(1+.085*y))
  }
  g.setAttribute('color',color);g.computeVertexNormals();return g
 });
 return mesh(head,shape,tint,0,-.006,-.012,.114,.132,.05)
}

// A single little roll, pressed flat near the lower end. Each application
// follows the face normal, including the slightly fuller sides of the head.
export function tabbyMarks(h,material){
 const marks=group(h);
 const piece=geo('tabby-press',()=>{
  const g=new T.SphereGeometry(1,12,9),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   p.setXYZ(i,x*(1-.21*y)+.054*y*y,y,z+.177*(x*x+y*y)+.056*cos(6*x+y*3))
  }
  g.computeVertexNormals();return g
 });
 function stamp(x,y,w,height,roll){
  const z=-Math.sqrt(1-x*x-y*y);
  const side=.604*(1+.086*Math.exp(-((y+.235)**2)*7)-.022*y);
  const m=mesh(marks,piece,material,side*x,.526*y,.516*z,
   w*(1+.075*cos(17*x+7*y)),height*(1+.065*sin(15*x-5*y)),.031+.003*sin(19*x));
  m.quaternion.setFromUnitVectors(v(0,0,-1),v(x/side,y/.526,z/.516).normalize());
  m.rotateZ(roll)
 }
 stamp(.009,.883,.067,.115,-.112);
 for(const s of [-1,1]){
  stamp(.267*s,.713+.024*s,.072+s*.004,.054,-s*.39);
  stamp(.546*s,.524-.019*s,.078,.047+s*.005,-s*.619);
  stamp(.843*s,.217+.024*s,.049,.086+.009*s,s*.36);
  stamp(.931*s,-.004,.057,.074,s*.22)
 }
 return marks
}

export function earShape(s){
 const pts=[],faces=[];
 for(let i=0;i<=12;i++){
  const t=i<=10?i/10:1+(i-10)*.03;
  const f=i<=10?Math.pow(1-.929*t,.66):i===11?.132:0;
  for(let j=0;j<18;j++){
   const a=j*TAU/18;
   const fold=sin(PI*t),rim=.018*fold*cos(2*a)-.008*fold*sin(3*a+.53*s);
   pts.push((.238+rim)*f*cos(a)+s*(.078*t-.024*fold),(.405+.008*s)*t,
    (.163-rim)*f*sin(a)+.024*t-.029*fold-.035*fold*cos(2*a))
  }
  if(i)for(let j=0;j<18;j++){
   const a=(i-1)*18+j,b=(i-1)*18+(j+1)%18;
   faces.push(a,a+18,b,b,a+18,b+18)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals();return g
}
