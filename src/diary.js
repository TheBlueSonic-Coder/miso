import {stamps,souvenirs} from './memories.js';
import {belongs} from './finds.js';

const symbols={
 mouse:'M6 19q-3-1-3-4 2-7 10-6 7 1 7 7-1 4-7 3zM9 10a3.6 3.6 0 1 1 5-1M7 14v.2M19 17q6-2 2-7',
 pearl:'M9 20 3 11Q2 7 6 7q1-4 5-3 2-2 5 1 4-1 4 3 4 1 1 5l-6 7H9Zm-2-10 4 7m2-10v9m4-7-2 7',
 wool:'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM5 6l11 11M3 10l9 9M9 4l4 4m2-4-4 7m7-4-5 6m2 5q1 4 7 2',
 bell:'M4 18h16q-3-3-3-8a5 5 0 1 0-10 0q0 5-3 8ZM12 3v2m-2 16q2 1 4 0M2 10l1-3m18 0 1 3',
 boat:'M2 15q4 6 10 6t10-6zM12 3v11H4ZM15 6v6h6Z',
 daisy:'M12 6c-6-10-13 3-6 5-9 1-3 14 5 7 2 9 14 2 7-5 10-4-1-13-6-7ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 plume:'M4 21 16 8M7 18Q6 5 20 3q2 7-4 11h-3l1 2q-3 2-7 2Z',
 peg:'M10 12 17 3l4 3-8 7-6 9-4-3 7-7Zm0 0 3 1M6 5l5 4m4 6 4 4',
 fish:'M3 12Q8 2 17 10l5-3v10l-5-3Q8 22 3 12Zm5 0v.1M13 9q-2 3 0 6',
 paw:'M11 11Q1 17 7 21l5-1 5 1q6-4-4-10ZM5 8q-4-3-3 2t3-2M10 5Q8 0 7 4t3 1m5 0q3-5 3-1t-3 1m5 3q4-3 2 2t-2-2'
};
const dye={mouse:'#286fa0',wool:'#b73857',bell:'#b76225',pearl:'#b84855',mint:'#217b74',lemon:'#a35818',fish:'#246792',daisy:'#bb4670',boat:'#148080'};
function badge(id,done){
 const shape=symbols[id]||symbols[({wine:'wool',mint:'wool',lemon:'wool',shell:'pearl',sail:'boat',pip:'fish',luna:'wool',olive:'mouse',sunny:'daisy',cushion:'plume'})[id]]||symbols.paw;
 return '<span class="seal'+(done?' earned':'')+'" style="--dye:'+(dye[id]||dye[id==='wine'?'wool':'boat'])+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shape+'"/></svg></span>'
}
const hints={
 sail:'Ring for the boat on East Pier.',cave:'Meow in Echo Cave.',bridge:'Cross the gap on the cliff walk.',cushion:'Snuggle behind the lantern.',
 luna:'Pass Luna a ball of wool.',olive:'Share a toy in the sunshine.',pip:'Watch the fish on the crossing together.',fig:'Follow Fig to the island shortcut.',
 sunny:'Race Sunny through the lavender.',faro:'Let Faro get to know you.'
};
const button=(id,label,main=false)=>'<button id="'+id+'" class="action'+(main?' main':'')+'">'+label+'</button>';
export function album(S,p,menu){
 const m=S.memories,has=k=>m.marks.includes(k),pocket=S.pocket,near=pocket.storage(),open=S.paused==='treasures';
 const home=S.room?.id==='attic'?'by the door in La Soffitta':S.bond===4?'by the window inside Caffè Sole':'in Piazza del Sole beside the café';
 const go=id=>p.querySelector('#'+id);
 p.className='journal album';
 p.innerHTML+='<h1>'+(open?'Treasures':'Memories')+'</h1><div class="tabs"><button id="book">Friends</button><button id="memories">Memories</button><button id="treasures">Treasures</button></div>';
 if(!open){
  const clues={
   mouse:has('mouse')?'Olive and the blue mouse are together again.':m.mouth==='mouse'?'Find Olive on the map and give her the mouse.':m.thread?'Follow the blue thread across the bay. Sniff near the cave.':'Who is searching the baskets at East Pier in the morning?',
   wool:has('wool')?'The runaway ball made it back to the basket.':m.mouth==='wine'?'Return it to the little basket in Market Lane.':m.wool?'Catch the berry wool or give it another bat.':'Something is unravelling in Market Lane…',
   pearl:has('pearl')?(m.shell==='Home'?'A little piece of the sea to keep at home.':'A little piece of the sea for '+m.shell+'.'):m.mouth==='pearl'?'Give the shell to someone special or take it to your basket.':'Look for a shiny spiral by the pools in Echo Cave.',
   bell:has('bell')?'The launch answered the evening bell.':m.examined?'Climb the lighthouse. Pull the cord between 18:00 and 21:30.':'Meet Ada near Faro Jetty around 18:30. Follow her up the hill.'
  };
  p.innerHTML+='<div class="stripe">Little adventures <b>'+Object.keys(clues).filter(has).length+' / 4</b></div>'+
   Object.entries(clues).map(([id,s])=>'<div class="entry">'+badge(id,has(id))+'<div><strong>'+stamps[id]+'</strong><div class="clue">'+s+'</div></div></div>').join('')+
   '<div class="stripe">Postmarks <b>'+Object.keys(hints).filter(has).length+' / 10</b></div><div class="marks">'+Object.entries(hints).map(([id,hint])=>
    '<div>'+badge(id,has(id))+'<span>'+(has(id)?stamps[id]:hint)+'</span></div>').join('')+'</div>';
 }else{
  const canTake=near&&!m.mouth;
  p.innerHTML+='<p>'+(near?S.room?.id==='attic'?'Your own basket, shared with home. A fourth find replaces the oldest.':'Show up to three finds. A fourth replaces the oldest.': 'Visit the wicker basket '+home+' to arrange your finds.')+'</p>'+
   '<div class="shelfstrip">'+[0,1,2].map(i=>'<span>'+(m.shelf[i]?badge(m.shelf[i],true)+souvenirs[m.shelf[i]]:'Empty')+'</span>').join('')+'</div>'+
   '<div class="stripe">Little treasures <b>'+m.found.length+' / '+Object.keys(souvenirs).length+'</b></div>'+
   (m.found.length===0?'<p>Use Sniff under Actions to find a trail. Pick up a toy, then try meowing with your mouth full.</p>':m.found.map(id=>{
    const given=belongs(m,id),carried=id===m.mouth,shown=m.shelf.includes(id);
    const status=given?id==='mouse'?'With Olive':m.shell==='Home'?'At home':'With '+m.shell:carried?'Carrying':shown?'On display':'Found';
    const controls=!near||given?'':button('pin-'+id,shown?'Put away':'Show')+(canTake?button('take-'+id,'Carry',true):'');
    return '<div class="entry">'+badge(id,true)+'<div class="bio"><strong>'+souvenirs[id]+'</strong><div class="clue">'+status+'</div></div>'+controls+'</div>'
   }).join(''));
 }
 p.innerHTML+='<div class="row">'+button('chart','Island map')+button('resume','Resume',true)+'</div>';
 go(S.paused).className='on';
 go('book').onclick=()=>menu('journal');go('chart').onclick=()=>menu('island');
 for(const k of ['memories','treasures'])go(k).onclick=()=>menu(k);
 for(const id of m.found){
  const pin=go('pin-'+id),take=go('take-'+id);
  if(pin)pin.onclick=()=>{const y=p.scrollTop;pocket.display(id);menu('treasures');p.scrollTop=y};
  if(take)take.onclick=()=>pocket.fetch(id)
 }
}
export function shellChoice(S,p,menu){
 const target=S.pocket.offer();
 p.innerHTML+='<h2>A shell for someone</h2>'+badge('pearl',true)+'<p>'+(target==='Home'?'Keep the dawn shell by your basket': 'Give the dawn shell to '+target)+'? It will stay there as a memory.</p><div class="row">'+button('cancel','Keep carrying')+button('agree',target==='Home'?'Keep at home':'Give to '+target,true)+'</div>';
 p.querySelector('#cancel').onclick=()=>menu('');
 p.querySelector('#agree').onclick=()=>{menu('');S.pocket.accept(target)}
}
