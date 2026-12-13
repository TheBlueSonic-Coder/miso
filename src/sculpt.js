import {T,geo,mesh,TAU,v,sin,cos} from './engine.js';
import {imprint} from './imprint.js';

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

// Give broad faces a few control points of their own. Simply subdividing
// a bevel leaves the middle of a long board completely flat. Edges share
// vertices so a thumb press cannot open a crack between adjoining faces.
export function pressBlock(w,h,d,r,hand=0,compact=false){
 const dims=[w/2,h/2,d/2],p=[],touch=[],idx=[],verts=new Map();
 r=Math.min(r,.98*Math.min(...dims));
 const axes=dims.map(s=>{
  if(compact)return s-r>.67?[-s,-s+r,0,s-r,s]:[-s,-s+r,s-r,s];
  const n=Math.max(1,Math.min(10,Math.ceil((s-r)*7)));
  return [-s,-s+r*.48,...Array.from({length:n+1},(_,i)=>(s-r)*(i*2/n-1)),s-r*.48,s]
 });
 function vertex(ijk){
  const key=ijk[0]+32*(ijk[1]+32*ijk[2]);
  if(verts.has(key))return verts.get(key);
  const src=ijk.map((i,k)=>axes[k][i]);
  const gap=src.map((x,k)=>Math.sign(x)*Math.max(0,Math.abs(x)-dims[k]+r));
  const f=r/Math.hypot(...gap)-1;
  const [x,y,z]=src.map((v,k)=>v+gap[k]*f);
  const a=x/dims[0],b=y/dims[1],c=z/dims[2],t=hand*1.93;
  const dent=Math.exp(-4*((a-.31*cos(t))**2+(b+.59*sin(t))**2));
  const id=p.length/3;verts.set(key,id);
  const edge=1-Math.max(...gap.map(Math.abs))/Math.hypot(...gap);
  touch.push([Math.min(1,edge*2.4+dent*.43),.46*dent+.52*Math.max(0,-b)**6]);
  p.push(x+r*(.13*sin(3*b+2*c+t)+.046*cos(5*a+4*b)-.09*a*b*b),
   y+r*(.136*sin(4*a+c+t)+.09*cos(7*a-2*c)-.18*(1-a*a)*c*c),
   z+r*(.105*cos(4*a+2*b-t)-.22*c*dent+.074*sin(7*b-3*a)));
  return id
 }
 for(let k=0;k<3;k++)for(let side=0;side<2;side++){
  const a=(k+1)%3,b=(k+2)%3;
  const at=(i,j)=>{
   const q=[0,0,0];q[k]=side*(axes[k].length-1);q[a]=i;q[b]=j;return vertex(q)
  };
  for(let i=1;i<axes[a].length;i++)for(let j=1;j<axes[b].length;j++){
   const u=at(i-1,j-1),v=at(i,j-1),m=at(i,j),n=at(i-1,j);
   if(side)idx.push(u,v,m,m,n,u);else idx.push(u,n,m,m,v,u)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return imprint(g,i=>touch[i])
}

// A closed, slightly off-centre section spun on the potter's wheel.
// Rings run from the base up the outside and back down inside the lip.
export function thrown(profile,sides=18,seed=0,rim=0){
 const p=[],index=[],top=Math.max(...profile.map(row=>row[1]));
 for(let j=0;j<profile.length;j++){
  const [r,h]=profile[j];
  for(let i=0;i<sides;i++){
   const a=TAU*i/sides;
   const pinch=rim*Math.cos(4*a+.84)*Math.max(0,1-6*Math.abs(h/top-.918));
   const radius=r*(1+.019*cos(3*a+seed)+.012*sin(a*6+3*h)+.016*cos(7*h+2*a)+pinch);
   p.push(radius*sin(a)+.009*h,h+r*(.018*cos(a*3+.6*h)+.014*sin(5*a+seed)),radius*cos(a));
   const u=j*sides+i,t=j*sides+(i+1)%sides;
   if(j)index.push(u-sides,t-sides,t,t,u,u-sides)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index);g.computeVertexNormals();
 const widest=Math.max(...profile.map(row=>row[0]));
 return imprint(g,i=>{
  const j=Math.floor(i/sides),[r,y]=profile[j];
  const lip=r>widest*.91&&y>top*.67,inner=j>profile.length-3;
  const groove=rim&&j>1&&j<profile.length-1?Math.max(0,.5*(profile[j-1][0]+profile[j+1][0])-r)*17:0;
  return [lip?.78:.17,inner?.86:lip?.03:Math.max(.08,.74-y*1.61)+groove]
 })
}
