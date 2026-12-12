import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {T,group,orb,mesh,geo,cos,sin,TAU,town,PI} from './engine.js';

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

// A rounded scalloped fan gives five petals per flower in a single draw.
// Sculpt the centres down, leaving a crease through each petal.
function petals(){
 const points=[0,0,.13],idx=[];
 const count=20;
 for(let j=0;j<3;j++){
  const r=[.33,.76,1][j];
  for(let i=0;i<count;i++){
   const a=i*TAU/count,wave=.5+.5*cos(a*5);
   const l=r*(.59+.41*Math.pow(wave,.39))*(1+.045*sin(a*3+1));
   const height=[.24,.38,.013][j]-.24*(1-wave)**3-.07*wave**9;
   points.push(cos(a)*l,sin(a)*l,height);
   const k=1+i+j*count,q=1+(i+1)%count+j*count;
   if(!j)idx.push(0,k,q);else idx.push(k-count,k,q,q,q-count,k-count)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx);g.computeVertexNormals();return g
}
export function bloom(p,c,x,y,z,r,twist=0){
 const a=group(p,x,y,z);
 mesh(a,geo('pressedPetals',petals),c,0,0,0,r,r,r).rotation.z=twist;
 orb(a,0xffb12a,0,0,.27*r,.225*r,.23*r,.17*r,6);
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
 return mesh(p,shape,c,x,y,z,r*.48,r,r*.32).rotateZ(a)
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
 const stones=Array.from({length:5},(_,i)=>cobble(i));
 // Preserve the existing height and boundaries of the walkable town.
 for(let row=0;row<52;row++){
  const z=-15.51+row*.574;
  let x=-5.74-.39*(row%2);
  while(x<5.65){
   const w=.7+.446*roll();
   const o=mesh(town,stones[Math.floor(roll()*5)],colors[Math.floor(roll()*colors.length)],
    x+w*.5,.001*roll(),z,w-.009,1,.562);
   o.rotation.y=(roll()-.5)*.029;o.castShadow=false;
   x+=w
  }
 }
}
