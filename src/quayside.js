// The same outline supplies the map, collision and the modelled sea wall.
// The narrow cut between the two stone arms is water, not a bridge.
export const quay=[
 [-34,-16],[-43.13,-16],[-45.62,-15.34],[-47.11,-13.82],[-47.11,-11.7],
 [-43.62,-11.7],[-43.62,-8.66],[-49.18,-8.66],[-50.65,-7.21],[-51.08,-.42],
 [-50.73,2.8],[-47.16,6.72],[-34,6.72]
];
export const portName='Borgo dei Pescatori';
export const inPort=(x,z)=>x< -33.95&&z<=6.72;
export const portGate={x:-35.44,z:-13.01,y:0};
export const landing={x:-41.91,z:-11.88};
export const loft={x:-38.28,z:-5.3,width:5.56,depth:7.34};
export const netZ=-3.43;
const edges=quay.slice(1).map(([u,v],i)=>{
 const [x,z]=quay[i],a=u-x,b=v-z;
 return {x,z,a,b,inv:1/(a*a+b*b)}
});
export function onQuay(x,z,r){
 if(x> -34+r||x< -51.08+r||z< -16+r||z>6.72-r)return false;
 if(x>=-34)return true;
 // Ray to the west. Leave the seam with the original island open.
 let land=false;
 for(const e of edges){
  const u=x-e.x,v=z-e.z;
  if((v<0)!==(v<e.b)&&u>e.a*v/e.b)land=!land;
  const t=Math.min(1,Math.max(0,(u*e.a+v*e.b)*e.inv));
  if((u-t*e.a)**2+(v-t*e.b)**2<r*r)return false
 }
 return land
}
