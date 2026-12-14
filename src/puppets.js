import {T,mesh,group,geo,orb,sin,cos,TAU,PI} from './engine.js';
import {cord} from './sculpt.js';

// Each ring is [height, side radius, front radius, forward offset]. Short
// profiles give cuffs, folded hems and shoe soles the same continuous edges
// as the plump joints. A little pigment in a fold stays with the puppet.
function rolled(profile,sides,folds,finish){
 const v=[],idx=[],tone=[];
 for(let k=0;k<profile.length;k++){
  const [y,w,d,z=0,pigment]=profile[k];
  for(let j=0;j<sides;j++){
   const a=j*TAU/sides;
   const pleat=sin(6*a+.31*sin(a*3)+y*1.8);
   const f=1+folds*(.76*pleat+.31*cos(a*3-y)+.19*cos(5*a+y));
   const light=1-.28*Math.max(0,-pleat)*folds*12-.09*(1-k/profile.length);
   if(pigment)tone.push(light*pigment.r,light*pigment.g,light*pigment.b);
   else tone.push(light,light,light);
   v.push(w*sin(a)*f,y+folds*.19*cos(5*a+.64*y),z+d*cos(a)*f);
   const a0=k*sides+j,a1=k*sides+(j+1)%sides;
   if(k)idx.push(a0-sides,a1-sides,a1,a1,a0,a0-sides)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
 g.setIndex(idx);g.computeVertexNormals();
 g.userData.puppetFinish=finish;
 return g
}
const profiles={
 waist:[20,.048,'fabric',[
  [-.148,0,0],[-.164,.422,.311],[-.146,.495,.379],[-.082,.515,.384],[.016,.502,.372],
  [.177,.453,.35],[.254,.431,.342],[.294,.437,.327],[.324,.419,.306],[.33,.28,.214]]],
 sash:[16,.017,'fabric',[[.213,.393,.321],[.224,.46,.358],[.258,.467,.368],[.303,.464,.365],[.322,.424,.324]]],
 sleeve:[12,.049,'fabric',[[-.305,.106,.107],[-.274,.143,.139],[-.221,.151,.154],[-.162,.171,.163],
  [-.045,.192,.194],[.035,.176,.167],[.114,.126,.135],[.153,0,0]]],
 hand:[10,.014,'skin',[[-.526,0,0],[-.51,.072,.078,.017],[-.466,.122,.123,.028],[-.391,.139,.128,.028],
  [-.311,.119,.113],[-.266,.099,.096],[-.107,.123,.118],[-.016,.135,.132],[.064,.111,.102],[.112,0,0]]],
 shoe:[14,.012,'prop',[[-.534,0,0,.068],[-.522,.174,.265,.071],[-.46,.187,.288,.079],[-.416,.176,.273,.079],
  [-.381,.158,.23,.045],[-.342,.143,.155,-.008],[-.305,.139,.137,-.018],[-.302,.076,.089]]],
 trunk:[16,.018,'fabric',[[.034,0,0],[.146,.398,.302],[.376,.474,.346],[.531,.483,.348],
  [.689,.469,.327],[.791,.419,.29],[.887,.282,.248],[.93,.177,.161],[.964,.077,.077]]]
};
export function piece(parent,name,tint){
 return mesh(parent,geo('puppet-'+name,()=>{
  const [sides,folds,finish,profile]=profiles[name];return rolled(profile,sides,folds,finish)
 }),tint,0,0,0)
}
// Paint the three bands into the same surface as the shirt. Extra rows
// either side of each edge give a narrow, soft boundary through every fold.
export function stripedShirt(body,base,band){
 const shape=geo('jersey-'+base+'-'+band,()=>{
  const [sides,folds,finish,trunk]=profiles.trunk;
  const cloth=new T.Color(base),ink=new T.Color(band);
  const centres=[.42,.54,.66],rows=trunk.slice();
  for(const centre of centres){
   for(const offset of [-.031,-.025,.025,.031]){
    const y=centre+offset,i=trunk.findIndex(row=>row[0]>y);
    const [a,w,d]=trunk[i-1],[b,W,D]=trunk[i],f=(y-a)/(b-a);
    rows.push([y,w+(W-w)*f,d+(D-d)*f])
   }
  }
  rows.sort((a,b)=>a[0]-b[0]);
  const profile=rows.map(([y,w,d])=>[y,w,d,0,centres.some(c=>Math.abs(y-c)<.028)?ink:cloth]);
  return rolled(profile,sides,folds,finish)
 });
 return mesh(body,shape,0xffffff,0,0,0)
}
function pressedBall(name,finish,form){
 return geo('puppet-'+name,()=>{
  const g=new T.SphereGeometry(1,name==='face'?22:12,name==='face'?16:8),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...form(p.getX(i),p.getY(i),p.getZ(i)));
  g.computeVertexNormals();g.userData.puppetFinish=finish;return g
 })
}
export function face(head,tone,dark,id){
 const cheeks=pressedBall('face','skin',(x,y,z)=>{
  const soft=Math.exp(-9*(y+.236)**2);
  return [x*(1+.062*soft+.049*y),y+.018*x*x,z*(1+.042*soft)+.024*soft]
 });
 mesh(head,cheeks,tone,0,0,0,.475,.482,.441);
 // Leave room beneath the sailor's cap, including its band at the back.
 if(id===1)orb(head,dark,0,.097,-.077,.492,.312,.408,18);
 else orb(head,dark,0,.123,-.104,.507,.454,.436,18);
 const lock=pressedBall('curl','coat',(x,y,z)=>[x+.36*y*y-.18*y,y,z+.136*sin(x*4-y)*(.7-y*.25)]);
 const fringe=id===0||id===2,part=id===4?-1:1;
 for(let j=-3;j<=3;j++){
  const a=j*.433;
  const sweep=fringe?.049*cos(a*2.8-.71):.044*sin(j*2+id);
  const m=mesh(head,lock,dark,.361*sin(a),(id===1?.244:.367)-.116*Math.abs(sin(a))+sweep,.269*cos(a),
   .161,.158+.029*sin(2*j+id),.148);
  m.rotation.set(.22*cos(j+id),a*.81,.4*part-.49*sin(a))
 }
 if(fringe){
  const bun=group(head,.064,.471,-.279,0,'coat');
  bun.rotation.z=-.16;
  orb(bun,dark,0,0,0,.284,.267,.283);
  for(let j=0;j<7;j++){
   const a=TAU*j/7;
   const m=mesh(bun,lock,dark,.167*sin(a),.038,.162*cos(a),.131,.237,.133);
   m.rotation.order='YXZ';m.rotation.set(.118,a,-.59)
  }
 }
}
export function expression(head,id,dark,ink,ivory,complexion,eyes){
 const brows=[];
 for(const s of [-1,1]){
  const eye=group(head,.172*s,.024,.427,s*.265);
  eyes.push(eye);orb(eye,ink,0,0,0,.052,.069,.032);
  orb(eye,ivory,-.012,.018,.027,.013);
  const brow=orb(head,dark,.18*s,.154,.384,.079,.018,.024);
  brow.rotation.y=s*.366;brows.push(brow);
  const flush=orb(head,0xdf775e,.289*s,-.09,.368,.078,.037,.016);
  flush.rotation.y=s*.598;
  if(id===0||id===2||id===5){
   for(let j=0;j<3;j++)orb(head,0x93503c,(.253+.026*j)*s,-.082+.014*(j%2),.407-.016*j,.009)
  }
 }
 orb(head,complexion,0,-.061,.451,.061,.056,.054);
 const smile=cord(head,'soft-smile',ink,[[-.089,.039,-.012],[-.044,.003,0],[.007,-.005,.002],[.057,.007,-.001],[.092,.038,-.012]],u=>.01+.004*sin(PI*u),9,6);
 smile.position.set(0,-.178,id===1?.447:.435);
 return {brows,smile}
}
export function gesture(p,time){
 const {id,limbs,hips,body,head,smile,brows,waist}=p;
 const clock=time+id*1.69;
 const beat=sin(p.step),atRest=1-Math.min(1,p.speed);
 const notice=Math.min(1,(p.greet||0)*2+(p.visiting?.57:0)+(p.pet||0)*2);
 const nod=Math.max(0,cos(clock*1.27))**11;
 const sway=.034*sin(clock*1.44)*atRest;
 hips.position.x=sway+.035*beat*p.speed;
 waist.rotation.z=sway*.54-.058*beat*p.speed;
 waist.rotation.x=.032*cos(clock*1.713)+.072*Math.abs(beat)*p.speed;
 body.rotation.z=sway*.62-.021*beat*p.speed;
 head.rotation.z+=.077*notice*sin(clock*2.3);
 head.rotation.x+=.033*nod*atRest;
 smile.scale.set(.951+.14*notice,1+.297*notice,1);
 for(let i=0;i<2;i++){
  const s=limbs[i].s;
  brows[i].position.y=.155+.017*notice+.009*nod*(i?1:.33);
  brows[i].rotation.z=-s*(.151+.113*notice+.071*cos(clock*.96+i));
  if(!p.guest&&!p.tray.visible&&!notice&&!p.work){
   limbs[i].elbow.rotation.x+=.066*atRest*sin(clock*1.93+s);
   limbs[i].arm.rotation.z+=.048*atRest*sin(clock*1.83+s)
  }
 }
}
