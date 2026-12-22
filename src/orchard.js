import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {T,town,mesh,group,geo,wall,shade,finishAs,overheadGroup,TAU,sin,cos,R,pick} from './engine.js';
import {atDistance} from './distance.js';
import {imprint} from './imprint.js';
import {cord,thrown,pressBlock} from './sculpt.js';
import {leaf,bloom} from './mould.js';

const bark=0x875338,olive=[0x55812e,0x709f35,0x628e28,0x80ac38,0x96b938];

// A kneaded handful of leaves. Weld the sphere before pressing it so there
// are no seams at the poles and the folds are lit continuously across faces.
function tuft(detail){
 const g=mergeVertices(new T.IcosahedronGeometry(1,detail).deleteAttribute('normal').deleteAttribute('uv'));
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=1+.059*cos(5*x+2*y)*sin(5*z-3*y)+.037*cos(7*y+2*x)+.022*sin(9*x+3*z);
  p.setXYZ(i,x*r+.074*y*y,y*r,z*r)
 }
 g.computeVertexNormals();
 // Keep the edges soft on the low resolution silhouette as well.
 const n=g.attributes.normal,normal=new T.Vector3(),out=new T.Vector3();
 for(let i=0;i<p.count;i++){
  normal.fromBufferAttribute(n,i).lerp(out.fromBufferAttribute(p,i).normalize(),.27).normalize();
  n.setXYZ(i,normal.x,normal.y,normal.z)
 }
 return imprint(g,(i,x,y,z)=>[.34+.17*y,.24-.34*y+.09*cos(8*x+2*z)])
}
function cushion(p,c,x,y,z,w,h,d){
 const shape=w>1?geo('olive-crown',()=>atDistance(tuft(4),tuft(2),.103,.132)):
  geo('olive-tuft',()=>atDistance(tuft(2),tuft(1),.037,.051));
 return mesh(p,shape,c,x,y,z,w,h,d)
}

// Two pinched ends and a broad belly give the silhouette of a ripe lemon
// even on the small version. The stalk and the leaf share its attachment.
function citrus(){
 return atDistance(thrown([[0,-1.38],[.18,-1.34],[.26,-1.18],[.65,-.94],[.91,-.58],
  [1,-.12],[.96,.36],[.76,.76],[.39,1.04],[.24,1.18],[0,1.19]],12,1),
  thrown([[0,-1.35],[.76,-.84],[1,-.12],[.94,.44],[.49,1],[0,1.22]],10,1),.018,.022)
}
function lemonSprig(p,x,y,z,a,size,tilt,colour){
 const stem=group(p,x,y,z,a,'wood');
 stem.scale.setScalar(size);
 const fruit=group(stem);
 fruit.rotation.z=tilt;
 cord(fruit,'lemon-stalk',bark,[[0,-.04,0],[0,.064,-.05],[.047,.156,-.402]],.026,3,5).castShadow=false;
 finishAs(mesh(fruit,geo('lemon',citrus),colour,0,-.223,.014,.19,.19,.186),'petal');
 const side=tilt<0?-1:1;
 const blade=leaf(stem,side<0?0x659a28:0x99ba36,side*.156,.076,.051,.237,-side*1.24,true);
 blade.rotation.order='YXZ';blade.rotation.y=side*.3;blade.rotation.x=-.3
}

