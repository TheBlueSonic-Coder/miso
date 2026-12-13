// The workshop belongs to the device. No material setting goes into a cat's story.
export const workshopKey='porto-miao-clay-workshop-1';
export const controls=[
 ['depth','Fingerprints',0,250,5],
 ['rough','Roughness',0,100,5],
 ['wax','Wax sheen',0,200,5],
 ['sun','Sunlight',40,160,5],
 ['shadow','Shadow softness',0,100,5],
 ['warm','Warmth',-60,60,5]
];
export const finishes={
 Soft:{depth:85,rough:30,wax:125,sun:95,shadow:80,warm:5},
 Handmade:{depth:145,rough:50,wax:100,sun:100,shadow:65,warm:10},
 Pressed:{depth:195,rough:70,wax:80,sun:110,shadow:45,warm:15}
};
export function readLook(src){
 const result={...finishes.Handmade};
 for(const [key,,min,max,step] of controls){
  if(Number.isFinite(src?.[key]))result[key]=Math.min(max,Math.max(min,Math.round(src[key]/step)*step))
 }
 return result
}
export function loadLook(){
 try{return readLook(JSON.parse(localStorage.getItem(workshopKey)))}
 catch{return readLook()}
}
export const look=loadLook();
export function saveLook(){
 try{localStorage.setItem(workshopKey,JSON.stringify(readLook(look)));return true}
 catch{return false}
}
export function sameLook(a,b){return controls.every(([k])=>a[k]===b[k])}
// Apply after the time-of-day palette so a slider never accumulates a tint.
export function temperature(c,amount=1){
 const t=amount*look.warm/100;
 c.r*=1+t*.43;c.g*=1-t*.044;c.b*=1-t*.69;
 return c
}
