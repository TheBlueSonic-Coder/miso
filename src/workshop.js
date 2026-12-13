import {controls,finishes,look,saveLook,sameLook} from './clay-settings.js';
import {tuneClay} from './clay.js';

const stamp=`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true">
 <path d="M3 14C4 5 12 1 21 4M6 22C8 16 4 12 13 8Q21 5 25 13M25 6Q31 11 28 20M3 18v1M11 26C15 21 8 13 16 12C24 11 17 20 25 25M15 29Q18 24 16 16M21 28l-1-3M24 17l1 3"/>
</svg>`;
export const workshopLabel=stamp+'<span>Clay Workshop</span><kbd>L</kbd>';

// The preview is live in the same scene, with the same clock, controls and
// camera. Only explicit acceptance writes the device-wide look.
export function installWorkshop(S,menu,toast){
 const hud=document.querySelector('#hud'),el=document.createElement('aside');
 el.id='workshop';el.tabIndex=-1;el.hidden=true;el.setAttribute('aria-label','Clay Workshop');
 const ranges=controls.map(([key,label,min,max,step])=>
  `<label for="dial-${key}"><span>${label}</span><output id="show-${key}" for="dial-${key}"></output>
   <input id="dial-${key}" type="range" aria-label="${label}" min="${min}" max="${max}" step="${step}" data-dial="${key}"></label>`);
 el.innerHTML=`
 <header><span class="stamp">${stamp}</span><h2>Clay Workshop</h2>
  <button id="foldWorkshop" aria-label="Minimise workshop" title="Minimise">−</button>
  <button id="cancelWorkshop" aria-label="Cancel changes" title="Cancel changes (Esc)">×</button></header>
 <div class="clayPresets" role="group" aria-label="Whole scene presets">
  ${Object.keys(finishes).map(n=>`<button data-finish="${n}">${n}</button>`).join('')}
 </div>
 <div class="clayTabs" role="group" aria-label="Controls">
  <button data-bank="surface"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 13 10 6 10-6M2 17l10 6 10-6M2 9l10-6 10 6-10 6Z"/></svg>Surface</button>
  <button data-bank="light"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M20 4l-2 2M6 18l-2 2"/></svg>Light</button>
 </div>
 <div id="surfaceDials" class="dials">${ranges.slice(0,3).join('')}</div>
 <div id="lightDials" class="dials" hidden>${ranges.slice(3).join('')}</div>
 <div class="mixButtons">
  <button id="beforeLook" aria-pressed="false">Before</button>
  <button id="defaultLook">Reset</button>
  <button id="keepLook">Done</button>
 </div>
 <div id="mixNote" role="status"></div>`;
 hud.appendChild(el);
 const find=s=>el.querySelector(s);
 const dialList=[...el.querySelectorAll('[data-dial]')];
 const presets=[...el.querySelectorAll('[data-finish]')];
 const tabs=[...el.querySelectorAll('[data-bank]')];
 const fold=find('#foldWorkshop'),before=find('#beforeLook');
 let initial,draft,comparing=false,folded=false;
 function paint(){
  Object.assign(look,comparing?initial:draft);
  tuneClay();
  for(const b of presets)b.setAttribute('aria-pressed',sameLook(look,finishes[b.dataset.finish]));
  for(const input of dialList){
   const key=input.dataset.dial,v=look[key];
   const text=(key==='warm'&&v>0?'+':'')+v+(key==='warm'?'':'%');
   input.value=v;input.setAttribute('aria-valuetext',text);
   input.style.setProperty('--amount',(v-input.min)/(input.max-input.min)*100+'%');
   find('#show-'+key).value=text;
   input.disabled=comparing
  }
  before.setAttribute('aria-pressed',comparing);
  before.textContent=comparing?'Preview':'Before';
  before.disabled=sameLook(draft,initial);
  const note=find('#mixNote'),message=comparing?'Showing the look you opened with.':'Done saves this look for all your cats.';
  if(note.textContent!==message)note.textContent=message;
  find('#keepLook').textContent=comparing?'Keep edit':'Done';
  el.classList.toggle('before',comparing)
 }
 function setBank(bank){
  for(const b of tabs){
   const active=b.dataset.bank===bank;
   b.setAttribute('aria-pressed',active);
   find('#'+b.dataset.bank+'Dials').hidden=!active
  }
 }
 function setFolded(value){
  folded=value;
  fold.textContent=folded?'+':'−';
  fold.setAttribute('aria-label',folded?'Expand workshop':'Minimise workshop');
  fold.title=folded?'Expand':'Minimise';
  fold.setAttribute('aria-expanded',!folded);
  el.classList.toggle('folded',folded);
  hud.classList.toggle('mixing',!el.hidden&&!folded)
 }
 function open(){
  if(S.paused)menu('');
  if(el.hidden){
   initial={...look};draft={...look};comparing=false;
   el.hidden=false;setBank('surface')
  }
  setFolded(false);paint();el.focus({preventScroll:true})
 }
 function close(keep){
  if(el.hidden)return;
  Object.assign(look,keep?draft:initial);
  tuneClay();
  el.hidden=true;setFolded(false);
  if(keep&&!saveLook())toast('This look lasts until you reload or close the tab.','paw');
  document.querySelector('#world').focus({preventScroll:true})
 }
 function preset(name){
  draft={...finishes[name]};comparing=false;paint()
 }
 for(const b of presets)b.onclick=()=>preset(b.dataset.finish);
 for(const b of tabs)b.onclick=()=>setBank(b.dataset.bank);
 for(const input of dialList)input.oninput=()=>{
  draft[input.dataset.dial]=input.valueAsNumber;paint()
 };
 find('#defaultLook').onclick=()=>preset('Handmade');
 fold.onclick=()=>{comparing=false;paint();setFolded(!folded)};
 before.onclick=()=>{comparing=!comparing;paint()};
 find('#keepLook').onclick=()=>close(true);
 find('#cancelWorkshop').onclick=()=>close(false);
 return {open,handle(e){
  if(e.code==='KeyL'&&(!S.paused||S.paused==='pause')){
   if(!e.repeat){if(el.hidden||folded||S.paused)open();else close(true)}
   e.preventDefault();return true
  }
  if(S.paused||el.hidden)return false;
  if(e.code==='Escape'){
   e.preventDefault();if(!e.repeat)close(false);return true
  }
  // Arrow keys operate a focused slider. Walking with WASD remains available.
  if(e.target!==el&&el.contains(e.target)&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','Home','End','PageUp','PageDown'].includes(e.code))return true;
  return false
 }}
}
