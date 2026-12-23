import {move} from './engine.js';
import {bobbin} from './atelier.js';
export const newReel=()=>({...bobbin,id:-2,vy:0,spin:0,yaw:0,vx:0,vz:0,path:[{...bobbin}],version:0});
export function batReel(roll,cat){
 const x=roll.x-cat.x,z=roll.z-cat.z;
 const d=Math.hypot(x,z);
 if(d<.04){roll.vx=-5.4*Math.sin(cat.yaw);roll.vz=-5.4*Math.cos(cat.yaw)}
 else{roll.vx=x*5.4/d;roll.vz=z*5.4/d}
}
export function rollStep(roll,dt){
 if(Math.abs(roll.vx)+Math.abs(roll.vz)<.053)return;
 const x=roll.x,z=roll.z;
 const [wallX,wallZ]=move(roll,dt*roll.vx,dt*roll.vz,.282,.526);
 const drag=Math.exp(-1.361*dt);
 roll.vx*=wallX?-.62:drag;roll.vz*=wallZ?-.62:drag;
 roll.yaw=Math.atan2(roll.vx,roll.vz);
 roll.spin+=Math.hypot(roll.x-x,roll.z-z)/.249;
 const end=roll.path.at(-1);
 if(Math.hypot(end.x-roll.x,end.z-roll.z)>.121||wallX||wallZ){
  roll.path.push({x:roll.x,z:roll.z});
  if(roll.path.length>46)roll.path.shift();
  roll.version++
 }
}
