import {T,PI,TAU,sin,cos,group,mesh,geo,box,orb,line,cyl,ring,shade} from './engine.js';
import {sardine} from './port-props.js';
import {hull,wing} from './harbour.js';
import {slab} from './mould.js';
import {lettering} from './lettering.js';
import {lantern} from './summer.js';

const cream=0xffebc0,teal=0x117c84,coral=0xec4738,oak=0xa15b34,sea=0x23476a;
function skiff(parent,paint,passengers){
 const g=group(parent,0,0,0,0,'wood');
 const shell=group(g,0,0,0,PI/2);
 shell.scale.set(1.044,1.213,passengers?1.731:1.022);
 mesh(shell,geo('boat-shell',()=>hull(false)),paint,0,0,0);
 mesh(shell,geo('boat-rail',()=>hull(true)),cream,0,0,0);
 if(!passengers){
  for(let j=-1;j<=1;j++)box(g,oak,0,.657,.842*j,1.57,.116,.281,.124);
  for(let k of [-1,1])line(g,oak,[k*.62,.834,.71],[k*1.593,.196,-1.11],.043,.081);
  return g
 }
 for(let j=-4;j<=4;j++){
  const z=.366*j,w=2.826-.482*z*z+.163*z;
  const plank=slab(g,j%2?0xda9552:0xc88040,0,.658+.037*z*z,z,2.71,.117,.362,.053);
  plank.scale.x=w/2.71;
  for(const s of [-1,1]){
   const f=group(g,s*(1.639-.24*z*z+.093*z),.597+.061*z*z,z,s*PI/2);
   if(j%3===0)orb(f,coral,0,-.116,.058,.123,.336,.134);
   orb(f,teal,0,.058,0,.221,.065,.128)
  }
 }
 const seat=group(g,0,.729,.081,0,'fabric');
 slab(seat,coral,0,.07,0,2.793,.177,1.635,.082,2);
 for(let k=-5;k<=5;k++)slab(seat,cream,.241*k,.103,0,.126,.137,1.637,.067);
 const bow=group(g,0,.848,-1.467);
 slab(bow,teal,0,.046,0,1.861,.19,.417,.085);
 cyl(bow,oak,.544,.275,0,.039,.061,.616);
 orb(bow,lantern,.544,.576,0,.092,.149,.092);
 for(let j=0;j<2;j++)cyl(bow,sea,.544,.46+j*.236,0,.084,.117,.064);
 const stern=group(g,0,.841,1.534);
 slab(stern,teal,0,.112,0,2.113,.457,.222,.086);
 lettering(stern,'La Lucciola',cream,0,.123,.138,1.856,.286);
 line(stern,oak,[-.939,.096,.046],[-.946,1.486,.108],.052,.038);
 orb(stern,0xffae26,-.95,1.482,.108,.088);
 const flag=group(stern,-.945,1.262,.101,0,'fabric');
 for(let k=0;k<3;k++)box(flag,[teal,cream,coral][k],-.122-.199*k,0,.067*sin(k),.226,.32,.066,.177);
 g.userData.flag=flag;
 return g
}
function dolphin(p){
 const g=group(p,0,0,0,0,'glaze'),blue=0x4b94bc;
 orb(g,blue,0,0,0,.312,.317,.918,14);
 orb(g,0xb4dfda,0,-.113,-.035,.284,.247,.846,12);
 orb(g,blue,0,.082,-.587,.278,.283,.39);
 orb(g,blue,0,-.046,-.971,.132,.11,.284);
 orb(g,blue,0,.348,.105,.056,.274,.164).rotation.x=.53;
 const tail=group(g,0,0,.662);
 orb(tail,blue,0,0,.195,.149,.097,.319);
 for(let s of [-1,1]){
  orb(tail,blue,s*.173,0,.474,.281,.057,.124).rotation.y=-s*.476;
  orb(g,blue,s*.323,-.093,.019,.286,.074,.129).rotation.y=-s*.83;
  orb(g,0x20243a,s*.259,.086,-.68,.046);
  orb(g,cream,s*.282,.107,-.701,.013)
 }
 return {g,tail}
}
export function launchModel(parent){
 const frame=group(parent),g=skiff(frame,teal,true),wake=group(frame);
 const others=[skiff(parent,coral,false),skiff(parent,0xffab23,false)];
 others[0].scale.setScalar(.794);others[1].scale.setScalar(.882);
 const foam=[],fish=[],gulls=[],pod=[dolphin(frame),dolphin(frame)];
 for(let i=0;i<36;i++){
  const a=orb(wake,i%3?0xc0f3da:0x6dded5,0,0,0,.082,.033,.286,7);
  foam.push(a)
 }
 for(let i=0;i<5;i++)fish.push(sardine(frame,0,0,0,.157,.863));
 for(let i=0;i<3;i++){
  const gull=group(frame),pair=[];
  for(let s of [-1,1]){
   const joint=group(gull);wing(joint,s);pair.push(joint)
  }
  orb(gull,cream,0,0,0,.13,.116,.291,9);
  orb(gull,0xff9526,0,0,-.281,.067,.043,.113,8);
  gulls.push({gull,pair})
 }
 return {frame,g,draw(t,trip,remote){
  others[0].visible=others[1].visible=remote;
  for(let i=0;i<2&&remote;i++){
   const a=others[i];
   a.position.set(i?31.78:25.16,-.698+.067*sin(t+i),i?-59.15:-59.76);
   a.rotation.set(.051*sin(t*2+i),i?.712:-.45,.04*cos(t*2.43+i))
  }
  const u=trip?.time||0;
  g.rotation.set(.024*sin(t*2),0,.028*sin(t*2.75));
  g.userData.flag.rotation.y=.68+.23*sin(t*6.266);
  wake.visible=!!trip;
  if(trip)foam.forEach((a,i)=>{
   const k=(i*.141+u*.618)%1,s=i%2?1:-1;
   a.position.set(s*(1.549+k*1.869+.126*sin(i*4)),.059+sin(i+t*3)*.027,-.673+k*5);
   a.rotation.y=.395*s;a.scale.x=.164*(1-k)
  });
  for(const [i,{gull,pair}] of gulls.entries()){
   gull.visible=!!trip;
   if(!trip)continue;
   gull.position.set((i%2?-1:1)*(2.78+sin(i*4+u*1.048)),2.669+1.081*sin(i*6-u*1.77),-3.647-2.1*cos(u*.621+i*1.6));
   for(let j=0;j<2;j++)pair[j].rotation.z=(j?1:-1)*(.247+.577*sin(t*6.788+i))
  }
  for(const [i,a] of fish.entries()){
   const f=(u-4.239-i*.272)%8.711;
   a.visible=f>=0&&f<1.112;
   if(!a.visible)continue;
   const q=f/1.112;
   a.position.set(-3.616+2.31*q,.889*sin(q*PI)-.072,-1.841-.431*i);
   a.rotation.z=Math.atan(1.251*cos(q*PI))
  }
  for(const [i,{g:a,tail}] of pod.entries()){
   const q=(u-8.319-i*.716)/2.26;
   a.visible=trip?.dolphins&&q>=0&&q<1;
   if(!a.visible)continue;
   a.position.set(2.18+i*.808,-.87+2.316*sin(q*PI),.46-5.27*q-i*.519);
   a.rotation.x=Math.atan(1.376*cos(q*PI));tail.rotation.x=.397*sin(q*8.632)
  }
 }}
}
