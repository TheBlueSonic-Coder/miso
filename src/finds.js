import {move,floorAt,sin,cos} from './engine.js';
import {mouseHole,shellPool} from './faro.js';
import {terrain} from './shore.js';
import {stamp,souvenirs} from './memories.js';

export const piazzaDisplay={x:3.891,y:0,z:8.62},windowDisplay={x:85.42,y:1.01,z:2.233};
export const tailor={x:-20.36,y:0,z:5.372};
export const finds={
 mouse:mouseHole,pearl:shellPool,wine:{x:-19.68,z:5.731},mint:{x:-2.965,z:10.977},
 lemon:{x:37.271,z:-70.368},plume:{x:42.658,z:-85.157},daisy:{x:2.73,z:10.241},
 boat:{x:13.174,z:-18.325},fish:{x:-44.018,z:3.515},shell:{x:29.417,z:46.362},peg:{x:-4.248,z:.452}
};
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const close=(a,b,r,z=1.2)=>Math.abs(a.y-b.y)<z&&dist(a,b)<r;
export const woolReturn={x:-20.8,y:0,z:5.52};
export function findState(id){
 const {x,z}=finds[id];
 return {id,x,z,y:floorAt(x,z,terrain(x,z)+.44,.125),vx:0,vy:0,vz:0,spin:0,roll:0,angle:x+z,
   room:false,away:false,delay:0,play:0}
}
export function putDown(a,origin,speed,angle=origin.yaw){
 Object.assign(a,{x:origin.x,z:origin.z,y:origin.y+.54,vx:0,vz:0,vy:0,spin:0,angle,roll:0,room:origin.x>63,away:false});
 for(let j=0;j<7;j++)move(a,-.161*sin(angle),-.161*cos(angle),.162,.39);
 a.vy=speed?.87:.073;a.vx=-speed*sin(angle);a.vz=-speed*cos(angle);
 a.play=3;a.delay=.31
}
export function kickOff(a,origin,power=5.654){
 const f=Math.atan2(a.x-origin.x,a.z-origin.z);
 a.vx=power*sin(f);a.vz=power*cos(f);a.vy=power*.366;a.play=4.3;a.delay=.29
}
export function rollFind(a,dt){
 a.delay=Math.max(0,a.delay-dt);
 if(a.away||a.play<=0)return;
 const [hx,hz]=move(a,a.vx*dt,a.vz*dt,.154,.247);
 if(hx)a.vx*=-.654;if(hz)a.vz*=-.654;
 const y=floorAt(a.x,a.z,a.y+.096,.145);
 a.vy-=15.47*dt;a.y+=a.vy*dt;
 if(a.y<=y){
  a.y=y;a.vy=a.vy<-.73?-a.vy*.364:0;
  a.play=Math.max(0,a.play-dt)
 }
 a.roll-=dt*a.vx*4;a.spin+=dt*a.vz*4;
 const brake=Math.exp(-dt*(a.y===y?1.333:.66));
 a.vx*=brake;a.vz*=brake;
 if(!a.vy&&a.y===y&&Math.hypot(a.vx,a.vz)<.041)a.play=0
}
export function belongs(m,id){
 return id==='pearl'&&!!m.shell||id==='mouse'&&m.marks.includes('mouse')
}
// A returned souvenir belongs to its recipient. All the other finds can
// be placed on the rim of the basket, including an item currently carried.
export function arrange(m,id){
 if(!m.found.includes(id)||belongs(m,id))return false;
 const k=m.shelf.indexOf(id);
 if(k>=0)m.shelf.splice(k,1);
 else{
  if(m.mouth===id)m.mouth='';
  if(m.shelf.length===3)m.shelf.shift();
  m.shelf.push(id)
 }
 return true
}
export function acquire(S,id){
 const m=S.memories;
 if(m.mouth||belongs(m,id)||!Object.hasOwn(souvenirs,id))return false;
 if(!m.found.includes(id))m.found.push(id);
 m.shelf=m.shelf.filter(k=>k!==id);m.mouth=id;
 return true
}
