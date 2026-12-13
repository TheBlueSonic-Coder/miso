import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {T,group,orb,mesh,geo,finishAs,cos,sin,TAU,town,PI} from './engine.js';

// For broad, thin pieces use a physical bevel rather than stretching a cube.
export function slab(parent,c,x,y,z,w,h,d,r){
 const geometry=geo(['slab',w,h,d,r].join(':'),()=>{
  const g=new RoundedBoxGeometry(w,h,d,1,r),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),f=p.getZ(i);
   p.setXYZ(i,a+.067*r*sin(5*b+7*f),b+.14*r*sin(a*6+f*3),f+.08*r*cos(a*5+b*4))
  }
  return g
 });
 return mesh(parent,geometry,c,x,y,z)
}

// Five pinched petals, including their backs, share a single instanced
// geometry. The rolled rim and central groove catch light even side-on.
function petals(){
 const points=[],idx=[],n=9;
 for(let lobe=0;lobe<5;lobe++){
  const a=lobe*TAU/5,cs=cos(a),sn=sin(a),first=points.length/3;
  function point(u,w,z){
   const x=.527+.499*u,y=.36*w*(1+.17*u);
   points.push(x*cs-y*sn,x*sn+y*cs,z+.049*x*sin(7*a)+.057*w*w)
  }
  point(0,0,.25);
  for(let rim=0;rim<2;rim++)for(let i=0;i<n;i++){
   const t=TAU*i/n,f=rim?1:.68;
   point(f*cos(t),f*sin(t),rim?.056:.216-.055*Math.pow(Math.max(0,-cos(t)),4));
   const k=first+1+rim*n+i,q=first+1+rim*n+(i+1)%n;
   if(rim===0)idx.push(first,k,q);
   else idx.push(k-n,k,q,q,q-n,k-n,first+2*n+1,q,k)
  }
  point(0,0,-.115)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function bloom(p,c,x,y,z,r,twist=0){
 const a=group(p,x,y,z,0,'petal');
 mesh(a,geo('pressedPetals',petals),c,0,0,0,r,r,r).rotation.z=twist;
 orb(a,0xffb12a,0,0,.299*r,.231*r,.237*r,.173*r,8);
 return a
}
export function leaf(p,c,x,y,z,r,a){
 const shape=geo('leafPress',()=>{
  const g=new T.SphereGeometry(1,8,5),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   pos.setXYZ(i,x*(1-.42*y*y),y,z-.39*y*y-.34*Math.exp(-x*x*64))
  }
  g.computeVertexNormals();return g
 });
 return finishAs(mesh(p,shape,c,x,y,z,r*.48,r,r*.32),'leaf').rotateZ(a)
}

function cobble(kind){
 // Three loops of irregular control points form a tumbled stone with a
 // shallow crown. The crown is below the contact shadow of a cat's paw.
 const p=[],idx=[],n=8;
 for(let j=0;j<3;j++){
  const margin=[0,.017,.06][j];
  for(let i=0;i<n;i++){
   const corner=Math.floor(i/2),angle=(corner+i%2)*PI/2;
   const r=.089-.71*margin+.016*cos(corner*5.4+kind*3);
   const x=(corner===0||corner===3?1:-1)*(.5-margin-r)+r*cos(angle);
   const z=(corner<2?1:-1)*(.5-margin-r)+r*sin(angle);
   const y=[-.048,-.009,.002][j]+.0024*sin(9*x+4*z+kind);
   p.push(x+.008*sin(5*z+kind*1.1),y,z+.009*cos(6*x+kind));
   const a=j*n+i,b=j*n+(i+1)%n;
   if(j)idx.push(a-n,a,b,b,b-n,a-n)
  }
 }
 p.push(0,.004,0);
 for(let i=0;i<n;i++)idx.push(3*n,2*n+(i+1)%n,2*n+i);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function cobbledSquare(){
 let seed=73;
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const colors=[0xe2ae87,0xebbe97,0xf5cfab,0xedb893,0xdeac8a,0xe9b28e,0xd3a27f,0xf0c6a5,0xe2b293];
 const square=group(town,0,0,0,0,'paving');
 const stones=Array.from({length:5},(_,i)=>cobble(i));
 // Preserve the existing height and boundaries of the walkable town.
 for(let row=0;row<52;row++){
  const z=-15.51+row*.574;
  let x=-5.74-.39*(row%2);
  while(x<5.65){
   const w=.7+.446*roll();
   const o=mesh(square,stones[Math.floor(roll()*5)],colors[Math.floor(roll()*colors.length)],
    x+w*.5,.001*roll(),z,w-.009,1,.562);
   o.rotation.y=(roll()-.5)*.029;o.castShadow=false;
   x+=w
  }
 }
}
