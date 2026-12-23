import {zones,wall} from './engine.js';
import {entrance,exit,arrivals,roomSpots,cafeRoom,halfWidth,halfDepth,ceiling} from './cafe.js';
import {centres,doorways,names,landings,anchors} from './addresses.js';
import {roomsAt} from './district.js';
import {furnish} from './furnish.js';

// The four small, independent stages are built only on a first visit.
// All share the clay material cache, collision grid and active cat batch.
// Returning reuses both the room and its colliders.
const built=new Map();
export function openRoom(id){
 if(!id)return null;
 if(built.has(id))return built.get(id);
 const centre=centres[id],cafe=id==='cafe';
 if(!cafe){
  const w=halfWidth,d=halfDepth;
  zones.push([centre-w+.34,centre+w-.34,-d+.34,d-.34]);
  for(const s of [-1,1]){
   wall(centre+s*(w-.19),0,.3,2*d+1,ceiling,0,'room');
   wall(centre,s*(d-.19),2*w+1,.3,ceiling,0,'room')
  }
 }
 const r=cafe?cafeRoom():furnish(id,centre,halfWidth,halfDepth,ceiling);
 const result={id,centre,title:names[id],anchor:cafe?entrance:anchors[id],
   exit:cafe?exit:doorways[id][0],spots:cafe?roomSpots:[...doorways[id],...roomsAt[id]],...r};
 built.set(id,result);
 return result
}
export function locationFor(key){
 if(key===true||key===false)return {id:key?'cafe':'',...arrivals[+key]};
 return landings[key]
}
export function goodbyeAt(room){
 return room.id==='cafe'?arrivals[0]:room.id==='tailor'?landings.piazza:landings.street
}
