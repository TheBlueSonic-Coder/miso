import {chapters,ovenOpen,shopOpen} from './court-book.js';
import {swatches} from './dollhouse.js';

// Farina has a story of her own, separate from the friendship counter.
const portrait='<svg aria-hidden="true" viewBox="0 0 96 91" class="farina">'+
 '<circle cx="48" cy="47" r="42" fill="#ce753b"/><circle cx="48" cy="44" r="42" fill="#ffcb70"/>'+
 '<circle cx="48" cy="44" r="36" fill="#ffe9ab"/>'+
 '<path fill="#2e2b38" d="M18 37 Q12 4 21 8 L40 20 Q49 19 57 20 L77 8 Q85 5 78 37 C105 88 -8 88 18 37"/>'+
 '<path fill="#ef9983" d="M22 32 21 15 33 24 M64 24 76 15 74 32"/>'+
 '<path fill="#fff4d8" d="M49 24 Q44 49 30 52 Q20 55 22 61 Q46 79 74 61 Q75 55 66 52 Q55 49 49 24"/>'+
 [32,64].map(x=>'<g transform="translate('+x+' 44)"><ellipse rx="9" ry="11" fill="#ed9c36"/><ellipse rx="5.5" ry="9" fill="#312232"/><circle cx="-2" cy="-4" r="2.5" fill="#fff4dc"/></g>').join('')+
 '<path d="M41 58q3 4 7-1 4 5 7 1" fill="none" stroke="#57382d" stroke-width="2.5" stroke-linecap="round"/>'+
 '<path fill="#e86562" d="M43 53q5-4 10 0-5 8-10 0"/>'+
 '<path d="m32 56-24-1m25 5L9 64m55-8 24-1m-25 5 24 4" stroke="#ba763a" stroke-width="1.8" stroke-linecap="round"/>'+
 '<path d="M14 70 Q48 79 82 70 L78 81 Q48 91 18 81" fill="#c46332"/><path d="M14 71 Q48 79 82 71" fill="none" stroke="#e8974f" stroke-linecap="round" stroke-width="7"/></svg>';
const paw='<svg aria-hidden="true"><use href="#paw"/></svg>';
const stories=[
 'Floury pawprints led from the bakery to the laundry.',
 'A little black and white kitten popped up in the basket.',
 'She blinked back. Her name is Farina.',
 'Two play bows and a dash through the courtyard!',
 'Farina showed me a striped awning and a little shutter.',
 'There was room for both of us on the quilt.'
];
export function breadcrumb(S,p,menu){
 const i=S.court.story,b=document.createElement('button');
 b.id='story';b.className='pawPage';
 b.innerHTML=(i>=2?portrait:paw)+'<span><strong>'+(i<3?'Little footprints':'Farina')+'</strong>'+
  '<small>'+(i===6?S.district.kitten.location():chapters[i][0]+' · '+i+' / 6')+'</small></span><b aria-hidden="true">›</b>';
 if(i===0)b.querySelector('small').textContent='A mystery at Il Forno';
 b.onclick=()=>menu('cortile');p.querySelector('.tabs').after(b)
}
export function lifeNote(S){
 return (ovenOpen(S.hour)?'Pia is baking in Il Forno.':'Pia is back at five in the morning.')+' '+
  (shopOpen(S.hour)?'Aldo is sewing in the piazza.':'Aldo left out the quilts.')+
  (S.court.story>2?' Farina · '+S.district.kitten.location():'')
}
export function storyPage(S,p,menu){
 const b=S.court,i=b.story,done=i===6,game=S.district.game;
 const line=(title,note)=>'<li><strong>'+title+'</strong> · '+note+'</li>';
 const header=done?'Room for two':chapters[i][0];
 const note=done?(game.friend===S.kitten?'Take turns hiding. Meow for a reply or tap the scent hint.':
  'Farina · '+S.district.kitten.location()+'. Try a play bow or choose Hide &amp; seek in Actions.') :chapters[i][1];
 p.className='journal folio';
 p.innerHTML+='<h1>'+(i<3?'Courtyard journal':'Miso &amp; Farina')+'</h1>'+
  '<div class="pawPage">'+(i>=2?portrait:paw)+'<span><strong>'+header+'</strong><small>'+note+'</small></span></div>'+
  '<div class="stamps" aria-label="'+i+' of 6 discoveries">'+chapters.map((a,j)=>'<span class="'+(j<i?'inked':'')+'">'+paw+'</span>').join('')+'</div>'+
  '<div class="row"><button class="action" id="book">Journal</button><button class="action" id="town">Map</button><button class="action main" id="goCourt">Courtyard</button></div>'+
  (i?'<h2>Our story</h2><ol>'+stories.slice(0,i).map(s=>'<li>'+s+'</li>').join('')+'</ol>':'')+
  '<h2>In the neighbourhood</h2><ul>'+
  line('Il Forno',b.loaf?'Pia’s little paw rolls go on Sofia’s breakfast tray.':'Knead the towel beside the oven and listen near the flour sacks.')+
  line('Aldo’s workshop',b.sewn?'You chose the '+swatches[b.cloth][0]+' quilt.'+(b.buttons?' You found a brass button.':' What’s in the button tin?'):'Enter the teal door beneath the west balcony in the piazza. Choose a quilt or bat a bobbin.')+
  (b.attic?line('La Soffitta','Open the old trunk to decorate. You can display three treasures here.'):'')+
  line('Hide &amp; seek',b.rounds?'Rounds played · '+b.rounds:'Invite a walking friend. In the piazza or indoors, open Actions and choose Hide &amp; seek.')+
  '</ul><div class="row">'+(b.attic?'<button class="action" id="loftReturn">La Soffitta</button>':'')+'<button class="action main" id="resume">Resume</button></div>';
 p.querySelector('#book').onclick=()=>menu('journal');
 p.querySelector('#town').onclick=()=>menu('map');
 p.querySelector('#goCourt').onclick=S.visitCourt;
 if(b.attic)p.querySelector('#loftReturn').onclick=S.visitAttic
}
