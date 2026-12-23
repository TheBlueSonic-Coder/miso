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
export function loftMenu(S,p,menu){
 const {court}=S;
 p.className='sewing';
 p.innerHTML+='<h1>La Soffitta</h1><p>Choose what to hang in the attic. Aldo keeps more quilt colours at his workshop in the piazza.</p>'+
  '<div class="sample" aria-hidden="true"><span>🐾</span></div><div class="decor"></div>'+
  '<div class="row"><button class="action" id="finds">Treasures</button><button id="resume" class="action main">Back to the attic</button></div>';
 const preview=p.querySelector('.sample');
 const [,fill,trim]=swatches[court.cloth];
 preview.style.setProperty('--cloth',hex(fill));preview.style.setProperty('--seam',hex(trim));
 for(const [k,name,path] of [
  ['plant','Climbing flowers','M12 8C1-1 1 11 7 12-1 21 12 24 12 16 18 25 25 13 17 12 25 6 14 1 12 8Z'],
  ['bunting','Patchwork flags','M1 4Q12 10 23 4L19 16 13 7 8 18Z'],
  ['stars','Hanging stars','M12 1 15 9 23 10 17 15 19 23 12 18 5 23 7 15 1 10 9 9Z']
 ]){
  const b=document.createElement('button');b.className='action';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'+name;
  const label=()=>b.setAttribute('aria-pressed',String(court[k]));
  label();b.onclick=()=>{court[k]=!court[k];label();S.saveNow()};
  p.querySelector('.decor').appendChild(b)
 }
 p.querySelector('#finds').onclick=()=>menu('treasures')
}
