import {wall,zones} from './engine.js';
import {startTrail} from './friends.js';
import {carton,delivery,teaspoon,treats} from './curiosity.js';
import {buildSalon} from './salon.js';

// Keep an isolated patch of collision space far from every outdoor route.
// Coordinates in the model and furniture layout are relative to its centre.
export const centre=80, halfWidth=6.8, halfDepth=6.4, ceiling=7.4;
export const entrance={action:'enter',label:'Enter Caffè Sole',x:4.12,z:.56,y:0,r:1.01};
export const exit={action:'exit',label:'Back to the piazza',x:centre,z:5.66,y:0,r:1.98};
export const basket={action:'cosy',label:'Curl up in the basket',x:centre-4.13,z:2.45,y:.36,r:2};
export const seat={action:'cosy',label:'Nap by the window',x:centre+5.72,z:.4,y:1.01,r:2.15};
export const besideBasket={x:basket.x+1.68,y:0,z:basket.z-.47};
export const besideSeat={x:seat.x,y:seat.y,z:seat.z-1.38};
const parcel=carton(centre+3.37,4.5);
export const roomSpots=[exit,basket,seat,parcel,...treats(centre)];
export const arrivals=[
 // Face the open terrace so a companion can settle alongside the mat.
 {x:entrance.x,z:entrance.z,yaw:.645,friendX:2.14,friendZ:1.61},
 {x:centre,z:1.25,yaw:0,friendX:centre+2.46,friendZ:1.46}
];
export function arrive(cat,friend,indoors,p=arrivals[+indoors]){
 const place=(c,x,z,y=0)=>Object.assign(c,{x,z,y,yaw:p.yaw,speed:0,vy:0,climb:0,hop:0,
  landing:0,sleeping:false,restPoint:null,bed:null,petted:null,route:null,pat:0,reply:0});
 place(cat,p.x,p.z,p.y);
 if(friend){place(friend,p.friendX,p.friendZ,p.friendY);startTrail(friend,cat)}
}
let room;
export function cafeRoom(){
 if(room)return room;
 const W=halfWidth,D=halfDepth;
 zones.push([centre-W+.34,centre+W-.34,-D+.34,D-.34]);
 // The same collider list bounds the cats, jump prediction and the camera.
 const solid=(x,z,w,d,h,kind='solid')=>wall(centre+x,z,w,d,h,0,kind);
 for(const s of [-1,1]){
  solid(s*(W-.19),0,.3,2*D+1,ceiling,'room');
  solid(0,s*(D-.19),2*W+1,.3,ceiling,'room')
 }
 const table={x:-3.85,z:-1.35};
 const chairs=[{x:-2.15,z:-1.35,side:1},{x:-5.55,z:-1.35,side:-1}];
 solid(table.x,table.z,1.96,1.96,1.42);
 for(const {x,z,side} of chairs){
  solid(x,z,1.1,1.14,.76);
  solid(x+side*.51,z,.12,1.08,1.52,'back')
 }
 solid(0,-4.96,9.5,2.85,1.67);
 solid(0,-5.94,9.48,.94,5.1,'cabinet');
 solid(-2.99,-4.68,2.34,1.51,2.91);
 solid(2.99,-4.68,2.44,1.57,2.86);
 solid(basket.x-centre,basket.z,2.18,1.82,basket.y);
 solid(seat.x-centre,seat.z,1.94,4.82,seat.y);
 const trees=[[-5.8,-4.76],[5.8,-4.76],[-5.75,5.18],[5.75,5.18]];
 for(const [x,z] of trees)solid(x,z,1.2,1.2,3.3,'plant');
 room=buildSalon({centre,W,D,ceiling,table,chairs,trees,basket,seat});
 delivery(room.scene,parcel);
 room.cutlery=teaspoon(room.scene,centre);
 roomSpots.push(room.cutlery.spoon);
 return room
}
