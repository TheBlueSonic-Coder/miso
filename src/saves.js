import {restore,serialize} from './friends.js';
import {portrait} from './looks.js';
export const storageKey='porto-miao-clay-c5';
const old=['porto-miao-neighbours-3','porto-miao-rooftops-2','porto-miao-summer-1'];
const clean=data=>JSON.parse(serialize(restore(data&&typeof data==='object'?data:{})));
const isSave=x=>x&&typeof x==='object'&&Array.isArray(x.fish)&&Array.isArray(x.friends);
export function openBook(read){
 const get=k=>{try{return JSON.parse(read(k))}catch{return null}};
 // Seed once when both games share an origin. Never write to the regular book.
 const saved=get(storageKey)??get('porto-miao-nine-lives-4');
 if(saved?.edition===4&&Array.isArray(saved.slots)){
  const slots=[0,1,2].map(i=>isSave(saved.slots[i])?clean(saved.slots[i]):null);
  if(slots.some(Boolean))return {edition:4,slots,active:[0,1,2].includes(saved.active)&&slots[saved.active]?saved.active:slots.findIndex(Boolean)}
 }
 for(const k of old){
  const older=get(k);
  if(isSave(older))return {edition:4,active:0,slots:[clean(older),null,null],legacy:true}
 }
 return {edition:4,active:0,slots:[null,null,null]}
}
export function backup(slot){
 return JSON.stringify({game:'Porto Miao',edition:4,cat:clean(slot)},null,2)
}
export function readBackup(s){
 if(typeof s!=='string'||s.length>48000)throw Error('Choose a Porto Miao save file.');
 const data=JSON.parse(s);
 if(data?.game!=='Porto Miao'||data.edition!==4||!isSave(data.cat)||typeof data.cat.look?.name!=='string')throw Error('Choose a Nine Lives save.');
 return clean(data.cat)
}
export function fileShelf(S,p,menu){
 const B=S.book;
 p.innerHTML+=`<h1>Your cats</h1><p>Each cat has a separate summer in Porto Miao.</p>
 <div id="slots"></div><div id="saveNote" role="status">${S.save?'Progress saves in this browser.':'Browser saving is unavailable. Download a backup before leaving.'}</div>
 <div class="row"><button class="action" id="backup">Save file</button><button class="action" id="loadFile">Import file</button><button class="action main" id="resume">Resume</button></div>
 <input type="file" id="incoming" hidden accept=".json,application/json"><button class="secondary" id="startOver">Reset this cat’s progress</button>`;
 const q=k=>p.querySelector('#'+k),note=s=>q('saveNote').textContent=s;
 B.slots.forEach((c,i)=>{
  const live=i===B.active,el=document.createElement('button');
  el.className='slot'+(live?' live':'');
  el.innerHTML=c?`<svg viewBox="0 0 90 90">${portrait(c.look)}</svg><span><b>${c.look.name}</b><small>Day ${c.day} · ${c.friends.length} ${c.friends.length===1?'friend':'friends'} · ${c.fish.length} fish</small></span><strong>${live?'Edit look':'Play'}</strong>`:'<span class="plus">+</span><span><b>Create a cat</b><small>Empty save '+(i+1)+'</small></span>';
  el.onclick=()=>{if(c&&!live)S.loadCat(i);else S.creator(i)};
  q('slots').appendChild(el)
 });
 q('backup').onclick=()=>{
  S.saveNow();
  const a=document.createElement('a');const url=URL.createObjectURL(new Blob([backup(B.slots[B.active])],{type:'application/json'}));
  a.download='Porto Miao - '+S.look.name+' - day '+S.day+'.json';a.href=url;p.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  note('Keep the JSON file to move this cat to another browser.')
 };
 q('loadFile').onclick=()=>{
  q('incoming').value='';q('incoming').click()
 };
 q('incoming').onchange=async e=>{
  const input=e.target,file=input.files[0];if(!file)return;
  try{
   if(file.size>48000)throw Error();
   const item=readBackup(await file.text()),i=B.slots.indexOf(null);
   if(S.paused!=='shelf'||!input.isConnected)return;
   if(i<0){
    const el=q('saveNote');el.textContent='All slots are full. Replace '+S.look.name+' with '+item.look.name+' from day '+item.day+'? Save a copy of your current cat first if you want to keep it.';
    const box=document.createElement('div');box.className='row';
    const btn=(label,f)=>{const b=document.createElement('button');b.textContent=label;b.className='action';b.onclick=f;box.appendChild(b)};
    btn('Keep current cat',()=>menu('shelf'));
    btn('Replace current cat',()=>S.replaceSave(item));
    el.appendChild(box);return
   }
   B.slots[i]=item;S.saveNow();menu('shelf');note('Imported '+item.look.name+' into save '+(i+1)+'.')
  }catch{if(input.isConnected)note('Could not read this save. Please choose a Nine Lives JSON file.')}
 };
 q('startOver').onclick=()=>menu('reset')
}
