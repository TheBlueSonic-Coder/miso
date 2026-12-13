import {Uint8BufferAttribute} from 'three';

// The modeller leaves two small, independent marks at each vertex. A rubbed
// edge takes less grain and more polish. A crevice keeps its warm tint in
// Eco and when its neighbouring object goes out of view.
const unit=x=>Math.round(255*Math.max(0,Math.min(1,x)));
export function imprint(g,sample){
 const p=g.attributes.position;
 const data=new Uint8Array(p.count*2);
 for(let i=0;i<p.count;i++){
  const [rub,shade]=sample(i,p.getX(i),p.getY(i),p.getZ(i));
  data[i*2]=unit(rub);data[i*2+1]=unit(shade)
 }
 g.setAttribute('clayTouch',new Uint8BufferAttribute(data,2,true));
 return g
}
export function clayTouch(source){
 const touch=source.attributes.clayTouch;
 return touch||new Uint8BufferAttribute(new Uint8Array(source.attributes.position.count*2),2,true)
}