export function lemon(x,z,s=1,clearTrunk=false){
 // At the market the camera also passes between the forks of the tree.
 const trunk=group(clearTrunk?overheadGroup(town):town,x,0,z,0,'wood');
 shade(trunk,0,0,5*s,4.53*s,.041);
 const solid=wall(x,z,.62*s,.64*s,3.5*s);
 solid.clearsView=clearTrunk;
 trunk.scale.setScalar(s);
 cord(trunk,'lemon-bole',bark,[[0,0,0],[-.044,.48,.047],[.08,1.19,0],[.16,1.77,-.024],[.063,2.874,.12]],
  u=>.188+.117*Math.exp(-u*14)+.037*sin(4.5*u),10,12);
 const crown=finishAs(clearTrunk?group(trunk):overheadGroup(trunk),'leaf');
 const phase=x*.73-z*.42;
 for(let j=0;j<7;j++){
  const top=j===6,a=phase+j*TAU/6+.127*sin(7*j+phase);
  const h=top?4:R(2.85,3.53),r=top?0:1.06+.076*sin(j*3+phase);
  // Three curved forks divide just below the lowest fruit.
  if(!top&&j%2===0){
   const branch=group(trunk,.057,.912,0,a);
   cord(branch,'lemon-bough',bark,[[0,0,0],[.076,.232,.195],[.133,.384,.627],[.077,.656,.93],[0,.96,1]],
    u=>.174-.091*u,8,9).scale.set(1,h-.912,r)
  }
  const spray=group(crown,sin(a)*r,h,cos(a)*r,a),lobes=[];
  cushion(spray,pick([0x649b32,0x719f2d,0x85b336,0x82a834]),0,0,0,1.24,1.12,1.16).rotation.y=a;
  // Reuse the eleven sets of seeded variations from the original tree.
  // The grove, plants, petals and other scenery downstream keep their sites.
  for(let i=0;i<11;i++){
   const u=R(-1,1),v=R(-1,1),col=pick(olive);
   if(i<6){
    const b=top?i*TAU/6+.28*u:(i%3-1)*.79+.21*u;
    const t=top?.69+.44*v:(i<3?.47:-.4)+.32*v;
    const k=.54+.1*u;
    const lobe=cushion(spray,col,sin(b)*cos(t)*1.04,sin(t)*1.02,cos(b)*cos(t),k,k*(.85+.15*v),k*.965);
    lobe.rotation.set(t,b,u);lobes.push(lobe)
   }else{
    const b=top?(i-6)*2.1+.49*u:i<9?(i-7)*.72+.18*u:(i===9?-.36:.32)+u*.17;
    const t=top?.52+.34*v:i<9?.34+v*.53:(i===9?-.473:.124)+v*.41;
    const dx=sin(b)*cos(t),dy=sin(t),dz=cos(b)*cos(t);
    // Seat each sprig on the outside of the nearest fold. This calculation
    // runs once when the scenery is made, including on the small phone preset.
    let reach=1.15;
    for(const {position:q,scale} of lobes){
     const along=dx*q.x+dy*q.y+dz*q.z;
     const disc=along*along-q.lengthSq()+(.945*scale.x)**2;
     if(disc>0)reach=Math.max(reach,along+Math.sqrt(disc))
    }
    if(i<9){
     const tip=group(spray,dx*reach,dy*reach,dz*reach,b);
     tip.rotation.order='YXZ';tip.rotation.x=-t;
     leaf(tip,col,.128,.067,.03,.373+.065*v,-.74+.37*u,true);
     leaf(tip,0x99bd3a,-.132,.06,.047,.265+.05*u,1.03+.46*v,true)
    }else if(!top){
     const at=reach+.143;
     lemonSprig(spray,dx*at,dy*at,dz*at,b,1+.137*u,(i===9?-.26:.32)+.32*v,i===9?0xffe331:0xffd21e)
    }
   }
  }
 }
}

// One continuous cypress with long thumb strokes in the sides. Its tip
// leans gently away from the trunk. Tone down the base beneath the folds.
function cypressForm(){
 const g=thrown([[0,.19],[.29,.23],[.52,.39],[.69,.62],[.79,1],[.806,1.36],[.764,1.68],
  [.764,1.91],[.73,2.2],[.635,2.51],[.638,2.69],[.593,2.99],[.505,3.31],[.5,3.47],
  [.452,3.82],[.353,4.12],[.313,4.37],[.25,4.71],[.159,5],[.078,5.14],[0,5.17]],22);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
  const r=1+.048*cos(5*a+1.13*y)+.032*sin(8*a-.8*y);
  p.setXYZ(i,x*r+.087*sin(y*1.64)+.175*(y/5)**4,y-.086*sin(5*a-y)*Math.hypot(x,z),z*r+.061*sin(y))
 }
 g.computeVertexNormals();
 return imprint(g,(i,x,y,z)=>[.15+.081*y,.85-.17*y+.128*cos(5*Math.atan2(x,z)+y)])
}
export function cypress(x,z,s=1){
 const p=group(town,x,0,z,x+z,'wood');
 shade(p,0,0,2.64*s,2.64*s,.041);wall(x,z,.6*s,.6*s,4*s);
 const g=finishAs(overheadGroup(p),'leaf');g.scale.setScalar(s);
 cord(g,'cypress-stump',bark,[[0,0,0],[0,.54,0]],u=>.154-.05*u,2,10);
 mesh(g,geo('cypress',cypressForm),0x559344,0,0,0)
}

export function garden(x,z,w,d){
 const g=group(town,x,0,z,0,'leaf');
 mesh(g,geo('lawn',()=>pressBlock(4,.55,4,.262,1)),0xa6cc56,0,.004,0,w/4,.094,d/4);
 for(let i=0;i<w*d*.79;i++){
  const u=R(-w*.474,w*.474),k=R(-d*.46,d*.46),a=2.4*i;
  const colour=pick([0x70aa34,0x8ebb43,0x9fc747]);
  for(const side of [-1,1]){
   const m=leaf(g,colour,u+side*.063*cos(a),.094,k-side*.063*sin(a),.135+.03*sin(a),-side*.98);
   m.rotation.order='YXZ';m.rotation.y=a;m.castShadow=false
  }
  if(i%2===0){
   const flower=bloom(g,pick([0xffe252,0xfffaf3,0xff887f]),u,.17,k,.146+.025*cos(a),a);
   flower.rotation.set(-1.01,a,0,'YXZ')
  }
 }
}
