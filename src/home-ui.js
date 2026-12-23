import {swatches} from './dollhouse.js';
import {shopOpen} from './court-book.js';
import {hex} from './looks.js';
export function tailoring(S,p){
 const working=shopOpen(S.hour),cloth=S.court.cloth;
 let pick=cloth;
 p.className='sewing';
 p.innerHTML+='<h1>Aldo’s workshop</h1><p>'+(working?'Aldo can stitch a quilt for the attic.':'Aldo left the finished quilts out. Pick one for the attic.')+'</p>'+
  '<div class="sample" aria-hidden="true"><span>🐾</span></div>'+
  '<div class="fabrics" role="group" aria-label="Quilt colour"></div>'+
  '<div class="row"><button class="action" id="resume">Back</button><button id="stitch" class="action main"></button></div>';
 const chips=p.querySelector('.fabrics'),quilt=p.querySelector('.sample'),sew=p.querySelector('#stitch');
 function select(i){
  pick=i;
  const [name,colour,edge]=swatches[pick];
  quilt.style.setProperty('--cloth',hex(colour));quilt.style.setProperty('--seam',hex(edge));
  sew.textContent=(working?'Stitch ':'Choose ')+name;
  [...chips.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 swatches.forEach(([name,colour,edge],i)=>{
  const b=document.createElement('button');b.className='pose';b.type='button';
  b.innerHTML='<i style="--cloth:'+hex(colour)+';--seam:'+hex(edge)+'"></i>'+name;
  b.onclick=()=>select(i);chips.appendChild(b)
 });
 sew.onclick=()=>S.district.fabric(pick);select(cloth)
}
