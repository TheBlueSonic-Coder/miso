import {T,mesh,geo,group,orb,ring,TAU,PI,sin,cos,insetShade} from './engine.js';
import {atDistance} from './distance.js';
import {imprint} from './imprint.js';
import {pressBlock,cord,thrown} from './sculpt.js';
import {slab} from './mould.js';
import {lettering} from './lettering.js';

// Bend a thick strip over the front rail. The cloth, rolled lip and
// scallop are continuous so there is no seam where they turn down.
function stripe(simple=false){
 const g=pressBlock(.431,.219,2.194,.108,3,simple),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),u=p.getZ(i)+1.097;
  const s=Math.min(1,u/1.798);
  const angle=.356+1.214*Math.min(1,Math.max(0,(u-1.685)/.279));
  const fall=Math.max(0,u-1.798);
  const ridge=(x/.216)**2,weight=fall/.396;
  const drop=.641*s+.131*sin(PI*s)+1.23*fall-.162*ridge*weight+.014*sin(4*u+3*x);
  p.setXYZ(i,x*(1.027+.029*weight),-drop+y*cos(angle),
   1.708*s+.127*sin(PI*.5*weight)+y*sin(angle)+.062*weight*(1-ridge))
 }
 g.computeVertexNormals();return g
}
export function canopy(p,c,x,y,z,w,length,j){
 const m=mesh(p,geo('awning-rib',()=>atDistance(stripe(),stripe(true),.051,.085)),c,x,y-.035*sin(j*2.57),z,w/.431,1+.018*cos(5*j),length);
 return m
}

// A rolled plaster reveal extends around all four sides of the recessed
// panes. The slightly dipped lintel shares vertices with the inner wall.
function reveal(){
 const p=[],idx=[],n=12;
 const loops=[[.712,.974,.009],[.743,.993,.198],[.702,.961,.265],
  [.597,.876,.273],[.553,.836,.244],[.552,.829,.111]];
 for(let k=0;k<loops.length;k++){
  const [w,h,d]=loops[k];
  for(let j=0;j<n;j++){
   const corner=Math.floor(j/3),t=corner*PI/2+j%3*PI/4;
   const x=(corner===0||corner===3?1:-1)*(w-.095)+.095*cos(t);
   const y=(corner<2?1:-1)*(h-.095)+.095*sin(t);
   p.push(x+.012*sin(y*3+x),y+.01*sin(5*x+y),d+.015*cos(4*x+1.73*y));
   if(k){
    const a=k*n+j,b=k*n+(j+1)%n;
    idx.push(a-n,b-n,b,b,a,a-n)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return imprint(g,i=>[.55,i>=4*n?.86:.01])
}
export function casement(g,cream){
 const m=mesh(g,geo('recess',()=>atDistance(reveal(),new T.BoxGeometry(1.402,1.934,.171).translate(0,0,.026),.048)),cream,0,0,0);
 m.castShadow=false
}
export function plasterWall(g,c,w,h,d){
 const shape=geo('limewash',()=>{
  const wall=pressBlock(1,1,1,.031,1);
  const p=wall.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   p.setXYZ(i,x+.0034*sin(y*14+z*6),y+.0015*cos(12*z+x),z+.0027*cos(11*x+7*y))
  }
  wall.computeVertexNormals();
  return atDistance(wall,pressBlock(1,1,1,.028,0,true),.21)
 });
 mesh(g,shape,c,0,h*.5,0,w,h,d)
}

export function coffeeBoard(parent,x,y,z,w){
 const a=group(parent,x,y,z,0,'wood');
 a.rotation.z=.015;
 insetShade(a,0,-.046,-.103,w+.292,.904);
 slab(a,0x79422f,0,0,0,w+.29,.866,.246,.116,1);
 slab(a,0x9e4c28,0,0,.102,w+.13,.691,.143,.067,3);
 lettering(a,'Caffè Sole',0xffedb6,0,0,.182,w-.162,.497);
 for(const s of [-1,1])orb(a,0xce8752,s*(w*.5+.039),.025,.178,.044)
}

// A row of overlapping clay barrel tiles. The open end of each has
// thickness and a visible half-round underside at the eaves.
function roofTile(simple=false){
 const p=[],idx=[],rings=simple?[[.132,-.5],[.14,.497],[.101,.497]]:[[.104,-.5],[.132,-.499],[.132,-.137],[.149,-.114],[.131,.235],[.146,.251],[.14,.492],[.101,.497],[.1,.433]];
 const n=4;
 for(let j=0;j<rings.length;j++){
  const [r,z]=rings[j];
  for(let i=0;i<=n;i++){
   const t=i*PI/n;
   p.push(r*cos(t)+.005*sin(11*z),r*sin(t)+.009*cos(7*z+2*t),z+.003*cos(t*4));
   if(i&&j){
    const q=j*(n+1)+i;
    idx.push(q-n-2,q-n-1,q,q,q-1,q-n-2)
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
 return g
}
export function tile(parent,c,x,y,z,length,side,index){
 const m=mesh(parent,geo('terracotta-ridge',()=>atDistance(roofTile(),roofTile(true),.131,.257)),c,x,y+.012*sin(index*2.3),z,1,1,length*(1+.007*cos(index*8)));
 if(side<0)m.rotation.y=PI;
 return m
}

// Cord wraps share one geometry. Lift the crossings above the ball.
export function yarn(parent,x,y,z,r){
 const a=group(parent,x,y,z,.55,'fabric');a.scale.setScalar(r);
 orb(a,0xffae17,0,0,0,.988,.994,.995,20);
 for(let i=0;i<7;i++){
  const t=i*.915;
  const band=ring(a,i%3?0xffc32c:0xffdc78,0,0,0,1,.053,17);
  band.rotation.set(.67*cos(2*t),.32+.82*sin(t),t)
 }
 cord(a,'yarn-end',0xffdb70,[[.23,-.46,.899],[.47,-.902,.711],[.833,-.956,.935],[1.417,-.942,.755],[1.687,-.93,.859]],.052,17)
}
export function yarnPot(parent,x,z){
 const a=group(parent,x,0,z,0,'glaze');
 const vessel=geo('yarn-pot',()=>thrown([[0,.021],[.432,.022],[.469,.053],[.521,.282],[.543,.524],[.56,.586],[.533,.653],[.47,.653],[.455,.534]],22,2.34));
 mesh(a,vessel,0x138b8a,0,0,0);
 ring(a,0xeaaa64,0,.448,0,.56,.045);
 for(let i=0;i<7;i++)orb(a,0x279f9e,.316*cos(i*2.39),.586,.304*sin(i*2.39),.195,.2,.217);
 yarn(a,0,.835,-.029,.398)
}
