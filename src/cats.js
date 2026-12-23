import {T,scene,camera,group,orb,cyl,mesh,ring,shade,contactInk,inside,geo,PI,TAU,cos,sin,v,clamp,lerp,heightAt,support} from './engine.js';
import {blendGestures,gestureFace,gestureBody} from './gestures.js';
import {terrain,inCove} from './shore.js';
import {clayMat} from './clay.js';
import {poseTime,blinkPose,listenPose} from './animation.js';
import {castShadows} from './cast.js';
import {screened} from './distance.js';
import {cord} from './sculpt.js';
import {muzzle,iris,tabbyMarks,earShape,recess} from './faces.js';
export const coats=[
 [0xff9337,0xc85324,0xfff1d1,0xffb278,0xe93838],
 [0x475678,0x273653,0xfff8e6,0x738195,0x32baaa],
 [0xfff1cf,0xad805b,0xfff6e1,0xd9ac84,0x709cec],
 [0xb8bbc9,0x616880,0xfff8eb,0xdad8d0,0xf5a627],
 [0x422f42,0x271e32,0x604255,0x695367,0xd765ae],
 [0xf2b779,0x88412e,0xffefdb,0xffcd8a,0x67b764],
 [0xffedc6,0xe37533,0xfffcdf,0xf1a668,0x5e92b9],
 [0x37344a,0x191725,0xfff3da,0x504d69,0xffcd56]
];
import {defaults,palette,eyes} from './looks.js';
const ink=0x271e32,vanilla=0xfff5db,pink=0xffa39c;
const glaze=(vertexColors=false)=>new T.MeshPhongMaterial({shininess:78,specular:0x322722,vertexColors});
const others=[null,{fur:5,mark:6,eye:1,other:1},{pattern:4,fur:7,eye:3,other:3,fluff:1,tail:1},{pattern:0,fur:4,mark:5,eye:0,other:0,ear:1},{pattern:1,fur:6,eye:1,other:1,ear:2,tail:1},{pattern:3,fur:0,mark:8,eye:2,other:4},
 {faro:true,pattern:1,fur:3,mark:1,eye:2,other:2,ear:2,tail:1,fluff:1},
 {kitten:true,pattern:2,fur:6,mark:3,eye:1,other:1,wear:4,build:0}];
