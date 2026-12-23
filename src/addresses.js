// Places on the town chart are separate from the coordinates used to
// simulate their rooms. Leave a full street between adjacent interiors.
export const centres={cafe:80,bakery:104,tailor:128,attic:152};
export const courtyard={x:-40.85,y:0,z:19.13};
export const ovenDoor={x:-43.04,y:0,z:16.54};
export const stitchDoor={x:-3.98,y:0,z:1.95};
export const basketLane={x:-36.44,z:16.14,y:0};
export function canopyHeight(x){
 const t=Math.min(1,Math.max(0,(x+44.205)/1.708));
 return 3.64-.641*t-.109*Math.sin(Math.PI*t)
}
export const canvasEdge={x:-43.1,z:12.52,y:canopyHeight(-43.1)};
// An open stretch beyond Farina for a walking companion to land on.
export const canvasFriend={...canvasEdge,z:16.612};
export const ovenRoof={x:-46.47,z:14.33,y:7.15+.35+6.15*.139-.281*.81};
export const names={cafe:'Caffè Sole',bakery:'Il Forno',tailor:'Aldo’s Workshop',attic:'La Soffitta'};
export const anchors={bakery:ovenDoor,tailor:stitchDoor,attic:canvasEdge};
export const roomsNear=(x,u)=>x<63?u<63:u>=63&&Math.abs(u-x)<15;
// A water inlet still surrounds the old west pier. The two narrow lanes
// on its landward side join the court to the fig garden.
export const cortile=[
 [-34,6.72],[-47.16,6.72],[-50.95,10.51],[-50.95,18.35],[-49.32,20.1],
 [-40,20.1],[-40,26.12],
 [-48.89,26.12],[-50.95,28.26],[-50.95,35.9],[-47.8,39.35],[-34,39.35]
];
export const inCourt=(x,z)=>x< -33.97&&z>6.72&&z<39.36&&(z<21||z>25);
export function courtLand(x,z,r){
 if(x< -50.95+r||x> -34+r||z<6.72-r||z>39.35-r)return false;
 const a=x-r;
 if(z<=20.1-r)return a>=Math.max(-47.16-Math.max(0,z-6.72-r),-50.95+Math.max(0,z-18.35+r)*.932);
 if(z>=26.12+r)return a>=Math.max(-48.89-(z-26.12-r)*.96,-50.95+Math.max(0,z-35.9+r)*.914);
 return a>=-40
}
export const local=(id,x,z,y=0)=>({x:centres[id]+x,z,y});
export const loftDisplay=local('attic',4.19,3.757,.853);
const arch=(label,target,p,r=1.68)=>({action:'door',label,target,r,...p});
export const doorways={
 outside:[arch('Enter Il Forno','bakery',ovenDoor,1.43),arch('Visit Aldo’s workshop','tailor',stitchDoor,1.09),
          arch('Squeeze through the shutter','attic',canvasEdge,1.36),arch('Slip through the skylight','skylight',ovenRoof,1.36)],
 bakery:[arch('Out to the courtyard','street',local('bakery',0,5.56),1.87),
         arch('Climb to La Soffitta','stairs',local('bakery',5.24,-4.078,.94),2.359)],
 tailor:[arch('Back to the piazza','piazza',local('tailor',0,5.56),1.94)],
 attic:[arch('Back to the bakery','down',local('attic',0,5.56),1.98),
        arch('Slip onto the awning','awning',local('attic',-5.78,-1.27),1.52),
        arch('Climb to the roof','roof',local('attic',5.29,-3.65),1.916)]
};
function landing(id,x,z,yaw,dx,dz,y=0,fy=y){
 const u=x+(centres[id]||0);
 return {id,x:u,z,y,yaw,friendX:u+dx,friendZ:z+dz,friendY:fy}
}
export const landings={
 bakery:landing('bakery',0,1.794,0,2.31,.53),
 tailor:landing('tailor',0,1.922,0,2.16,.6),
 stairs:landing('attic',0,1.933,0,2.26,.47),
 attic:landing('attic',-4.21,-1.21,-Math.PI*.5,.17,2.24),
 skylight:landing('attic',3.75,-1.67,Math.PI*.73,.21,2.18),
 down:landing('bakery',3.62,-1.64,Math.PI*.82,-2.27,.29),
 street:landing('',-42.37,16.53,-Math.PI*.61,1.57,1.94),
 piazza:landing('',-3.28,1.94,-Math.PI*.57,.44,2),
 awning:landing('',canvasEdge.x,canvasEdge.z,Math.PI*.884,0,canvasFriend.z-canvasEdge.z,canvasEdge.y),
 roof:landing('',ovenRoof.x,ovenRoof.z,-Math.PI*.5,0,2.06,ovenRoof.y)
};
export const hints={
 bakery:'Look for little white tracks on the tiles. Climb the wooden steps beside the counter to visit the attic.',
 attic:'Hop on the quilt for a nap. Try the trunk for decorating, the teal shutter for the awning or the ladder for the rooftops.',
 tailor:'Choose cloth beside the sewing machine. Bat a bobbin or duck behind the curtains while Aldo works.'
};
