import {T,geo,mesh,TAU,v,sin,cos} from './engine.js';

// A rolled cord with two round ends. Transport the cross section along the
// centre line so tight bends keep the same profile. Widths are radii.
export function cordGeometry(nodes,radius,steps=nodes.length*3,sides=8){
 const curve=new T.CatmullRomCurve3(nodes.map(p=>v(...p)));
 const path=[],normal=[],index=[],axis=v(),cross=v(),b=v(),d=v();
 const width=typeof radius==='function'?radius:()=>radius;
 let k=0;
 function loop(c,u,angle){
  const r=width(u);
  for(let i=0;i<sides;i++){
   const a=TAU*i/sides;
   d.copy(cross).multiplyScalar(cos(a)*cos(angle)).addScaledVector(b,sin(a)*cos(angle)).addScaledVector(axis,sin(angle));
   path.push(c.x+d.x*r,c.y+d.y*r,c.z+d.z*r);normal.push(d.x,d.y,d.z);
   if(k){
    const x=k-sides+i,y=k-sides+(i+1)%sides;
    index.push(x,y,x+sides,y,y+sides,x+sides)
   }
  }
  k+=sides
 }
 for(let i=0;i<=steps;i++){
  const u=i/steps,c=curve.getPoint(u);
  curve.getTangent(u,axis);
  if(!i)cross.set(0,Math.abs(axis.y)>.92?0:1,Math.abs(axis.y)>.92?1:0);
  b.crossVectors(axis,cross).normalize();cross.crossVectors(b,axis).normalize();
  if(!i){loop(c,u,-Math.PI/2);loop(c,u,-Math.PI/4)}
  loop(c,u,0);
  if(i===steps){loop(c,u,Math.PI/4);loop(c,u,Math.PI/2)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(path,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 g.setIndex(index);
 return g
}
export function cord(parent,key,colour,nodes,radius,steps,sides){
 return mesh(parent,geo('cord:'+key,()=>cordGeometry(nodes,radius,steps,sides)),colour,0,0,0)
}