const all=[],anim=[];
const sat=n=>clamp(n,0,1),smooth=(a,b,u)=>{let t=sat((u-a)/(b-a));return t*t*(3-2*t)};
const turn=(a,b,w)=>a+Math.atan2(sin(b-a),cos(b-a))*w;
// Far companions keep the painted coat vertices, with a coarser index
// over the same surface. Their markings still update when restyled.
function farCoat(g){
 const {widthSegments:w,heightSegments:h}=g.parameters;
 const far=new T.BufferGeometry(),idx=[];
 for(const [name,attr] of Object.entries(g.attributes))far.setAttribute(name,attr);
 for(let row=0;row<h;row+=2)for(let col=0;col<w;col+=2){
  const a=row*(w+1)+col,b=a+2,c=Math.min(row+2,h)*(w+1)+col,d=c+2;
  if(row)idx.push(b,a,d);
  if(row+2<h)idx.push(a,c,d)
 }
 far.setIndex(idx);return far
}
function mantle(p,x,y,z,rx,ry,rz,detail){
 const g=new T.SphereGeometry(1,detail,Math.round(detail*.68));
 // Keep the original sphere so editing a coat never builds up displacement.
 g.userData.baseShape=g.attributes.position.clone();
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
 const m=mesh(p,g,clayMat({vertexColors:true},'coat'),x,y,z,rx,ry,rz);
 m.frustumCulled=false;return m
}
// Paint continuous markings in local surface coordinates, including the back of the head.
function paint(g,head,a){
 const {fur,mark,bib,cream}=palette(a),base=new T.Color(fur),stripe=new T.Color(mark),chest=new T.Color(bib),white=new T.Color(cream);
 const p=g.userData.baseShape,col=g.attributes.color,tmp=new T.Color();
 if(a.pattern===0)stripe.multiplyScalar(.63);
 let relief=0;
 const mix=(c,n)=>tmp.lerp(c,sat(n));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
  const wave=.06*sin(9*x+4*y+z*3)+.043*cos(z*13-5*x);
  tmp.copy(base);relief=0;
  if(a.pattern===0){
   if(head){
    // Separate pressed pieces cover the brow. Fade the coloured bands
    // over the crown to keep them continuous from the player's rear view.
    const front=y+(.02-ax*.14),len=smooth(-.08,.2,front)*smooth(-.31,.04,z);
    const arc=ax-.094*(1-y);
    const band=Math.min(ax*.88,Math.abs(arc-.276),Math.abs(arc-.544));
    const crown=smooth(.116*len+.011,.067*len-.025,band)*len;
    const cheek=smooth(-.17,.033,z)*smooth(.53,.87,ax)*smooth(.08,.029,Math.min(Math.abs(y-.148*z+.009),Math.abs(y-.123*z-.226)));
    relief=Math.max(cheek,crown);mix(stripe,relief)
   }else{
    const phase=3.65*PI*(z+.026*cos(x*5)+.045*y);
    relief=smooth(.33,.81,cos(phase))*smooth(-.32,.17,y+.128*sin(9*z));mix(stripe,relief)
   }
  }
  if(a.pattern===3){
   tmp.copy(white);
   if(head){
    mix(base,smooth(.19,.27,x+.42*y+.16*z+wave));
    mix(stripe,smooth(.29,.37,-x+.18*y+.22*z+wave))
   }else{
    mix(base,smooth(.08,.18,y+.45*cos(5*z)-x*.61+wave));
    mix(stripe,smooth(.54,.66,x+.64*sin(4*z)+.41*y+wave))
   }
  }
  if(a.pattern===4){
   tmp.copy(white);
   const amount=head?smooth(.31,.94,-z+.32*(1-y*y)-.39*ax):smooth(.05,1,z*.57+y*.39)*.46;
   mix(base,amount)
  }
  if(a.pattern===5||a.pattern===6){
   const f=a.pattern===5?12:6,k=sin(x*f+2*z)*sin(y*f*.89+1.1*x)*.7+cos(z*f+y*3)*.61+wave;
   mix(stripe,smooth(a.pattern===5?.592:.052,a.pattern===5?.75:.27,k)*(head?smooth(.14,.37,y+.61*ax):1))
  }
  if([0,2,3,5].includes(a.pattern)){
   const blaze=head?Math.max(-y-.197+.054*sin(4*x),.21-ax-y*.62-(a.pattern===2?0:.14))-.76*Math.max(0,z+.5):
    Math.max(-y-.39,.55-ax-.52*y-1.4*(z+1));
   mix(chest,smooth(-.025,.075,blaze));
   if(head&&a.kitten)mix(chest,smooth(.169,.094,ax+.55*Math.abs(y-.382)+Math.max(0,z+.76)))
  }
  const imprint=.009*sin(x*8+y*4+z)*cos(y*9-z*4)+.005*cos(10*z+7*x);
  const lift=1+imprint+(head?.039:.034)*relief;
  const cheek=head?1+.086*Math.exp(-((y+.235)**2)*7)-.022*y:1;
  g.attributes.position.setXYZ(i,x*lift*cheek,y*lift,z*lift*(head?1+.029*smooth(-.12,-.58,y):1));
  const shadow=head?.232*smooth(-.57,-.94,y):.23*smooth(-.18,-.52,z)*smooth(.166,.616,y);
  tmp.multiplyScalar(.88+.12*(y*.5+.5)-.18*relief*(1-relief)-shadow);
  col.setXYZ(i,tmp.r,tmp.g,tmp.b)
 }
 col.needsUpdate=g.attributes.position.needsUpdate=true;
 g.computeVertexNormals();
 // The duplicated vertices at the sphere seam must share normals.
 const count=g.parameters.widthSegments,normals=g.attributes.normal;
 for(let i=0;i<p.count;i+=count+1){
  const n=v().fromBufferAttribute(normals,i).add(v().fromBufferAttribute(normals,i+count)).normalize();
  for(const j of [i,i+count])normals.setXYZ(j,n.x,n.y,n.z)
 }
 for(let i=0;i<=count;i++){
  normals.setXYZ(i,0,1,0);normals.setXYZ(p.count-i-1,0,-1,0)
 }
}
const screenPoint=v();
function inShot(cat){
 if(!cat.id)return true;
 const pos=screenPoint.copy(cat.root.position).project(camera);
 return pos.z>0&&pos.z<1&&Math.abs(pos.x)<1.6&&Math.abs(pos.y)<1.6&&cat.root.position.distanceToSquared(camera.position)<1050
}
const ringSteps=14;
const tailRing=Array.from({length:ringSteps},(_,i)=>[cos(TAU*i/ringSteps),sin(TAU*i/ringSteps)]);
function tailMesh(p){
 const n=36,m=ringSteps,g=new T.BufferGeometry(),idx=[];
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m;
  idx.push(a,b,a+m,b,b+m,a+m)
 }
 const count=m*(n+1);
 const attrs=['position','normal','color'].map(name=>{
  const a=new T.BufferAttribute(new Float32Array(count*3),3);g.setAttribute(name,a);return a
 });
 const [pos,nor,col]=attrs;
 pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage);
 g.setIndex(idx);
 const tail=mesh(p,g,clayMat({side:T.DoubleSide,vertexColors:true},'coat'),0,0,0);
 tail.frustumCulled=false;let typ=0;
 function colour(a){
  const {fur,mark,cream}=palette(a);
  typ=a.tail;
  const rings=[0,3,5,6].includes(a.pattern);
  for(let i=0;i<=n;i++){
   const c=new T.Color(a.faro?(i>=25?0xfffcf4:i>=19?0xcf642f:0xf49948):i>26&&[2,3,5].includes(a.pattern)?cream:rings&&(i+1)%8>=4&&i<31?mark:fur);
   if(rings&&a.pattern===0&&(i+1)%8>=4&&i<31)c.multiplyScalar(.52);
   for(let j=0;j<m;j++)col.setXYZ(i*m+j,c.r,c.g,c.b)
  }
  col.needsUpdate=true
 }
 const e1=v(),e2=v(),center=v(),tangent=v(),next=v(),radial=v();
 function bend(point){
  e1.set(.82,0,-.55);
  const l=typ===2?.364:1;
  for(let i=0;i<=n;i++){
   const u=Math.min(1,i/32),k=Math.max(0,i-32)*PI/8;
   point(u*l,center);point((u+.003)*l,next);
   tangent.subVectors(next,center).normalize();
   e2.crossVectors(tangent,e1).normalize();e1.crossVectors(e2,tangent).normalize();
   const r=(typ===1?.146+.066*sin(PI*u): .143-.009*u)*(1+.024*cos(i*PI/2));
   const ck=cos(k),sk=sin(k);
   for(let j=0;j<m;j++){
    const cs=tailRing[j];
    radial.copy(e1).multiplyScalar(cs[0]*ck).addScaledVector(e2,cs[1]*ck).addScaledVector(tangent,sk);
    pos.setXYZ(i*m+j,center.x+r*radial.x,center.y+r*radial.y,center.z+r*radial.z);
    nor.setXYZ(i*m+j,radial.x,radial.y,radial.z)
   }
  }
  nor.needsUpdate=pos.needsUpdate=true
 }
 return {bend,colour,mesh:tail}
}
function muscle(m,a,b,r){
 m.position.copy(a).lerp(b,.5);m.scale.set(r,.095+a.distanceTo(b)/2,r);
 m.quaternion.setFromUnitVectors(up,scratch.subVectors(b,a).normalize())
}
const up=v(0,1,0),scratch=v(),joint=v(),foot=v(),hip=v(),invert=new T.Quaternion(),gaze=v();
// The face is much wider than the shoulders. Set the targets in head
// space, so the foreleg follows the muzzle through both licks and the
// cheek stroke, even for a kitten. Share these scratch transforms between
// cats, just like the walking solver. No new objects on each frame.
const washHead=new T.Object3D(),wrist=new T.Object3D(),elbow=v();
function washing(cat){
 const phase=Math.max(0,cat.washAge-.35)%1.7,scale=cat.head.scale.x;
 const lick=phase<.56?sin(phase*PI/.28)**2:0;
 const wipe=smooth(.57,1.035,phase)*smooth(1.66,1.11,phase);
 const arc=4*wipe*(1-wipe);
 // The whiskers on this side fold back just ahead of the paw.
 cat.washWhiskers.rotation.y=-.53*cat.wash*smooth(.04,.46,wipe);
 washHead.position.set(-.047-.044*wipe,.421-.018*lick-.027*wipe,-.555+.037*wipe);
 washHead.rotation.set(-.469-.129*lick-.042*wipe,-.23+.323*wipe,.032-.321*wipe);
 // Keep the elbow outside the jowl and arc the toes in front of the
 // whiskers before turning the back of the paw against the cheek.
 elbow.set(.354+.369*wipe,-.62+.181*wipe,-.198-.172*arc-.086*wipe);
 wrist.position.set(.137+.418*wipe,-.474+.049*lick+.476*wipe,-.653+.13*wipe-.104*arc);
 // The paw keeps its size when a kitten's head is scaled up.
 wrist.position.multiplyScalar(scale);
 wrist.position.z+=.18*(scale-1.1)*wipe;
 wrist.position.applyQuaternion(washHead.quaternion).add(washHead.position);
 elbow.multiplyScalar(scale).applyQuaternion(washHead.quaternion).add(washHead.position);
 wrist.rotation.set(.37+1.106*wipe,.781-1.572*wipe,-.042-.101*arc,'YXZ');
 wrist.quaternion.premultiply(washHead.quaternion);
 return lick
}
export class Cat{
 constructor(id,x,z,size=1,look=null,stage=null){
  this.id=id;this.x=x;this.z=z;
  this.y=this.vy=this.yaw=this.speed=this.step=this.hop=this.happy=this.pat=this.lookYaw=this.lookPitch=this.rest=0;
  this.size=size;this.preview=!!stage;this.root=group(stage||scene);this.torso=group(this.root,0,0,0,0,'coat');
  if(!stage){
   this.blob=shade(scene,x,z,1.74*size,2.43*size);this.contact=shade(scene,x,z,.98*size,1.7*size);
   all.push(this)
  }
  const p=this.torso;
  this.materials={};
  for(const role of ['fur','bib','mark','feet','eye','other','trim','left','right','muzzle','patch','line','whisker','footDot']){
   const recipe=role==='left'||role==='right'?'ear':role==='trim'?'fabric':
     ['muzzle','feet','bib'].includes(role)?'skin':'coat';
   this.materials[role]=clayMat({},recipe)
  }
  const c=this.materials;
  this.body=mantle(p,0,0,0,.432,.415,.789,id?56:94);
  this.back=this.body.geometry;
  this.fuzz=group(p);
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const u=orb(this.fuzz,j===0?c.bib:c.fur,s*(.276+.023*j),.042-j*.044,-.49+.26*j,.141,.246,.265,10);
   u.rotation.z=s*.413;u.rotation.x=.34
  }
  const throat=clayMat({vertexColors:true},'skin');throat.color=c.bib.color;
  this.chest=mesh(p,geo('bib',()=>recess(new T.SphereGeometry(1,20,13),
   (x,y,z)=>smooth(.02,.68,y)+smooth(.54,.94,-y)*.58)),throat,0,-.017,-.412,.337,.394,.352);
  c.feet.vertexColors=true;
  this.tail=tailMesh(p);
  this.legs=[];
  for(const a of [-1,1])for(const b of [-1,1]){
   const upper=orb(p,c.fur,0,0,0,.14,.271,.14,14);
   const lower=orb(p,c.fur,0,0,0,.114,.242,.12);
   const heel=orb(p,c.fur,0,0,0,.123,.135,.124);
   const paw=group(p);
   // One heel drawn up into the ankle. Leave the pad and toes free to
   // compress on landing without a second ball showing over the foot.
   const sock=geo('pressed-paw',()=>{
    const g=new T.SphereGeometry(1,16,12),pos=g.attributes.position;
    for(let j=0;j<pos.count;j++){
     const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
     const lift=Math.max(0,y);
     pos.setXYZ(j,.184*x*(1-.084*lift),.13*y+.077*lift*lift,
      -.029+.199*z*(1-.162*lift)+.047*lift*lift)
    }
    g.computeVertexNormals();
    return recess(g,(x,y,z)=>smooth(.018,-.126,y)*.82+smooth(-.131,-.214,z)*.34)
   });
   mesh(paw,sock,c.feet,0,0,0);
   orb(paw,0xda8389,0,-.117,-.019,.076,.016,.066,10);
   for(let i=-1;i<=1;i++){
    const bead=geo('toe',()=>recess(new T.SphereGeometry(1,12,7),
     (x,y,z)=>smooth(.54,.945,Math.abs(x))*.86+smooth(-.05,-.831,y)*.63));
    const toe=mesh(paw,bead,c.feet,i*.109,-.018,-.149+.024*Math.abs(i),.081,.104,.109-i*a*.004);
    toe.rotation.y=-i*.163;
    orb(paw,0xf5a9a0,i*.091,-.109,-.152+.016*Math.abs(i),.032,.015,.032,8)
   }
   this.legs.push({upper,lower,heel,paw,a,b})
  }
  this.head=group(p,0,.434,-.572);
  const h=this.head;
  this.face=mantle(h,0,0,0,.604,.526,.516,id?66:108).geometry;
  muzzle(h,c.muzzle,c.footDot);
  this.marks=tabbyMarks(h,c.mark);
  if(!id&&!stage){
   this.dusted=[];
   const smudge=(parent,x,y,z,r)=>{
    const dust=group(parent,x,y,z);
    for(let i=0;i<6;i++)orb(dust,0xfff9e0,r*.412*i,r*sin(i*2.33)*.52,-r*.118*i,r*(.781+.331*cos(i)),r*.728,r*.663,8);
    dust.visible=false;this.dusted.push(dust)
   };
   smudge(h,-.107,-.042,-.513,.045);
   smudge(h,.097,-.08,-.508,.024);
   for(const {paw}of this.legs)smudge(paw,-.078,.159,-.069,.056)
  }
  this.ears=[];this.eyes=[];this.earTufts=[];this.cheeks=group(h);
  for(let s of [-1,1]){
   const ear=group(h,s*.332,.231,.007,0,'ear');this.ears.push(ear);
   const eg=geo('v4-ear'+s,()=>earShape(s)),outer=s<0?c.left:c.right;
   mesh(ear,eg,outer,0,0,0);
   mesh(ear,eg,0xff858c,.005*s,.047,-.068,.73,.709,.853);
   const tip=group(ear,s*.072,.41,0);this.earTufts.push(tip);
   for(let i=0;i<3;i++)orb(tip,outer,s*i*.027,.056,.022,.017,.119-i*.017,.024,8).rotation.z=-s*(.11+.26*i);
   for(let i=0;i<3;i++){
    orb(this.cheeks,c.patch,s*(.467-i*.022),-.055-i*.09,-.054,.186,.13,.227,12).rotation.z=s*(.23+.314*i)
   }
   // Rounded irises, shaded rims, separate pupils and two catchlights.
   const eye=group(h,.257*s,.013,-.466,-s*.41),pupil=group(eye);
   const lid=cord(h,'lid',c.line,[[-.103,-.013,-.004],[0,.025,-.021],[.103,-.013,-.004]],u=>.012+.007*sin(PI*u),8);
   lid.position.copy(eye.position);lid.rotation.copy(eye.rotation);
   this.eyes.push({eye,pupil,lid});
   orb(eye,ink,0,0,0,.121,.142,.052,18);
   iris(eye,s===1?c.eye:c.other);
   orb(pupil,0x231924,0,.008,-.048,.082,.098,.031,18);
   orb(pupil,0xffedca,.024,.054,-.075,.025,.03,.012,10);
   orb(pupil,0xffe5b8,-.022,-.038,-.078,.011,.012,.008,10);
   eye.traverse(part=>{
    if(!part.isMesh)return;
    const tint=part.material.color;
    part.material=glaze(!!part.geometry.attributes.color);part.material.color=tint;
   });
   orb(h,0xf78771,s*.368,-.122,-.408,.036,.019,.012).rotation.y=-s*.748;
   const whiskers=group(h,s*.257,-.177,-.479);
   if(s===1)this.washWhiskers=whiskers;
   for(let j=0;j<3;j++){
    const y=-j*.029;
    cord(whiskers,'whisker'+s+j,c.whisker,[[0,y,0],[s*.145,y+.032-.02*j,.003],
     [s*.293,y+.048-.039*j,.017],[s*(.47-.024*j),y+.055-.071*j,.059]],u=>.0121-.0086*u*u,9,6)
   }
   cord(h,'smile'+s,c.line,[[0,-.17,-.57],[s*.036,-.195,-.564],[s*.079,-.202,-.563],[s*.116,-.18,-.551]],.0105,7)
  }
  this.jaw=group(h,0,-.21,-.558);
  orb(this.jaw,0x542639,0,0,0,.061,.049,.023);
  this.tongue=orb(this.jaw,0xfc8991,0,-.017,-.018,.041,.028,.02);
  const nose=geo('button-nose',()=>{
   const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(.95+.36*p.getY(i)));
   g.computeVertexNormals();return g
  });
  this.nose=mesh(h,nose,clayMat({color:0xe74c5f},'glaze'),0,-.133,-.559,.073,.051,.044);
  orb(h,0xffaa92,.011,-.115,-.596,.018,.009,.006);
  const neck=group(p,0,.209,-.338);this.neck=neck;
  this.collar=ring(neck,c.trim,0,0,0,.423,.078,38);
  this.collar.rotation.x=PI/2-.36;
  // Sailor stripes follow the torus and the folds of the two ties.
  // Keep the old thread colours at their original save indices.
  this.bands=group(neck);
  this.bands.rotation.x=this.collar.rotation.x;
  for(let i=0;i<12;i++){
   const band=mesh(this.bands,geo('nautical-band',()=>new T.TorusGeometry(.423,.082,7,4,.221)),0xffedd4,0,0,0);
   band.rotation.z=i*PI/6
  }
  if(!id){
   this.seams=group(neck);this.seams.rotation.x=this.collar.rotation.x;
   for(let i=0;i<24;i++){
    const k=i*PI/12;
    const bead=orb(this.seams,0xffdf84,.487*sin(k),.487*cos(k),0,.042,.035,.024,8);
    bead.rotation.z=-k+.518*(i%2?1:-1)
   }
  }
  this.stripes=[];
  const knot=group(neck,.386,.066,.196);
  this.knot=knot;
  orb(knot,c.trim,0,0,0,.108,.098,.109);
  // Both ribbons start inside the knot. Bow their centres out over the
  // round shoulder so the tips stay connected when the torso squashes.
  const fold=geo('kerchief',()=>{
   const g=new T.SphereGeometry(1,10,10),pos=g.attributes.position;
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),z=pos.getZ(j),u=(pos.getY(j)+1)*.5;
    pos.setXYZ(j,.101*sin(u*2.38)+.047*x+.017*z*z,
     -.083*z*(1+.21*u)-.054*sin(u*PI),.447*u)
   }
   g.computeVertexNormals();return g
  });
  for(let i of [0,1]){
   const ribbon=mesh(knot,fold,c.trim,0,0,0,1-i*.115,1,1-i*.09);
   ribbon.rotation.x=.071+i*.687;
   for(let j=0;j<2;j++)this.stripes.push(orb(ribbon,0xffedd4,.092,-.034,.235+j*.112,.052,.098,.036,8))
  }
  this.bow=group(neck,0,-.191,-.438);
  for(const s of [-1,1])orb(this.bow,c.trim,s*.109,0,0,.133,.107,.074,16).rotation.z=s*.282;
  orb(this.bow,c.trim,0,0,-.046,.081,.079,.078);
  this.bell=group(neck,0,-.243,-.445,0,'glaze');
  orb(this.bell,0xffb122,0,0,0,.106);orb(this.bell,0x90502c,0,-.031,-.099,.022);
  ring(this.bell,0xffdd73,0,0,0,.102,.013);
  this.flower=group(h,.39,.305,-.253,-.33);
  for(let j=0;j<7;j++){const a=j*TAU/7;orb(this.flower,vanilla,.104*cos(a),.104*sin(a),0,.089,.062,.044).rotation.z=a}
  orb(this.flower,0xffae28,0,0,-.035,.082,.082,.057);
  const charm=this.charm=group(p);
  for(const s of [-1,1])orb(charm,0xffca38,s*.038,0,0,.072,.11,.052).rotation.z=-s*.55;
  charm.scale.setScalar(0);
  this.style(look||{...defaults,...others[id]});
  if(id)this.setScarf(coats[id][4]);
  this.animate(0,0)
 }
 setScarf(color){this.materials.trim.color.setHex(color)}
 style(a){
  this.look={...a};this.poseStamp=null;
  const pal=palette(a),c=this.materials;
  const colours={...pal,left:a.pattern===3?pal.mark:pal.fur,right:pal.fur,
   muzzle:a.pattern===4?0xffe5c6:pal.bib,patch:pal.base,line:ink,whisker:0xffefd1,footDot:0x754132};
  if([1,6].includes(a.pattern)&&[5,6,7,8].includes(a.fur)){
   colours.muzzle=0x795866;colours.line=0xffd6b8;colours.footDot=0xffc6b0
  }
  if(a.pattern===1&&a.fur===3)colours.whisker=0x917570;
  if(a.faro)Object.assign(colours,{left:0xe67936,right:0xe67936,fur:0xffe7bc,feet:0xfffae6,bib:0xfff2d4});
  this.bands.visible=a.trim===10&&a.wear!==4;
  if(this.seams){
   this.seams.visible=a.trim>10&&a.wear!==4;
   this.seams.children.forEach((m,i)=>{m.visible=a.trim===11||!(i%2);m.scale.x=a.trim===11?.052:.044})
  }
  for(const stripe of this.stripes)stripe.visible=a.trim>=10&&a.wear===0;
  for(const key of Object.keys(c))c[key].color.setHex(colours[key]);
  this.marks.visible=a.pattern===0;
  c.mark.color.multiplyScalar(.57);
  paint(this.face,true,a);paint(this.back,false,a);this.tail.colour(a);
  this.bodySize=this.size*[.803,1,1.102][a.build];
  this.root.scale.setScalar(this.bodySize);
  this.head.scale.setScalar([1.167,1.079,1.023][a.build]);
  this.ears.forEach(e=>e.scale.set(a.ear===1?1.09:1,a.ear===1?.64:a.ear===2?1.07:1,1));
  this.earTufts.forEach(e=>e.visible=a.ear===2);
  this.fuzz.visible=this.cheeks.visible=!!a.fluff;
  this.bell.visible=a.wear===2||a.wear===0;
  this.knot.visible=a.wear===0;this.bow.visible=a.wear===1;
  this.collar.visible=a.wear!==4;this.flower.visible=a.wear===3;
  // The adoption heart pins to the scarf or directly to the coat.
  const pin=this.charm;
  if(this.knot.visible){
   this.neck.add(pin);pin.position.set(.498,.068,.19);pin.rotation.y=1.33
  }else{
   this.torso.add(pin);pin.position.set(.378,.198,.083);pin.rotation.y=.765
  }
 }
 animate(dt,clock,stepped=false,cull=false){
  const t=poseTime(clock,stepped,this.id);
  const hold=stepped&&this.poseStamp===t;
  this.poseStamp=stepped?t:null;
  const speed=this.speed,pace=sat(speed/2.93),fast=smooth(4.6,7.25,speed),creep=this.stalk||0;
  const action=this.trick||this.autoTrick||'',active=action==='window'?'sit':action,phase=this.trickTime||0;
  const airborne=Math.abs(this.vy)>.25&&!this.climb,climb=this.climb||0;
  const still=!airborne&&!climb&&!this.route&&!this.sleeping&&speed<.22;
  const blend=1-Math.exp(-dt*10);
  const spin=this.yaw-(this.lastFacing??this.yaw);
  this.lastFacing=this.yaw;
  const turnRate=clamp(Math.atan2(sin(spin),cos(spin))/Math.max(.01,dt),-5,5);
  this.bank=lerp(this.bank||0,airborne||climb?0:turnRate*pace*.028,1-Math.exp(-dt*7));
  const g=blendGestures(this,active,still,dt,t,stepped);
  const investigating=active==='sniff'&&still;
  this.sniff=lerp(this.sniff||0,investigating?1:0,blend);
  this.peek=lerp(this.peek||0,this.hiding||this.inBasket?1:0,blend);
  const sniff=this.sniff,peek=this.peek;
  const scentPhase=(this.trick?phase:t)*14.7;
  const breathe=sin(scentPhase)*sniff,curious=this.curious&&still&&!active&&!this.hiding;
  this.nose.position.z=-.559-.014*breathe;
  this.nose.scale.x=.073+.006*breathe;
  const tilt=curious?Math.pow(Math.max(0,sin(t*1.8)),3):0;
  this.tilt=lerp(this.tilt||0,tilt,blend);
  // Start each wash at the lift, including idle grooming and the creator.
  // On interruption let the last target settle back into the walking pose.
  if(still&&active==='wash'){
   this.washStart??=clock-dt;
   this.washAge=Math.max(0,t-this.washStart);
   this.wash=smooth(0,.32,this.washAge)
  }else{
   this.washStart=null;
   this.wash=Math.max(0,(this.wash||0)-dt*4.3)
  }
  for(const key of ['sit','roll','stretch','knead','scratch','wave','blink']){
   let target=+(still&&active===key);
   if(key==='roll')target*=smooth(0,.67,phase)*smooth(3.12,2.27,phase);
   this[key]=lerp(this[key]||0,target,blend)
  }
  const {roll,stretch,knead,scratch:claw,wave}=this;
  const reach=this.pull?.reach||0,tug=this.pull?.draw||0;
  const dip=this.seaside?.dip||0,shake=this.seaside?.shake||0,shock=this.seaside?.shock||0;
  const beatOfPaw=this.seaside?.beat||0;
  const flick=shake?sin(24*(stepped?Math.floor(beatOfPaw*12)/12:beatOfPaw)):0;
  const cleaning=this.wash,sit=Math.max(this.sit,wave*.98,cleaning*.8);
  this.rest=lerp(this.rest,this.sleeping?1:0,blend);
  const nap=this.rest,eat=this.eating||0;
  this.landing=Math.max(0,(this.landing||0)-dt);
  const squash=Math.max(this.squeeze||0,this.crouch||0,sin(PI*this.landing/.29)*.85,creep*.75);
  this.step+=dt*speed*lerp(4.37,2.76,fast);
  const beat=this.step;
  this.happy=Math.max(0,this.happy-dt);this.pat=Math.max(0,this.pat-dt);
  const hop=this.hop>0?sin(PI*this.hop/.58)*.287:0;
  this.hop=Math.max(0,this.hop-dt);this.call=Math.max(0,(this.call||0)-dt);
  const lift=airborne?0:(.066+.056*fast)*Math.abs(sin(beat))*(1-.79*creep)*pace;
  const y0=.716-.091*dip+.052*shock-.09*sniff-peek*(.166+.126*cos(t*2.7))+lift+.013*sin(3.05*clock+this.id)-squash*.19+climb*.38-nap*.284-.135*stretch-.209*sit-.191*roll+claw*.141-.066*knead;
  this.root.position.set(this.x,this.y+hop-(this.nestled||0),this.z);this.root.rotation.y=this.yaw;
  // All timers and paths have advanced. No need to solve hidden feet
  // or bend a hidden tail. Always draw a fresh pose on first return.
  if(cull&&!inShot(this)){
   if(this.blob)this.blob.visible=this.contact.visible=false;
   this.poseStamp=null;return
  }
  const lick=cleaning?washing(this):0;
  if(!cleaning&&this.washWhiskers.rotation.y)this.washWhiskers.rotation.y=0;
  const p=this.torso;
  // Soft tissue settles around planted limbs. Keep the skeleton, camera
  // and collision volume independent of this short change of shape.
  const load=sat(.75*squash+.42*sit+.48*nap+.86*g.loaf+.38*g.belly+.55*g.pounce);
  this.body.scale.set(.432*(1+.109*load),.415*(1-.165*load),.789*(1+.074*load));
  p.position.set(roll*.382-.037*dip-.081*shake,y0+(nap&&inCove(this.x,this.z)?.071*nap:0),sit*.018);
  p.rotation.x=(airborne?clamp(this.vy*.051,-.407,.394):.041*pace*sin(beat*2)-squash*.107+climb*1.054)+.417*sit-.108*dip+.133*shake-.437*stretch+.938*claw-.118*knead;
  p.rotation.y=.041*pace*cos(beat)*(1-fast);
  p.rotation.z=this.bank+.029*pace*sin(beat)+(this.crouch||0)*.065*sin(t*24)+roll*(2.76+.26*sin(phase*6))+.08*knead*sin(t*8);
  gestureBody(this,g,t);
  if(this.squeeze){
   this.body.scale.x*=1-.122*this.squeeze;
   p.position.z-=.135*this.squeeze
  }
  if(reach){
   p.position.y+=.103*reach-.068*tug;
   p.rotation.x+=.307*reach-.149*tug;
   p.rotation.z+=.073*reach
  }
  invert.copy(p.quaternion).invert();
  const base=this.preview?null:support(this.x,this.z,this.y);
  const floor=this.preview||this.sailing?this.y:base?heightAt(base,this.x,this.z):terrain(this.x,this.z);
  const sand=!base&&!this.preview&&!this.sailing&&(inCove(this.x,this.z)||this.z< -54);
  const at=(x,z)=>sand?terrain(x,z):base?.surface?.(x,z)??floor;
  this.base=base;this.floor=floor;this.pawsDown=!airborne&&climb<.1&&!this.inBasket;
  if(!this.preview)for(const b of [this.blob,this.contact]){
   b.position.set(this.x,floor+(base?.kind==='deck'?.075:base?.house?.047:.022),this.z);
   b.rotation.set(-PI/2-Math.atan((at(this.x,this.z+.07)-at(this.x,this.z-.07))/.14),0,Math.atan((at(this.x+.07,this.z)-at(this.x-.07,this.z))/.14),'ZXY');
   if(!base?.surface&&!sand)b.rotation.set(-PI/2,this.yaw,0,'YXZ');
   b.visible=!this.inBasket&&climb<.1&&(b===this.blob||this.y-floor<.35)
  }
  for(const {a,b,upper,heel,lower,paw} of this.legs){
   const fore=b===-1;
   const walkPhase=beat+((a*b===1)?0:PI)+b*(1-pace)*.59;
   const gallop=beat+(fore?0:PI)+a*.49;
   const stride=lerp(sin(walkPhase),sin(gallop),fast);
   const recover=lerp(Math.max(0,cos(walkPhase)),Math.max(0,cos(gallop)),fast);
   const walking=sat(speed/.86);
   let z=b*.414-stride*walking*(.343+fast*.157-.104*creep);
   let y=.112+recover*walking*(.171+fast*.087-.053*creep),x=.225*a;
   if(fore){
    z-=stretch*.64+knead*.149;
    y+=knead*(.099+.098*sin(t*8*a));
    z+=.035*knead*cos(t*8*a)-.027*sit+.157*nap;x-=a*.016*sit;
    // Shift weight onto the front toes when sitting quietly. Washing
    // and waving keep their own planted stance and wrist targets.
    z-=.347*g.bow;x+=a*.076*g.bow;
    const settled=this.sit*(1-cleaning)*(1-wave);
    z-=settled*(.046+.012*a);x+=a*.028*settled;
   }else{
    z-=.307*sit+.224*nap+.215*claw;
    x+=.119*a*sit
   }
   if(g.loaf){z=lerp(z,b*.193,g.loaf);x*=1-.414*g.loaf}
   if(g.fluff){
    const bounce=g.time*12.62+a*b*PI*.5;
    y+=.102*g.bob+.14*g.fluff*Math.max(0,sin(bounce));x+=g.fluff*(a*.076-.118*cos(bounce))
   }
   if(g.pounce){z+=.099*g.pounce*b;if(!fore){x+=g.wiggle*.062;y+=.067*Math.max(0,a*g.wiggle)}}
   if((base?.surface||sand)&&!airborne&&!climb){
    const ox=(x*cos(this.yaw)+z*sin(this.yaw))*this.bodySize,oz=(z*cos(this.yaw)-x*sin(this.yaw))*this.bodySize;
    y+=clamp((at(this.x+ox,this.z+oz)-floor)/this.bodySize,-.167,.167)
   }
   // Transform a planted world-space foot to the torso, then solve the elbow
   // or hock in its swing plane. This keeps the pads level on sloping roofs.
   foot.set(x,y,z).sub(p.position).applyQuaternion(invert);
   if(airborne)foot.set(a*.221,-.32+.117*sin(beat+a),b*(.668+.21*sat(1-Math.abs(this.vy)*.13))+a*.071);
   if(climb)foot.lerp(scratch.set(a*.231,-.492+.074*cos(walkPhase),b*.487+.199*sin(walkPhase)),climb);
   const curl=Math.max(roll,g.belly);
   foot.lerp(scratch.set(.229*a,-.408+.117*sin(t*6+a+2*b),.282*b+.05*sin(t*4)),curl);
   if(fore){
    if(reach&&a===-1){
     // Use the ring height in world units so every build reaches it.
     const height=(1.084-.263*tug)/this.bodySize;
     foot.lerp(scratch.set(-.532,height,-1.16).sub(p.position).applyQuaternion(invert),reach);
     foot.x-=.491*reach*(1-reach)
    }
    if(claw)foot.lerp(scratch.set(a*.232,-.395+.051*sin(t*15+a),-.843+.152*sin(t*14+a*1.58)),claw);
    if(a===1){
     if(g.tap)foot.lerp(scratch.set(.321,-.433+.15*cos(8.47*g.time),-1.018+.104*cos(8.47*g.time)),g.tap);
     if(cleaning){
      foot.lerp(wrist.position,cleaning);
      // Go around the collar on the way up and down.
      const out=cleaning*(1-cleaning);
      foot.x+=.41*out;foot.z-=.49*out
     }
     foot.lerp(scratch.set(.772+.127*sin(t*7),.162+.051*cos(t*7),-.932),wave);
     // Test the shallows with one forepaw. The other three stay
     // planted until the hop. Shake water out towards the side.
     if(dip)foot.lerp(scratch.set(.323,-.493,-1.121),dip);
     if(shake)foot.lerp(scratch.set(.516+.066*flick,-.32+.128*flick,-.801+.073*flick),shake);
     if(this.pat>0)foot.lerp(scratch.set(.22,-.232,-1.073),sin(PI*this.pat/.55))
    }
   }
   hip.set(.212*a,-.006,.377*b);
   const dy=foot.y-hip.y,dz=foot.z-hip.z,length=Math.max(.01,Math.hypot(dy,dz));
   const bend=clamp(Math.sqrt(Math.max(0,.36*.36-.25*length*length)),.031,.216);
   joint.lerpVectors(hip,foot,.518);joint.z+=b*dy*bend/length;joint.y-=b*dz*bend/length;
   if(fore&&a===1&&cleaning)joint.lerp(elbow,cleaning);
   muscle(upper,hip,joint,fore?.15:.176+.047*sit);
   const weight=this.pawsDown?sat(1-(y-.112)*8)*(1-curl)*(1-claw)*(fore&&a===1?1-Math.max(wave,cleaning,dip,shake,g.tap):1):0;
   const squeeze=weight*(.062+.037*load);
   paw.scale.set(1+.8*squeeze,1-squeeze,1+.39*squeeze);
   muscle(lower,joint,foot,.122);heel.position.copy(joint);paw.position.copy(foot);
   paw.quaternion.copy(invert);
   if(airborne)paw.rotation.x+=b*.64;
   if(fore&&a===1){
    if(wave)paw.rotation.x+=1.81*wave;
    paw.rotation.x+=.52*dip+shake*(.58+.633*flick);
    paw.rotation.z+=shake*(.182+.29*flick);
    if(cleaning)paw.quaternion.slerp(wrist.quaternion,cleaning*(1-wave))
   }
   if(fore)paw.rotation.x+=claw*1.12;
   paw.rotation.z+=roll*2.81+2.99*g.belly;
   if(fore)paw.rotation.x+=g.loaf*.942+.56*g.tap*(a===1)
  }
  this.neck.position.y=.179-.15*sit-(.123+.284*(this.head.scale.x-1.079))*cleaning;
  this.neck.position.z=-.342-.034*sit+.032*cleaning;
  this.neck.rotation.x=-.65*claw-.14*sit-.42*climb;
  const head=this.head;
  let ly=0,lx=0;
  if(this.attention&&(still||pace<.81&&!airborne&&!climb)){
   const d=this.attention;
   gaze.set(d.x-this.x,d.y-this.y-1.05,d.z-this.z);
   const ang=Math.atan2(-gaze.x,-gaze.z)-this.yaw;
   const rel=Math.atan2(sin(ang),cos(ang));
   if(Math.abs(rel)<1.98){
    ly=clamp(rel,-.76,.76);lx=clamp(Math.atan2(gaze.y,Math.hypot(gaze.x,gaze.z)),-.38,.327)
   }
  }
  this.lookYaw=turn(this.lookYaw,ly*(1-.71*pace),1-Math.exp(-dt*5.3));
  this.lookPitch=lerp(this.lookPitch,lx,1-Math.exp(-dt*5.1));
  // The root, turn solver, leg IK, leaps, balance and action timers above
  // run every frame. These local transforms can stay on the last pose.
  if(hold)return;
  const look=(1-nap)*(1-roll)*(1-eat)*(1-claw)*(1-Math.max(g.belly,g.tuck,g.loaf,g.pounce,g.brush));
  const listening=stepped&&still&&(active===''||active==='sit')&&!peek;
  const listen=listening?listenPose(t,this.id):0;
  const lead=listening?listenPose(t+1/12,this.id):0;
  const settle=listening?listenPose(t-2/12,this.id):0;
  head.position.set(.019*pace*sin(beat),.435-.435*roll-.177*nap-.339*eat+.071*stretch-.085*sit,-.549-.189*eat-.095*stretch+.142*nap+.05*sit);
  head.position.z-=.165*sniff+.042*breathe-.235*peek;
  head.position.y+=.11*peek+.022*breathe-.096*sniff;
  if(this.hiding&&this.returnSpot?.orbit){
   // Tuck the chin back over the chest. Unlike the square box the reed
   // basket narrows at the front, close to the eyes of a larger cat.
   head.position.z+=.278*peek;
   head.position.y+=peek*(.184+.084*sin(t*2.571)+Math.max(0,1-this.bodySize)*.54);
  }
  head.rotation.y=look*(this.lookYaw+(1-pace)*(.109*sin(t*1.61+this.id)+.049*sin(2*t)+.129*listen))+nap*.89+.316*roll;
  head.rotation.x=-.17*sniff+.055*breathe+look*this.lookPitch+.037*sin(beat*2)*pace+.047*sin(2.2*t)+this.happy*.067-.72*climb-.337*sit+.113*stretch-.89*claw-.132*nap-eat*(.747+.14*sin(t*11));
  head.rotation.z=.195*this.tilt+.103*listen-.56*this.bank+(this.happy>0?.173*sin(4*t):.042*sin(1.98*t))-.204*nap+wave*.184+.091*roll;
  if(this.squeeze){
   head.position.y-=.114*this.squeeze;head.rotation.x+=.131*this.squeeze
  }
  if(reach){
   head.position.x+=.153*reach;
   head.rotation.y+=.461*reach;
   head.rotation.x-=.164*reach+.138*tug;
   head.rotation.z-=.236*reach
  }
  if(cleaning){
   head.position.lerp(washHead.position,cleaning);
   head.quaternion.slerp(washHead.quaternion,cleaning)
  }
  if(dip||shake||shock){
   head.position.y+=.069*shock-.093*dip;
   head.position.z+=.061*shake-.083*dip;
   head.rotation.x=lerp(head.rotation.x,-.496,dip)+.201*shock-.12*shake;
   head.rotation.y=lerp(head.rotation.y,-.238,dip)+shake*(.174+.067*flick);
   head.rotation.z+=.116*dip-.205*shock+shake*(.216+.045*flick)
  }
  gestureFace(this,g,t);
  if(this.carrying||this.gripping){
   const grip=this.gripping||0;
   head.rotation.x-=.558*grip+.067;
   head.rotation.z+=.053*sin(4.164*t);
   head.position.y-=.188*grip
  }
  const tongue=cleaning*lick;
  if(tongue||this.tongue.rotation.x){
   this.tongue.position.set(0,-.017-.052*tongue,-.018-.035*tongue);
   this.tongue.scale.set(.041,.028+.055*tongue,.02+.01*tongue);
   this.tongue.rotation.x=.55*tongue
  }
  this.jaw.scale.y=(this.carrying?.38+.22*sat(this.call*6):sat(this.call*6))+g.talk*(.48+.48*sin(g.time*32.483))+tongue+.52*eat*Math.abs(sin(t*11));
  this.jaw.scale.x=this.jaw.scale.y>.01?1:0;
  for(let i=0;i<2;i++){
   const blink=Math.max(g.wink,.713*shock,.376*shake,this.blink,this.petal?.blink||0,stepped?blinkPose(t,this.id):smooth(.16,0,Math.abs((t+this.id*.67)%4.33-.23)),sat(this.happy*1.35-.82),nap,cleaning*.93,roll*.77);
   const {eye,pupil,lid}=this.eyes[i];
   lid.visible=blink>.69;eye.visible=!lid.visible;
   eye.scale.y=1-.927*blink;
   pupil.scale.x=.931+.078*cos(.53*t+this.id)-.156*creep;
   pupil.position.x=(i?-.013:.013)-this.lookYaw*.016;
   pupil.position.y=this.lookPitch*.023;
   const ear=this.ears[i];
   ear.rotation.z=(i?-1:1)*(.074+.267*Math.pow(Math.max(0,sin(t*3.41+i*.82+this.id)),24)+.233*fast+.246*nap+.381*g.fluff+.158*g.wiggle);
   if(this.petal){
    const flick=this.petal.ear;
    ear.rotation.z-=flick*(i?.183:.213);
    pupil.position.x-=this.lookYaw*.012;
    pupil.position.y+=this.lookPitch*.031
   }
   ear.rotation.x=(this.sailing?.175+.143*sin(8.92*t+i):0)+.37*g.flap+.45*g.fluff-.119*g.chatter+.382*shock+.28*shake-.17*sniff-.116*this.tilt+fast*.45+nap*.22-.17*creep;
   ear.rotation.y=this.lookYaw*.49+.172*breathe*(i?-1:1)+(i?-1:1)*.197*sin(t*2.62+i)+(i?.28:.097)*lead
  }
  this.knot.rotation.x=this.sailing?-.373-.192*sin(t*7.8)-.077*sin(t*13.1):0;
  this.knot.rotation.z=this.sailing?.206*sin(t*5.1):.44*g.tremor;
  this.tail.bend((u,pos)=>{
   const fold=Math.max(nap,sit,claw,peek,g.loaf),flat=Math.max(airborne?1:0,creep,fast*.79,climb,roll,g.belly,g.pounce*.68);
   const sway=sin(t*2.8+u*3)+.193*sin(t*6.23+u)-settle*1.107*u*u;
   const x=lerp(.519*u*sin(u*2.32)+.177*u*sway+.105*pace*sin(beat+u*2)*u,.63*sin(u*2.26),fold);
   const y=lerp(lerp(.109+.868*sin(u*1.59)-.105*u*u+.083*sway*u+.136*this.happy*u,.071+.121*sin(u*4+t*2.16),flat),
    -.009-.28*sin(u*2.71)+.347*sit*u+.558*claw*u,fold);
   const z=lerp(.565+(.662+.696*flat)*u+.235*sin(PI*u),.49+.31*sin(PI*u)-.714*u*u,fold);
   pos.set(x*(1-.63*roll)-this.bank*2.4*u*u+.295*g.wiggle*u*u+.105*g.flap*sin(23.24*g.time-u*6)*u,
    y+.327*g.fluff*u+.083*g.talk*sin(u*PI),z);
   if(this.nestled)pos.y+=this.nestled*1.622*u;
   if(g.bow)pos.y+=.405*u*g.bow;
   if(nap&&this.onQuilt){
    // Wrap the tip round the forepaws, clear of both sleeping neighbours.
    const b=2.258*u;
    pos.lerp(scratch.set(.643*sin(b),.027-.255*sin(2.486*u),.532*cos(b)-.314*u*u),nap)
   }
   if(this.tailBuddy){
    pos.x=lerp(pos.x,this.tailBuddy*(.846*sin(1.58*u)+.039*sin(t*2.58)*u),nap);
    pos.z+=nap*.603*u*u
   }
   // Curl up over one shoulder when sitting, with a slow, loose tip.
   // Keep it low for naps and grooming. The bobtail follows the root.
   const curl=sit*(1-cleaning)*(1-peek)*(1-nap)*(1-roll);
   if(curl){
    const q=1-u,b=3*u*q*q,c=3*u*u*q,d=u*u*u;
    pos.lerp(scratch.set(.983*b+.623*c+(1.11+.071*sway)*d,
     .019*q*q*q-.193*b+.803*c+(1.319+.069*sway)*d,
     .557*q*q*q+.826*b+.404*c+.126*d),curl)
   }
  })
 }
}
// Keep one set of instance buffers for the town cats. The creator uses the
// identical model directly in a separate scene and shares the WebGL renderer.
let pads;
const padMatrix=new T.Matrix4();
export function prepareCats(){
 pads=new T.InstancedMesh(new T.PlaneGeometry(),contactInk,all.length*4);
 pads.name='Paw contacts';pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
 pads.frustumCulled=false;scene.add(pads);
 const list=new Map();
 for(const a of all){
  a.root.removeFromParent();
  a.root.traverse(m=>{
   if(!m.isMesh)return;
   m.userData.cat=a;
   const key=m.geometry.id+':'+(m.material.isMeshPhongMaterial?'eye':m.material.userData.pressed);
   if(!list.has(key))list.set(key,[]);list.get(key).push(m)
  })
 }
 for(const arr of list.values()){
  const g=arr[0].geometry;
  const obj=new T.InstancedMesh(g,arr[0].material.isMeshPhongMaterial?glaze(!!g.attributes.color):clayMat({side:arr[0].material.side,vertexColors:!!g.attributes.color},arr[0].material.userData.pressed),arr.length);
  // The cat often fills the foreground. Draw the opaque parts early so
  // they can mask expensive lighting on the courtyard behind them.
  obj.renderOrder=-1;
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;obj.receiveShadow=true;
  arr.forEach((m,i)=>obj.setColorAt(i,m.material.color));scene.add(obj);
  const far=arr[0].userData.cat.id&&g.userData.baseShape?farCoat(g):null;
  anim.push([obj,arr,far])
 }
}
export function setCatStage(destination,friend){
 destination.add(pads);
 for(const [obj] of anim)destination.add(obj);
 for(const a of all){
  const stage=(!a.id||a===friend)?destination:scene;
  stage.add(a.blob,a.contact)
 }
}
// Use the final animated paw transforms, not the centre of the body. Shrink
// the occlusion on the upstroke and clip it at ledges or when airborne.
function pawShadows(a){
 const {base,bodySize:size,contact,floor}=a;
 if(!a.pawsDown||!contact.visible)return;
 for(const {paw} of a.legs){
  foot.set(0,0,-.064).applyMatrix4(paw.matrixWorld);
  if(base&&!inside(base,foot.x,foot.z,.02))continue;
  const ground=!base&&!a.sailing&&(floor<0||a.z< -54)?terrain(foot.x,foot.z):base?.surface?.(foot.x,foot.z)??floor;
  const reach=clamp(1-(foot.y-ground-.113*size)/(.17*size),0,1);
  if(reach<.06)continue;
  foot.y=ground+contact.position.y-floor+.002;
  scratch.set(size*.701*reach,size*.804*reach,1);
  padMatrix.compose(foot,contact.quaternion,scratch);
  pads.setMatrixAt(pads.count++,padMatrix)
 }
}
export function drawCats(stage=scene,state){
 pads.count=0;
 for(const a of all){
  if(a.absent||a.blob.parent!==stage){a.visible=false;continue}
  a.visible=inShot(a)&&(!a.id||stage!==scene||!screened(a.x,a.y+1,a.z,2.5));
  if(a.visible){a.root.updateMatrixWorld();pawShadows(a)}
 }
 if(state&&stage===scene)castShadows(all,state.people,state.guests||state.customers);
 pads.visible=pads.count>0;pads.instanceMatrix.needsUpdate=true;
 for(const [obj,arr,far]of anim){
  let n=0;
  for(const m of arr)if(m.userData.cat.visible&&m.visible&&m.parent.visible&&m.parent.parent?.visible!==false){
   obj.setMatrixAt(n,m.matrixWorld);obj.setColorAt(n++,m.material.color)
  }
  if(far&&n){
   const c=arr[0].userData.cat,dist=c.root.position.distanceToSquared(camera.position);
   obj.geometry=dist>(obj.geometry===far?121:144)?far:arr[0].geometry
  }
  obj.count=n;obj.visible=n>0;
  if(n){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
 }
}
