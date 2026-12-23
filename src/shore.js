// Coordinates are shared with the actors and the interaction prompts.
import {islandHeight} from './faro.js';
export const huts=[[18.86,0xf35b4c],[21.34,0x128f9b],[23.82,0xfbb52e]];
export const umbrellas=[
 [15.58,42.35,0xe94e50],[26.95,42.18,0x13a5a2],[30.21,42.48,0xffb721],
 [18.94,47.1,0x198fa9],[38.6,31.18,0xf56549]
];
export const towels=[
 [15.98,43.16,-.27,0xe64c52],[26.53,43.12,.26,0x168d9a],[30.6,43.28,-.18,0xf6a521],
 [19.84,46.88,.29,0x148baf],[38.27,32.2,.42,0xf05b46]
];
export const dinghy={x:33.08,z:41.78};
export const rockPools=[[39.15,47.1,1.48],[37.06,45.93,.91]];
export const pail={x:24.08,z:46.61},castle={x:25.78,z:46.61};
export const shellBeds=[[13.24,47.9,0xff8591],[21.56,46.65,0xffcd68],[32.12,46.64,0xff9884],[37.94,37.65,0x67e2c6],[39.33,28.23,0xf99fb2]];
export const netSpot={x:35.11,z:36.85};
export const gelatoStop={x:35.48,z:31.18};

// Cala dei Limoni. Keep the shore independent of Three.js. The map, sand,
// waterline, footprints and collision all sample the same continuous coast.
const {sin,cos,min,max,abs}=Math;
export const sandLevel=-.36,seaLevel=-.86;
export const parkGate={x:12.4,z:40,width:3.36};
export const quayGate={x:34,z:26.4,width:2.96};
export const coveStart={x:12.4,z:37.64,y:0};
export function inCove(x,z){
 return x>=7&&x<=44&&z>=21&&z<=54&&(z>40||x>34)
}
function blendMin(a,b,r){
 const n=max(0,r-abs(a-b));
 return min(a,b)-n*n/(4*r)
}
export function beachFront(x){
 const d=x-25.7;
 return 48.48+min(3.8,.025*d*d)+.21*sin(x*1.08)+.11*cos(x*2.31)
}
export function westEdge(z){return 10.13-2.32*Math.exp(-.075*(z-40)**2)+.34*sin(z*1.06)+.028*max(0,z-47)**2}
export function eastEdge(z){return 41.85+1.14*cos((z-46)*.47)+.24*sin(z*1.53)}
export function northEdge(x){return 22.36+.19*max(0,x-34)+.059*max(0,x-34)**2}
export function shoreDistance(x,z){
 const south=beachFront(x)-z,north=z-northEdge(x);
 const ends=blendMin(south,north,2);
 return blendMin(ends,min(x-westEdge(z),eastEdge(z)-x),3.88)
}
export function beachLand(x,z,pad){
 // Extend by the body radius at the two seams with the original island.
 return x>=7&&x<=44&&z>=21&&z<=54&&(z>=40-pad||x>=34-pad)&&shoreDistance(x,z)>=.54+pad
}
export function sandHeight(d){
 // Ease the top where the dry sand gives way to the sloping wet apron.
 const n=max(0,3.78-d);
 return sandLevel-.145*(n<.66?n*n/1.32:n-.33)
}
export function terrain(x,z){
 if(z< -54)return islandHeight(x,z);
 if(!inCove(x,z))return 0;
 const run=abs(x-parkGate.x)<=parkGate.width*.5?z-40:abs(z-quayGate.z)<=quayGate.width*.5?x-34:9;
 if(run>0&&run<1.5)return -.09*(1+Math.floor(run/.5));
 return sandHeight(shoreDistance(x,z))
}
export function towardWater(x,z){
 // Cat faces along local -Z, and the sand gradient points inland.
 return Math.atan2(shoreDistance(x+.08,z)-shoreDistance(x-.08,z),shoreDistance(x,z+.08)-shoreDistance(x,z-.08))
}
// Phase shared by the wash, the cat's reaction and the lifetime of tracks.
// Parameterise by both axes so the ripples also move along the eastern path.
export const tidePhase=(x,z,t)=>1.57*t+.73*x+.53*z+.61*sin(.97*z-.41*x+t*.47);
export function waterReach(x,z,t){
 return 1.07+.74*sin(tidePhase(x,z,t))+.11*sin(3.1*x-1.83*z+1.58*t)
}
