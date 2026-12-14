import {group,orb,cyl,mesh,ring,geo,PI,TAU,sin,cos,clamp,shade} from './engine.js';
import {moving} from './motion.js';
import {slab} from './mould.js';
import {cord,thrown} from './sculpt.js';
import {boatVisible} from './shoreline.js';
import {shell} from './lido.js';
import {terrain,shellBeds,dinghy,pail,castle} from './shore.js';

const red=0xf45442,blue=0x118a94,milk=0xffefc5,sand=0xe3a555;
const rise=(t,start,d)=>clamp((t-start)/d,0,1);
function bucket(parent){
 const g=group(parent,pail.x,terrain(pail.x,pail.z),pail.z,-.418,'glaze');
 shade(g,0,0,1.201,.898);
 const body=group(g,0,.239,0);
 mesh(body,geo('sand-pail',()=>thrown([[0,-.232],[.196,-.232],[.216,-.211],[.271,.183],
  [.298,.209],[.287,.252],[.25,.247],[.234,.206],[.174,-.156],[0,-.182]],20)),red,0,0,0);
 ring(body,milk,0,.187,0,.275,.033,18);
 orb(body,sand,0,-.031,0,.206,.061,.206,12);
 const bail=group(body,0,.127,0);
 cord(bail,'pail-handle',0xffbf34,[[-.286,0,0],[-.237,.271,0],[0,.36,0],[.222,.271,0],[.286,0,0]],.031,13,6);
 for(let s of [-1,1])orb(body,blue,s*.281,.127,0,.046,.046,.046,8);
 const spade=group(g,-.399,0,.139,.17);
 spade.rotation.z=.427;
 slab(spade,blue,0,.066,0,.234,.293,.073,.035);
 cyl(spade,0xffbd36,0,.374,0,.042,.036,.458,9);
 ring(spade,blue,0,.688,0,.101,.041,14).rotation.x=0;
 return {g,body,bail}
}
function outpost(p,x,z,r,h){
 const g=group(p,x,0,z,0,'plaster');g.scale.set(r,h,r);
 cyl(g,sand,0,.5,0,.816,1,1,16);
 ring(g,0xf2bd74,0,.92,0,.824,.088,16);
 for(let i=0;i<7;i++){
  const a=TAU*i/7;
  slab(g,0xf4b966,.681*sin(a),1.024,.681*cos(a),.444,.318,.298,.076).rotation.y=a
 }
 return g
}
function fort(parent){
 const p=group(parent,castle.x,terrain(castle.x,castle.z),castle.z,-.289,'plaster');
 shade(p,0,0,2.794,1.719);
 const base=group(p);
 orb(base,0xe9ac5b,0,.008,0,.963,.164,.716);
 slab(base,sand,0,.242,0,1.24,.419,.876,.104);
 for(let s of [-1,1])outpost(base,.565*s,.102,.268,.512+.041*s);
 orb(base,0x9c5630,0,.141,.437,.166,.217,.044,10);
 const turret=outpost(base,.018,-.094,.376,.882);
 cyl(turret,0x84412c,0,1.365,0,.056,.069,.86,8);
 const flag=slab(turret,red,.474,1.613,0,1.074,.291,.112,.051);flag.rotation.z=.043;
 orb(turret,0xffba28,0,1.82,0,.106,.056,.106,8);
 const fallen=group(p);
 for(let j=0;j<8;j++)orb(fallen,j%2?sand:0xf2bd74,.619*sin(j*2.4),.022,.35+.343*cos(j*2.4),.257,.157,.169,8);
 return {g:p,base,turret,fallen}
}
export function sandToys(){
 const root=group(moving);root.visible=false;
 const baubles=group(root,dinghy.x,terrain(dinghy.x,dinghy.z)+1.55,dinghy.z+1.15);
 cord(baubles,'shell-string',milk,[[-1.31,.285,-.291],[-.81,.091,-.07],[0,.015,0],[.81,.091,-.07],[1.31,.285,-.291]],.022,18,6);
 const shells=shellBeds.map(([x,z,c],i)=>{
  const y=terrain(x,z),p=group(root,x,y,z);
  const mound=group(p,0,0,0,0,'plaster');
  orb(mound,sand,0,.021,0,.389,.145,.306,12);
  for(let j=0;j<5;j++)orb(mound,0xf6c07c,.236*cos(j*1.25),.039,.216*sin(j*1.25),.167,.096,.102,8);
  const find=shell(p,0,.114,0,.221,.47*i,c);
  const charm=shell(baubles,(i-2)*.368,-.046+.027*(i-2)**2,-.012*(i-2)**2,.149,0,c);
  charm.rotation.x=PI/2;charm.visible=false;
  return {x,z,y,p,mound,find,charm,found:false,index:i,flip:0}
 });
 const pailModel=bucket(root),castleModel=fort(root);
 let rolled=-1,toppled=-1,count=0;
 function clear(){
  rolled=toppled=-1;count=0;
  for(const s of shells){s.found=false;s.charm.visible=false;s.flip=0}
 }
 function reveal(i){
  const s=shells[i];s.flip=.883;
  if(s.found)return 0;
  s.found=true;s.charm.visible=true;return ++count
 }
 function draw(dt,t,cat){
  root.visible=cat.x>0&&cat.z>15;
  if(!root.visible)return;
  baubles.visible=boatVisible();
  for(const s of shells){
   s.flip=Math.max(0,s.flip-dt);
   const flip=s.flip/.883;
   const amount=s.found?1-rise(flip,.69,.31):0;
   s.mound.scale.y=1-.844*amount;
   s.find.position.y=.13-.054*amount+.641*sin(flip*PI);
   s.find.rotation.x=-.518*(1-amount)+TAU*flip;
   s.find.rotation.y=.47*s.index+.287*sin(t*2.3)*Number(!s.found);
   s.charm.rotation.z=.156*sin(t*2.18+s.index)
  }
  // Return the toys gently after a short interval, so another cat or a
  // returning player can discover the same small piece of mischief.
  const age=rolled<0?0:t-rolled;
  const angle=rise(age,0,.381)*(1-rise(age,14,1.13));
  pailModel.body.rotation.z=-angle*1.459;
  pailModel.body.position.x=angle*.474;
  pailModel.body.position.y=.236+angle*.036+.183*Math.abs(sin(PI*rise(age,0,.37)))*(1-rise(age,.25,.12));
  pailModel.bail.rotation.x=.54+angle*1.237;
  const age2=toppled<0?0:t-toppled,fall=rise(age2,0,.6)*(1-rise(age2,17,2.2));
  castleModel.turret.rotation.x=1.337*fall;
  castleModel.turret.position.z=-.094+.296*fall;
  castleModel.base.scale.y=1-.458*fall;castleModel.fallen.scale.setScalar(fall)
 }
 return {clear,draw,reveal,shells,tip:t=>rolled=t,tumble:t=>toppled=t,
  canTip:t=>rolled<0||t-rolled>15.13,canTumble:t=>toppled<0||t-toppled>19.2,
  get count(){return count}}
}
