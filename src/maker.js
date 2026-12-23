import {canWear,defaults,styles,cleanName,rolledLook,presets,portrait,hex} from './looks.js';
import {createStudio} from './studio.js';
import {clamp,PI,renderer} from './engine.js';
import {restore} from './friends.js';

const $=s=>document.querySelector(s);
const icon=(path,shape='')=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/>'+shape+'</svg>';
const replay=icon('M3 10a9 9 0 1 1 2 8M3 3v7h7');
const arrow=icon('M4 12H20M13 5l7 7-7 7');
const rotate=icon('M17 6c3 1 5 2 5 5s-4 5-10 5-10-2-10-5 2-4 5-5m4 6 4 4-4 4');
const shuffle=icon('M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3');
const check=icon('m5 12 5 5L20 7');
const pages=['Looks','Coat','Face','Body','Style'];
let model,draft,base,slot,part,first,exited,unlocked,linked;
function sync(){
 const label=cleanName($('#petName').value);
 $('#beginLabel').textContent=(first?'Play as ':'Save ')+label;
}
function label(title,value=''){
 return '<div class="choiceLabel"><b>'+title+'</b><span>'+value+'</span></div>'
}
function options(k,title,swatches=false){
 const opts=styles[k];
 return label(title,swatches?opts[draft[k]][0]:'')+'<div class="'+(swatches?'paints':'choices')+'">'+opts.map((n,i)=>{
  if(k==='trim'&&!canWear(i,unlocked))return '';
  const on=draft[k]===i;
  const name=swatches?n[0]:n;
  return '<button type="button" '+(swatches?'style="background:'+(k==='trim'&&i===10?'repeating-linear-gradient(120deg,#2c7ab9 0 7px,#fff0cd 7px 12px)':hex(n[1]))+';color:'+([3,4,1,2,11].includes(i)&&k!=='trim'?'#493d32':'white')+'"':'')+' data-prop="'+k+'" data-n="'+i+'" title="'+name+'" aria-label="'+title+' · '+name+'" aria-pressed="'+on+'">'+(swatches?on?check:'':name)+'</button>'
 }).join('')+'</div>'
}
function show(){
 document.querySelectorAll('#parts button').forEach((b,i)=>b.setAttribute('aria-pressed',i===part));
 const choices=$('#settings');
 let html='';
 if(!part){
  html='<div class="presetList">'+presets.map(([title,a],i)=>{
   const target={...defaults,...a};
   const on=Object.keys(target).every(k=>k==='name'||k==='trim'||target[k]===draft[k]);
   return '<button type="button" aria-pressed="'+on+'" data-preset="'+i+'"><svg viewBox="0 0 90 90">'+portrait(target)+'</svg>'+title+(on?'<i>'+check+'</i>':'')+'</button>'
  }).join('')+'</div>'
 }
 if(part===1){
  html=options('pattern','Markings')+options('fur',draft.pattern===4?'Point colour':'Fur',true);
  if([0,3,5,6].includes(draft.pattern))html+=options('mark','Patch colour',true);
 }
 if(part===2){
  html=options('ear','Ears')+options('eye',linked?'Eye colour':'Left on screen',true);
  if(!linked)html+=options('other','Right on screen',true);
  html+='<button type="button" aria-pressed="'+linked+'" id="pair"><i>'+(linked?check:'')+'</i>Match eye colours</button>';
 }
 if(part===3)html=options('build','Size')+options('fluff','Fur length')+options('tail','Tail');
 if(part===4){
  html=options('wear','Accessories');
  if(draft.wear!==4)html+=options('trim','Colour',true);
  html+='<div class="unlock"><svg><use href="#paw"/></svg><span>Become best friends with the town cats to unlock five extra colours.</span></div>'
 }
 choices.innerHTML=html;
 choices.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const prev=choices.scrollTop;
  if(b.dataset.preset!==undefined){
   draft={...defaults,...presets[Number(b.dataset.preset)][1]};linked=draft.eye===draft.other;
  }else if(b.id==='pair'){linked=!linked;if(linked)draft.other=draft.eye}
  else{
   const k=b.dataset.prop,n=Number(b.dataset.n);draft[k]=n;
   if(k==='eye'&&linked)draft.other=n;
   if(k==='mark'&&draft.fur===n||k==='fur'&&draft.mark===n){
    const other=k==='mark'?'fur':'mark';draft[other]=n===6?0:6
   }
  }
  update();choices.scrollTop=prev
 })
}
function update(){
 model.cat.style(draft);show();sync()
}
export function creator(S,i,cancel,done){
 if(!model)model=createStudio();
 slot=i;base=restore(S.book.slots[i]||{});unlocked=base.bonds;
 first=!S.established||i!==S.book.active||!S.book.slots[i];
 draft={...base.look};linked=draft.eye===draft.other;part=0;
 model.yaw=PI-.582;model.time=0;model.spin=0;model.pose='';model.drag=null;
 model.cat.charm.scale.setScalar(base.bond===4?1.17:0);
 $('#hud').hidden=$('#layer').hidden=true;
 const el=$('#maker');el.hidden=false;S.paused='creator';exited=false;
 el.innerHTML=`<div id="turntable" aria-label="Rotate cat preview">
 <div id="wordmark"><div><svg><use href="#paw"/></svg> Porto Miao</div><b></b></div>
 <div class="spinTools"><button type="button" id="turnL" aria-label="Rotate left">‹</button><span>${rotate}Drag to turn</span><button type="button" id="turnR" aria-label="Rotate right">›</button></div>
 <div class="try"><button type="button" id="tryPose"><svg><use href="#paw"/></svg>Try a pose</button></div>
 </div>
 <form id="editCard" autocomplete="off">
 <div class="editTop"><h1>${first?'Create your cat':'Edit your cat'}</h1><button type="button" id="original" title="Undo all changes" aria-label="Undo all changes">${replay}</button><button type="button" id="mix">${shuffle} Surprise me</button></div>
 <label id="nameBox">Name<input id="petName" type="text" maxlength="14" spellcheck="false" aria-label="Cat name" placeholder="Miso"></label>
 <div id="parts">${pages.map((p,i)=>'<button type="button" data-tab="'+i+'">'+p+'</button>').join('')}</div>
 <div id="settings"></div>
 <div class="finish">${first&&S.book.legacy&&i===0?'<small>Your earlier progress will come with you.</small>':''}
 <div>${first&&!S.established?'':'<button type="button" id="undo">Cancel</button>'}<button type="submit" id="begin"><span id="beginLabel"></span>${arrow}</button></div></div>
 </form>`;
 // Keep the title in the studio in step with the offline file.
 $('#wordmark b').textContent=document.title.split(' · ').slice(-2).reverse().join(' · ').toUpperCase();
 const table=$('#turntable'),input=$('#petName');
 input.value=draft.name;input.oninput=sync;input.onfocus=()=>input.select();
 function leave(){
  exited=true;el.hidden=true;renderer.shadowMap.needsUpdate=true;S.paused='';el.replaceChildren()
 }
 S.dismissCreator=()=>{
  if(exited)return;
  if(first&&!S.established){$('#editCard').requestSubmit();return}
  leave();cancel()
 };
 if($('#undo'))$('#undo').onclick=S.dismissCreator;
 $('#editCard').onsubmit=e=>{
  e.preventDefault();
  if(exited)return;
  draft.name=cleanName(input.value);
  leave();done(slot,draft,base)
 };
 $('#parts').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{part=i;show();$('#settings').scrollTop=0});
 $('#original').onclick=()=>{draft={...base.look};input.value=draft.name;linked=draft.eye===draft.other;model.yaw=PI-.582;model.spin=0;update()};
 $('#mix').onclick=()=>{draft=rolledLook(cleanName(input.value));linked=draft.eye===draft.other;model.cat.happy=.91;update()};
 let pose=0;
 $('#tryPose').onclick=()=>{model.pose=['wave','stretch','sit','roll','trot','knead','wash'][pose++%7];model.timer=0};
 $('#turnL').onclick=()=>{model.yaw-=PI/4;model.spin=0};
 $('#turnR').onclick=()=>{model.yaw+=PI/4;model.spin=0};
 table.onpointerdown=e=>{
  if(e.target.closest('button'))return;
  table.setPointerCapture(e.pointerId);model.drag={id:e.pointerId,x:e.clientX};model.spin=0;
 };
 table.onpointermove=e=>{
  if(!model.drag||e.pointerId!==model.drag.id)return;
  const d=e.clientX-model.drag.x;model.yaw+=d*.012;model.spin=clamp(d*.081,-1.6,1.6);model.drag.x=e.clientX
 };
 table.onlostpointercapture=()=>model.drag=null;
 update()
}
export function preview(dt,stepped){if(model&&!exited)model.render(dt,stepped)}
