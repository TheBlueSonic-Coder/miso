// Isola del Faro. The render mesh, collision, map and scent trails all
// sample these sections. Coordinates in this module are world coordinates
// except for u,v measured from the middle of the island.
const {sin,cos,max,min,sqrt,abs}=Math;
export const origin={x:33,z:-75},eastPier={x:12,z:-23.37,y:0},faroPier={x:28.4,z:-57.31,y:0};
export const lamp={x:35,z:-82,y:4.32},gallery=11.7;
export const cottage={x:40.64,z:-71.96,y:1.44},grotto={x:22.5,z:-69.4};
export const bridgeX=45.3;
export const pillowGap=.681,napYaw=.093;
export const cushion={x:35,z:-84.602,y:gallery+.169},rope={x:32.53,z:-82,y:gallery};
// The balcony bows out behind the striped cushion for two sleeping
// cats. The same profile shapes the stone, underside and iron rails.
export function bow(a){
 const t=Math.min(1,Math.max(0,(-Math.cos(a)-.667)/.274));
 return .973*t*t*(3-2*t)
}
// The brass ring sits outside the walking circle. Reach from the
// clear strip beside the lamp so even a kitten can get a paw to it.
export const cordEnd={x:31.966,z:-81.806,y:gallery+1.084};
export const mouseHole={x:21.79,z:-70.21},shellPool={x:21.01,z:-67.57};
export const inCave=p=>p.z< -66.42&&p.z> -71.62&&abs(p.x-22.5)<3.96&&p.y<2.39;
export const onFaro=(x,z)=>z< -54&&z>=-91&&x>11&&x<54;
export function shoreX(v,side){
 const width=18.86*sqrt(max(0,1-(v/15.05)**2));
 let span=width*(1+.044*cos(1.05*v)+side*.026*sin(2.01*v+.5))+.55*sin(v*.39)*side;
 if(side>0){
  // A deep cleft separates the two ledges under the stone bridge.
  const notch=max(0,min(1,(2.42-abs(v+6.18))*1.31));
  span-=max(0,span-9.54)*notch
 }
 return side*span
}
export function faroLand(x,z,pad=.28){
 const u=x-33,v=z+75;
 if(abs(x-faroPier.x)<=1.62-pad&&v>=12.15&&v<=18.78-pad)return true;
 if(abs(x-bridgeX)<=1.05-pad&&v>=-9.34&&v<=-2.94)return true;
 if(abs(v)>15.05-pad)return false;
 return u>=shoreX(v,-1)+pad&&u<=shoreX(v,1)-pad
}
export function islandHeight(x,z){
 const v=z+75;
 if(v>=8)return 0;
 if(v>4.8)return (8-v)*.45;
 if(v>=1.6)return 1.44;
 if(v> -4.8)return 1.44+(1.6-v)*.45;
 return 4.32
}
export const height=(u,v)=>islandHeight(u+33,v-75);
// Each landing leads forward, including a long, gentle hop off the back
// onto the lavender path. The ordinary free jump still works at any point.
export const rockRun=[
 [25.61,-64.87,0],[25.58,-66.21,.86],[27.49,-66.55,1.94],[27.58,-67.75,3.12],
 [26.22,-69.42,4.87],[26.11,-74.67,islandHeight(26.11,-74.67)]
].map(([x,z,y])=>({x,y,z}));
export function faroName(p,small=false){
 if(inCave(p))return 'Echo Cave';
 if(p.z> -62.37)return 'Faro Jetty';
 if(p.z< -77&&p.x>43)return 'Cliff Walk';
 if(Math.hypot(p.x-lamp.x,p.z-lamp.z)<4.2)return p.y>11?'The Lantern':'Il Faro';
 if(p.x>36.77&&p.z> -76&&p.z< -68.08)return small?'La Casa':'Keeper’s Cottage';
 if(p.z< -74&&p.x<30)return small?'Lavanda':'Lavender Steps';
 return 'Isola del Faro'
}
// Cubic eased at both piers. A short straight run near either end keeps
// the transom clear as the boat backs away or settles against a fender.
export const sailTime=17;
export function voyage(u,returning){
 const t=returning?1-u:u,s=t*t*(3-2*t),v=.68*s+.32*t;
 const yaw=-Math.atan2(16.4*6*v*(1-v),26.4);
 return {x:12+16.4*v*v*(3-2*v),z:-27.39-26.4*v,yaw:yaw+(returning?Math.PI:0)}
}
