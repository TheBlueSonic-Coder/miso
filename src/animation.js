// A device preference like the lens. Keep it outside both the book of cats
// and the clay presets. Smooth play is the default, including blocked storage.
export const animationKey='porto-miao-clay-animation-1';
export function readMotion(){
 try{return localStorage.getItem(animationKey)==='stop'}catch{return false}
}
export function toggleMotion(S){
 S.stopMotion=!S.stopMotion;
 try{localStorage.setItem(animationKey,S.stopMotion?'stop':'smooth');return true}catch{return false}
}

// Use time, never the number of frames drawn. A busy device skips to the
// current exposure instead of slowing down. Stagger the performers slightly.
export const posesPerSecond=12;
export function poseTime(time,stepped,id=0){
 if(!stepped)return time;
 const offset=(id*5%11)/11;
 return Math.max(0,(Math.floor(time*posesPerSecond+offset+1e-8)-offset)/posesPerSecond)
}
export function blinkPose(time,id){
 const index=(Math.floor(time*posesPerSecond+1e-7)+id*7)%52;
 return index===2||index===3?1:index===1?.39:index===4?.27:0
}

// During a head turn the ears lead by a pose and the tip of the tail
// settles last. Keep this timing local to the puppet, outside physics.
export function listenPose(time,id){
 const beat=(Math.floor(time*posesPerSecond+1e-7)+id*13)%87;
 if(beat<37||beat>54)return 0;
 return [-.088,.2,.59,.89,1.052,1,.965,.953,.961,.958,.947,.948,.894,.754,.476,.197,.04,-.025][beat-37]
}
