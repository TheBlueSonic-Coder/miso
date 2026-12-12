import {T,scene,camera,group,orb,cyl,mesh,ring,shade,geo,PI,TAU,cos,sin,v,clamp,lerp,floorAt,support} from './engine.js';
export const coats=[
 [0xff9337,0xc85324,0xfff1d1,0xffb278,0xe93838],
 [0x475678,0x273653,0xfff8e6,0x738195,0x32baaa],
 [0xfff1cf,0xad805b,0xfff6e1,0xd9ac84,0x709cec],
 [0xb8bbc9,0x616880,0xfff8eb,0xdad8d0,0xf5a627],
 [0x422f42,0x271e32,0x604255,0x695367,0xd765ae],
 [0xf2b779,0x88412e,0xffefdb,0xffcd8a,0x67b764]
];
import {defaults,palette,eyes} from './looks.js';
const ink=0x271e32,vanilla=0xfff5db,pink=0xffa39c;
const others=[null,{fur:5,mark:6,eye:1,other:1},{pattern:4,fur:7,eye:3,other:3,fluff:1,tail:1},{pattern:0,fur:4,mark:5,eye:0,other:0,ear:1},{pattern:1,fur:6,eye:1,other:1,ear:2,tail:1},{pattern:3,fur:0,mark:8,eye:2,other:4}];
const all=[],anim=[];
const sat=n=>clamp(n,0,1),smooth=(a,b,u)=>{let t=sat((u-a)/(b-a));return t*t*(3-2*t)};
const turn=(a,b,w)=>a+Math.atan2(sin(b-a),cos(b-a))*w;
function mantle(p,x,y,z,rx,ry,rz,detail){
 const g=new T.SphereGeometry(1,detail,Math.round(detail*.68));
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
 const m=mesh(p,g,new T.MeshLambertMaterial({vertexColors:true}),x,y,z,rx,ry,rz);
 m.frustumCulled=false;return g
}
// Paint continuous markings in local surface coordinates, including the back of the head.
function paint(g,head,a){
 const {fur,mark,bib,cream}=palette(a),base=new T.Color(fur),stripe=new T.Color(mark),chest=new T.Color(bib),white=new T.Color(cream);
 const p=g.attributes.position,col=g.attributes.color,tmp=new T.Color();
 const mix=(c,n)=>tmp.lerp(c,sat(n));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
  const wave=.06*sin(9*x+4*y+z*3)+.043*cos(z*13-5*x);
  tmp.copy(base);
  if(a.pattern===0){
   if(head){
    const h=z<0?.43:.04,front=y+(.02-ax*.14),len=smooth(h-.05,h+.15,front);
    const arc=ax-.094*(1-y);
    const band=Math.min(ax*.88,Math.abs(arc-.239),Math.abs(arc-.48));
    const crown=smooth(.092*len+.009,.092*len-.024,band)*len;
    const cheek=smooth(.53,.87,ax)*smooth(.07,.029,Math.min(Math.abs(y-.148*z+.009),Math.abs(y-.123*z-.226)));
    mix(stripe,Math.max(cheek,crown))
   }else{
    const phase=3.65*PI*(z+.026*cos(x*5)+.045*y);
    mix(stripe,smooth(.5,.684,cos(phase))*smooth(-.32,.17,y+.128*sin(9*z)));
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
   const blaze=head?Math.max(-y-.138+.083*sin(4*x),.23-ax-y*.58-(a.pattern===2?0:.16))-.76*Math.max(0,z+.5):
    Math.max(-y-.39,.55-ax-.52*y-1.4*(z+1));
   mix(chest,smooth(.0,.041,blaze))
  }
  tmp.multiplyScalar(.9+.11*(y*.5+.5));
  col.setXYZ(i,tmp.r,tmp.g,tmp.b)
 }
 col.needsUpdate=true
}
function earShape(s){
 const pts=[],faces=[];
 for(let i=0;i<=10;i++){
  const t=i/10,f=Math.pow(1-.984*t,.74);
  for(let j=0;j<18;j++){const a=j*TAU/18;pts.push(.219*f*cos(a)+s*.078*t,.469*t,.151*f*sin(a)+.036*t)}
  if(i)for(let j=0;j<18;j++){let a=(i-1)*18+j,b=(i-1)*18+(j+1)%18;faces.push(a,a+18,b,b,a+18,b+18)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals();return g
}
function tailMesh(p){
 const n=36,m=14,g=new T.BufferGeometry(),idx=[];
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m;
  idx.push(a,b,a+m,b,b+m,a+m)
 }
 const count=m*(n+1);
 const attrs=['position','normal','color'].map(name=>{
  const a=new T.BufferAttribute(new Float32Array(count*3),3);g.setAttribute(name,a);return a
 });
 const [pos,nor,col]=attrs;
 g.setIndex(idx);
 const tail=mesh(p,g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0);
 tail.frustumCulled=false;let typ=0;
 function colour(a){
  const {fur,mark,cream}=palette(a);
  typ=a.tail;
  const rings=[0,3,5,6].includes(a.pattern);
  for(let i=0;i<=n;i++){
   const c=new T.Color(i>26&&[0,2,3,5].includes(a.pattern)?cream:rings&&i%8>=5?mark:fur);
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
   const r=typ===1?.131+.066*sin(PI*u):.117-.012*u;
   for(let j=0;j<m;j++){
    const a=TAU*j/m;
    radial.copy(e1).multiplyScalar(cos(a)*cos(k)).addScaledVector(e2,sin(a)*cos(k)).addScaledVector(tangent,sin(k));
    pos.setXYZ(i*m+j,center.x+r*radial.x,center.y+r*radial.y,center.z+r*radial.z);
    nor.setXYZ(i*m+j,radial.x,radial.y,radial.z)
   }
  }
  nor.needsUpdate=pos.needsUpdate=true
 }
 return {bend,colour}
}
function muscle(m,a,b,r){
 m.position.copy(a).lerp(b,.5);m.scale.set(r,.095+a.distanceTo(b)/2,r);
 m.quaternion.setFromUnitVectors(up,scratch.subVectors(b,a).normalize())
}
const up=v(0,1,0),scratch=v(),joint=v(),foot=v(),hip=v(),invert=new T.Quaternion(),gaze=v();
export class Cat{
 constructor(id,x,z,size=1,look=null,stage=null){
  this.id=id;this.x=x;this.z=z;
  this.y=this.vy=this.yaw=this.speed=this.step=this.hop=this.happy=this.pat=this.lookYaw=this.lookPitch=this.rest=0;
  this.size=size;this.preview=!!stage;this.root=group(stage||scene);this.torso=group(this.root);
  if(!stage){
   this.blob=shade(scene,x,z,1.74*size,2.43*size);this.contact=shade(scene,x,z,.98*size,1.7*size);
   all.push(this)
  }
  const p=this.torso;
  this.materials={};
  for(const role of ['fur','bib','mark','feet','eye','other','trim','left','right','muzzle','patch','line','whisker','footDot']){
   this.materials[role]=new T.MeshLambertMaterial()
  }
  const c=this.materials;
  this.back=mantle(p,0,0,0,.406,.405,.799,id?54:102);
  this.fuzz=group(p);
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const u=orb(this.fuzz,j===0?c.bib:c.fur,s*(.276+.023*j),.042-j*.044,-.49+.26*j,.141,.246,.265,10);
   u.rotation.z=s*.413;u.rotation.x=.34
  }
  this.chest=orb(p,c.bib,0,-.017,-.412,.337,.394,.352,20);
  this.tail=tailMesh(p);
  this.legs=[];
  for(const a of [-1,1])for(const b of [-1,1]){
   const upper=orb(p,c.fur,0,0,0,.14,.271,.14,14);
   const lower=orb(p,c.fur,0,0,0,.114,.242,.12);
   const heel=orb(p,c.fur,0,0,0,.123,.135,.124);
   const paw=group(p);
   orb(paw,c.feet,0,0,-.029,.155,.116,.181,16);
   orb(paw,c.feet,0,.06,.019,.119,.148,.119);
   orb(paw,0xda8389,0,-.106,-.019,.07,.013,.062,9);
   for(let i=-1;i<=1;i++){
    orb(paw,c.feet,i*.076,-.014,-.137+.023*Math.abs(i),.071,.092,.083,10);
    orb(paw,0xf5a9a0,i*.066,-.092,-.145+.018*Math.abs(i),.029,.012,.032,8)
   }
   this.legs.push({upper,lower,heel,paw,a,b})
  }
  this.head=group(p,0,.434,-.572);
  const h=this.head;
  this.face=mantle(h,0,0,0,.569,.497,.505,id?66:124);
  this.ears=[];this.eyes=[];this.earTufts=[];this.cheeks=group(h);
  for(let s of [-1,1]){
   const ear=group(h,s*.314,.234,.014);this.ears.push(ear);
   const eg=geo('v4-ear'+s,()=>earShape(s)),outer=s<0?c.left:c.right;
   mesh(ear,eg,outer,0,0,0);orb(ear,outer,s*.075,.451,.034,.027,.036,.029);
   mesh(ear,eg,pink,0,.024,-.061,.72,.733,.828);
   const tip=group(ear,s*.072,.41,0);this.earTufts.push(tip);
   for(let i=0;i<3;i++)orb(tip,outer,s*i*.027,.056,.022,.017,.119-i*.017,.024,8).rotation.z=-s*(.11+.26*i);
   for(let i=0;i<3;i++){
    orb(this.cheeks,c.patch,s*(.467-i*.022),-.055-i*.09,-.054,.186,.13,.227,12).rotation.z=s*(.23+.314*i)
   }
   // Rounded irises, shaded rims, separate pupils and two catchlights.
   const eye=group(h,.232*s,.018,-.464,-s*.425),pupil=group(eye);
   this.eyes.push({eye,pupil});
   orb(eye,ink,0,0,0,.114,.143,.047,23);
   orb(eye,s===1?c.eye:c.other,0,-.006,-.006,.101,.121,.053,25);
   orb(pupil,ink,0,.006,-.039,.068,.099,.032,23);
   orb(pupil,0xffffff,.031,.056,-.068,.031,.034,.012,13);
   orb(pupil,0xfffeef,-.031,-.03,-.07,.013,.014,.007,9);
   orb(h,c.muzzle,s*.099,-.128,-.438,.17,.134,.109,20);
   orb(h,0xf49287,s*.346,-.099,-.375,.054,.023,.013).rotation.y=-s*.748;
   for(let j=0;j<3;j++){
    const q=orb(h,c.whisker,s*(.481-j*.028),-.122-j*.049,-.425,.226-.015*j,.006,.006,9);
    q.rotation.y=-s*.36;q.rotation.z=s*(.146-j*.17);
    orb(h,c.footDot,s*(.149+.049*(j%2)),-.132-j*.028,-.539+.018*(j%2),.011)
   }
   const mouth=orb(h,c.line,s*.049,-.16,-.548,.056,.011,.009);
   mouth.rotation.z=.22*s
  }
  this.jaw=group(h,0,-.178,-.534);
  orb(this.jaw,0x542639,0,0,0,.061,.049,.023);
  orb(this.jaw,0xfc8991,0,-.017,-.018,.041,.028,.02);
  orb(h,0xcb5b63,0,-.096,-.551,.065,.043,.034);
  orb(h,0xffaaa1,.01,-.081,-.577,.032,.012,.009);
  const neck=group(p,0,.209,-.338);this.neck=neck;
  this.collar=ring(neck,c.trim,0,0,0,.416,.064,38);
  this.collar.rotation.x=PI/2-.36;
  const knot=group(neck,.301,.021,.298,-.55);
  this.knot=knot;
  orb(knot,c.trim,0,0,0,.119,.098,.101);
  for(let i of [0,1]){
   const ribbon=orb(knot,c.trim,.099+i*.052,-.086-i*.067,.142,.089,.054,.195);
   ribbon.rotation.x=.35+i*.414;ribbon.rotation.y=.34+i*.56
  }
  this.bow=group(neck,0,-.191,-.438);
  for(const s of [-1,1])orb(this.bow,c.trim,s*.109,0,0,.133,.107,.074,16).rotation.z=s*.282;
  orb(this.bow,c.trim,0,0,-.046,.081,.079,.078);
  this.bell=group(neck,0,-.243,-.445);
  orb(this.bell,0xffb122,0,0,0,.106);orb(this.bell,0x90502c,0,-.031,-.099,.022);
  ring(this.bell,0xffdd73,0,0,0,.102,.013);
  this.flower=group(h,.39,.305,-.253,-.33);
  for(let j=0;j<7;j++){const a=j*TAU/7;orb(this.flower,vanilla,.104*cos(a),.104*sin(a),0,.089,.062,.044).rotation.z=a}
  orb(this.flower,0xffae28,0,0,-.035,.082,.082,.057);
  const charm=this.charm=group(p,.378,.198,.083);
  for(const s of [-1,1])orb(charm,0xffca38,s*.038,0,0,.072,.11,.052).rotation.z=-s*.55;
  charm.rotation.y=.765;charm.scale.setScalar(0);
  this.style(look||{...defaults,...others[id]});
  if(id)this.setScarf(coats[id][4]);
  this.animate(0,0)
 }
 setScarf(color){this.materials.trim.color.setHex(color)}
 style(a){
  this.look={...a};
  const pal=palette(a),c=this.materials;
  const colours={...pal,left:a.pattern===3?pal.mark:pal.fur,right:pal.fur,
   muzzle:a.pattern===4?0xffe5c6:pal.bib,patch:pal.base,line:ink,whisker:0xfff7e5,footDot:0xac6b5f};
  if([1,6].includes(a.pattern)&&[5,6,7,8].includes(a.fur)){
   colours.muzzle=0x795866;colours.line=0xffd6b8;colours.footDot=0xffc6b0
  }
  if(a.pattern===1&&a.fur===3)colours.whisker=0x917570;
  for(const key of Object.keys(c))c[key].color.setHex(colours[key]);
  paint(this.face,true,a);paint(this.back,false,a);this.tail.colour(a);
  this.bodySize=this.size*[.803,1,1.102][a.build];
  this.root.scale.setScalar(this.bodySize);
  this.head.scale.setScalar([1.12,1,.967][a.build]);
  this.ears.forEach(e=>e.scale.set(a.ear===1?1.09:1,a.ear===1?.64:a.ear===2?1.07:1,1));
  this.earTufts.forEach(e=>e.visible=a.ear===2);
  this.fuzz.visible=this.cheeks.visible=!!a.fluff;
  this.bell.visible=a.wear===2||a.wear===0;
  this.knot.visible=a.wear===0;this.bow.visible=a.wear===1;
  this.collar.visible=a.wear!==4;this.flower.visible=a.wear===3
 }
 animate(dt,t){
  const speed=this.speed,pace=sat(speed/2.93),fast=smooth(4.6,7.25,speed),creep=this.stalk||0;
  const active=this.trick||this.autoTrick||'',phase=this.trickTime||0;
  const airborne=Math.abs(this.vy)>.25&&!this.climb,climb=this.climb||0;
  const still=!airborne&&!climb&&!this.route&&!this.sleeping&&speed<.22;
  const blend=1-Math.exp(-dt*10);
  const spin=this.yaw-(this.lastFacing??this.yaw);
  this.lastFacing=this.yaw;
  const turnRate=clamp(Math.atan2(sin(spin),cos(spin))/Math.max(.01,dt),-5,5);
  this.bank=lerp(this.bank||0,airborne||climb?0:turnRate*pace*.028,1-Math.exp(-dt*7));
  const investigating=active==='sniff'&&still;
  this.sniff=lerp(this.sniff||0,investigating?1:0,blend);
  this.peek=lerp(this.peek||0,this.hiding?1:0,blend);
  const sniff=this.sniff,peek=this.peek;
  const scentPhase=(this.trick?phase:t)*14.7;
  const breathe=sin(scentPhase)*sniff,curious=this.curious&&still&&!active&&!this.hiding;
  const tilt=curious?Math.pow(Math.max(0,sin(t*1.8)),3):0;
  this.tilt=lerp(this.tilt||0,tilt,blend);
  for(const key of ['sit','roll','stretch','knead','scratch','wash','wave','blink']){
   let target=+(still&&active===key);
   if(key==='roll')target*=smooth(0,.67,phase)*smooth(3.12,2.27,phase);
   this[key]=lerp(this[key]||0,target,blend)
  }
  const {roll,stretch,knead,scratch:claw,wave}=this;
  const sit=Math.max(this.sit,wave*.98,this.wash*.49);
  const cleaning=Math.max(this.wash,this.groom||0);
  this.rest=lerp(this.rest,this.sleeping?1:0,blend);
  const nap=this.rest,eat=this.eating||0;
  this.landing=Math.max(0,(this.landing||0)-dt);
  const squash=Math.max(this.crouch||0,sin(PI*this.landing/.29)*.85,creep*.75);
  this.step+=dt*speed*lerp(4.37,2.76,fast);
  const beat=this.step;
  this.happy=Math.max(0,this.happy-dt);this.pat=Math.max(0,this.pat-dt);
  const hop=this.hop>0?sin(PI*this.hop/.58)*.287:0;
  this.hop=Math.max(0,this.hop-dt);this.call=Math.max(0,(this.call||0)-dt);
  const lift=airborne?0:(.066+.056*fast)*Math.abs(sin(beat))*(1-.79*creep)*pace;
  const y0=.716-.09*sniff-peek*(.166+.126*cos(t*2.7))+lift+.013*sin(3.05*t+this.id)-squash*.19+climb*.38-nap*.284-.135*stretch-.117*sit-.191*roll+claw*.141-.066*knead;
  this.root.position.set(this.x,this.y+hop,this.z);this.root.rotation.y=this.yaw;
  const p=this.torso;
  p.position.set(roll*.382,y0,sit*.018);
  p.rotation.x=(airborne?clamp(this.vy*.051,-.407,.394):.041*pace*sin(beat*2)-squash*.107+climb*1.054)+.479*sit-.437*stretch+.938*claw-.118*knead;
  p.rotation.y=.041*pace*cos(beat)*(1-fast);
  p.rotation.z=this.bank+.029*pace*sin(beat)+(this.crouch||0)*.065*sin(t*24)+roll*(2.76+.26*sin(phase*6))+.08*knead*sin(t*8);
  invert.copy(p.quaternion).invert();
  const floor=this.preview?this.y:floorAt(this.x,this.z,this.y),base=this.preview?null:support(this.x,this.z,this.y);
  const at=(x,z)=>base?.surface?.(x,z)??floor;
  if(!this.preview)for(const b of [this.blob,this.contact]){
   b.position.set(this.x,floor+(base?.kind==='deck'?.075:base?.house?.047:.022),this.z);
   b.rotation.set(-PI/2-Math.atan((at(this.x,this.z+.07)-at(this.x,this.z-.07))/.14),0,Math.atan((at(this.x+.07,this.z)-at(this.x-.07,this.z))/.14),'ZXY');
   if(!base?.surface)b.rotation.set(-PI/2,this.yaw,0,'YXZ');
   b.visible=climb<.1&&(b===this.blob||this.y-floor<.35)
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
    z+=.035*knead*cos(t*8*a)+.091*sit+.157*nap;
   }else{
    z-=.307*sit+.224*nap+.215*claw;
    x+=.066*a*sit
   }
   if(base?.surface&&!airborne&&!climb){
    const ox=(x*cos(this.yaw)+z*sin(this.yaw))*this.bodySize,oz=(z*cos(this.yaw)-x*sin(this.yaw))*this.bodySize;
    y+=clamp((at(this.x+ox,this.z+oz)-floor)/this.bodySize,-.167,.167)
   }
   // Transform a planted world-space foot to the torso, then solve the elbow
   // or hock in its swing plane. This keeps the pads level on sloping roofs.
   foot.set(x,y,z).sub(p.position).applyQuaternion(invert);
   if(airborne)foot.set(a*.221,-.32+.117*sin(beat+a),b*(.668+.21*sat(1-Math.abs(this.vy)*.13))+a*.071);
   if(climb)foot.lerp(scratch.set(a*.231,-.492+.074*cos(walkPhase),b*.487+.199*sin(walkPhase)),climb);
   const curl=roll;
   foot.lerp(scratch.set(.229*a,-.408+.117*sin(t*6+a+2*b),.282*b+.05*sin(t*4)),curl);
   if(fore){
    if(claw)foot.lerp(scratch.set(a*.232,-.395+.051*sin(t*15+a),-.843+.152*sin(t*14+a*1.58)),claw);
    if(a===1){
     foot.lerp(scratch.set(.214,.238+.089*sin(t*8),-.978),cleaning);
     foot.lerp(scratch.set(.463+.167*sin(t*7),.146,-.917),wave);
     if(this.pat>0)foot.lerp(scratch.set(.22,-.232,-1.073),sin(PI*this.pat/.55))
    }
   }
   hip.set(.212*a,-.006,.377*b);
   const dy=foot.y-hip.y,dz=foot.z-hip.z,length=Math.max(.01,Math.hypot(dy,dz));
   const bend=clamp(Math.sqrt(Math.max(0,.36*.36-.25*length*length)),.031,.216);
   joint.lerpVectors(hip,foot,.518);joint.z+=b*dy*bend/length;joint.y-=b*dz*bend/length;
   muscle(upper,hip,joint,fore?.144:.176);
   muscle(lower,joint,foot,.111);heel.position.copy(joint);paw.position.copy(foot);
   paw.quaternion.copy(invert);
   if(airborne)paw.rotation.x+=b*.64;
   if(fore&&a===1)paw.rotation.x+=1.12*cleaning+2.51*wave;
   if(fore)paw.rotation.x+=claw*1.12;
   paw.rotation.z+=roll*2.81
  }
  this.neck.rotation.x=-.65*claw-.23*sit-.42*climb;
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
  const look=(1-nap)*(1-cleaning)*(1-roll)*(1-eat)*(1-claw);
  head.position.set(.019*pace*sin(beat),.427-.435*roll-.177*nap-.339*eat+.071*stretch-.05*cleaning,-.549-.189*eat-.095*stretch+.142*nap+.084*sit);
  head.position.z-=.165*sniff+.042*breathe-.235*peek;
  head.position.y+=.11*peek+.022*breathe-.096*sniff;
  head.rotation.y=look*(this.lookYaw+(1-pace)*(.109*sin(t*1.61+this.id)+.049*sin(2*t)))-cleaning*.44+nap*.89+.316*roll;
  head.rotation.x=-.17*sniff+.055*breathe+look*this.lookPitch+.037*sin(beat*2)*pace+.047*sin(2.2*t)+this.happy*.067-.72*climb-.473*sit+.113*stretch-.89*claw-.132*nap-eat*(.747+.14*sin(t*11))-cleaning*(.533+.166*sin(t*8));
  head.rotation.z=.195*this.tilt-.56*this.bank+(this.happy>0?.173*sin(4*t):.042*sin(1.98*t))+.246*cleaning-.204*nap+wave*.184+.091*roll;
  this.jaw.scale.y=sat(this.call*6)+.82*cleaning*Math.max(0,sin(t*8))+.52*eat*Math.abs(sin(t*11));
  this.jaw.scale.x=this.jaw.scale.y>.01?1:0;
  for(let i=0;i<2;i++){
   const blink=Math.max(this.blink,smooth(.16,0,Math.abs((t+this.id*.67)%4.33-.23)),sat(this.happy*1.35-.82),nap,cleaning*.93,roll*.77);
   const {eye,pupil}=this.eyes[i];
   eye.scale.y=1-.927*blink;
   pupil.scale.x=.931+.078*cos(.53*t+this.id)-.156*creep;
   pupil.position.x=-this.lookYaw*.019;pupil.position.y=this.lookPitch*.037;
   const ear=this.ears[i];
   ear.rotation.z=(i?-1:1)*(.074+.267*Math.pow(Math.max(0,sin(t*3.41+i*.82+this.id)),24)+.233*fast+.246*nap);
   ear.rotation.x=-.17*sniff-.116*this.tilt+fast*.45+nap*.22-.17*creep;
   ear.rotation.y=this.lookYaw*.49+(i?-1:1)*.197*sin(t*2.62+i)
  }
  this.tail.bend((u,pos)=>{
   const fold=Math.max(nap,sit,claw,peek),flat=Math.max(airborne?1:0,creep,fast*.79,climb,roll);
   const sway=sin(t*2.8+u*3)+.193*sin(t*6.23+u);
   const x=lerp(.519*u*sin(u*2.32)+.177*u*sway+.105*pace*sin(beat+u*2)*u,.63*sin(u*2.26),fold);
   const y=lerp(lerp(.109+.868*sin(u*1.59)-.105*u*u+.083*sway*u+.136*this.happy*u,.071+.121*sin(u*4+t*2.16),flat),
    -.009-.28*sin(u*2.71)+.347*sit*u+.558*claw*u,fold);
   const z=lerp(.565+(.662+.696*flat)*u+.235*sin(PI*u),.49+.31*sin(PI*u)-.714*u*u,fold);
   pos.set(x*(1-.63*roll)-this.bank*2.4*u*u,y,z)
  })
 }
}
// Keep one set of instance buffers for the town cats. The creator uses the
// identical model directly in a separate scene and shares the WebGL renderer.
export function prepareCats(){
 const list=new Map();
 for(const a of all){
  a.root.removeFromParent();
  a.root.traverse(m=>{
   if(!m.isMesh)return;
   m.userData.cat=a;
   const key=m.geometry.id;
   if(!list.has(key))list.set(key,[]);list.get(key).push(m)
  })
 }
 for(const arr of list.values()){
  const g=arr[0].geometry;
  const obj=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:arr[0].material.side,vertexColors:!!g.attributes.color}),arr.length);
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.frustumCulled=false;obj.receiveShadow=true;
  arr.forEach((m,i)=>obj.setColorAt(i,m.material.color));scene.add(obj);anim.push([obj,arr])
 }
}
export function setCatStage(destination,friend){
 for(const [obj] of anim)destination.add(obj);
 for(const a of all){
  const stage=(!a.id||a===friend)?destination:scene;
  stage.add(a.blob,a.contact)
 }
}
export function drawCats(stage=scene){
 for(const a of all){
  if(a.blob.parent!==stage){a.visible=false;continue}
  const pos=a.root.position.clone().project(camera);
  a.visible=!a.id||(pos.z>0&&pos.z<1&&Math.abs(pos.x)<1.6&&Math.abs(pos.y)<1.6&&a.root.position.distanceToSquared(camera.position)<1050);
  if(a.visible)a.root.updateMatrixWorld()
 }
 for(const [obj,arr]of anim){
  let n=0;
  for(const m of arr)if(m.userData.cat.visible&&m.visible&&m.parent.visible&&m.parent.parent?.visible!==false){
   obj.setMatrixAt(n,m.matrixWorld);obj.setColorAt(n++,m.material.color)
  }
  obj.count=n;obj.visible=n>0;obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true
 }
}
