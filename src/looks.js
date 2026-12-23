// The same validated design drives the preview, the game and portrait artwork.
export const pigments=[
 ['Ginger',0xf59034,0xb8451b],['Marmalade',0xffc364,0xd5692e],['Biscuit',0xe6b692,0x99603d],
 ['Snow',0xfff9eb,0xb3b2bc],['Pearl',0xc5ced9,0x708093],['Storm',0x607696,0x2d3959],
 ['Midnight',0x37344a,0x191725],['Cocoa',0x895640,0x49302d],['Seal',0x503944,0x2c1e2a],
 ['Cinnamon',0xc16646,0x692f20],['Lilac',0xb195bc,0x5d4b87],['Rose',0xffafab,0xbb5e6c]
];
export const eyes=[['Jade',0x39b7a2],['Honey',0xf6ac32],['Lagoon',0x3ed9d9],['Sky',0x65abf5],['Hazel',0x9bbc43],['Iris',0xaf81ed],['Chestnut',0xaa6245],['Copper',0xe77834]];
export const patterns=['Tabby','Solid','Tuxedo','Calico','Points','Spotted','Tortie'];
export const builds=['Kitten','Classic','Big cat'],ears=['Upright','Rounded','Tufted'],tails=['Long','Plume','Bobtail'],ruff=['Sleek','Fluffy'];
export const wear=['Scarf','Bow tie','Bell collar','Daisy','None'];
export const dyes=[['Poppy',0xe93838],['Lagoon',0x159e9c],['Cornflower',0x5275db],['Marigold',0xffac14],['Bougainvillea',0xec4789],['Leaf',0x50a839],['Indigo',0x5645b1],['Peach',0xff9962],['Rose',0xed6986],['Sky',0x3586bd],['Sailor',0x3078b4],['Sun Stitch',0x128583],['Fig Stitch',0x864682]];
export const dyeFor=id=>id===6?10:id;
export function dyeSample(i){
 const colour=hex(dyes[i][1]);
 return i<10?colour:i===10?'repeating-linear-gradient(120deg,#2c7ab9 0 7px,#fff0cd 7px 12px)':
  'radial-gradient(circle,#ffdc84 0 2px,transparent 2.5px) 0 0 / '+(i===11?'9px 9px':'13px 13px')+' '+colour
}
export const canWear=(i,bonds,court)=>i===11?!!court?.sewn:i===12?!!court?.buttons:i===10?bonds?.[6]===3:i<1||i>5||bonds?.[i]===3;
export const styles={pattern:patterns,fur:pigments,mark:pigments,eye:eyes,other:eyes,build:builds,ear:ears,tail:tails,fluff:ruff,wear,trim:dyes};
export const defaults={name:'Miso',pattern:0,fur:0,mark:9,eye:0,other:0,build:1,ear:0,tail:0,fluff:0,wear:0,trim:0};
export const hex=n=>'#'+n.toString(16).padStart(6,'0');
export function cleanName(s){
 const raw=typeof s==='string'?s.normalize('NFC').replace(/[^\p{L}\p{N} ’'-]/gu,'').replace(/\s+/g,' ').trim():'';
 return /[\p{L}\p{N}]/u.test(raw)?Array.from(raw).slice(0,14).join(''):'Miso'
}
export function lookOf(raw,bonds=[],court){
 const a={...defaults,name:cleanName(raw?.name)};
 for(const [k,options] of Object.entries(styles)){
  const n=raw?.[k];
  if(Number.isInteger(n)&&n>=0&&n<options.length)a[k]=n
 }
 if(!canWear(a.trim,bonds,court))a.trim=0;
 return a
}
export function palette(a){
 const cream=0xfff3da,dark=0x372e3c;
 const fur=a.faro?0xffe6bc:pigments[a.fur][1],mark=pigments[a.mark][1];
 return {fur,mark,cream,dark,base:[3,4].includes(a.pattern)?cream:fur,feet:[0,2,3,5].includes(a.pattern)?cream:fur,
  bib:[0,2,3,5].includes(a.pattern)?cream:a.pattern===4?0xffe2bb:fur,
  trim:dyes[a.trim][1],eye:eyes[a.eye][1],other:eyes[a.other][1]}
}
export const presets=[
 ['Ginger',{}],['Tuxedo',{pattern:2,fur:6,eye:1,other:1,wear:1,trim:6}],
 ['Calico',{pattern:3,mark:6,eye:4,other:4,wear:3}],
 ['Seal point',{pattern:4,fur:8,eye:3,other:3,wear:2,trim:9}],
 ['Silver',{pattern:0,fur:4,mark:5,eye:2,other:2,fluff:1,tail:1,ear:2,trim:8}],
 ['Tortie',{pattern:6,fur:6,mark:0,eye:1,other:4,trim:7}],
 ['Snow',{pattern:1,fur:3,fluff:1,tail:1,eye:3,other:0,trim:6,wear:1}],
 ['Bengal',{pattern:5,fur:1,mark:7,eye:4,other:4,wear:2}],
 ['Midnight',{pattern:1,fur:6,eye:1,other:1,wear:3,trim:7}]
];
export function rolledLook(name,roll=Math.random){
 const n=l=>Math.floor(roll()*l);
 const a={...defaults,...presets[n(presets.length)][1],name,ear:n(3),tail:n(3),fluff:n(2),build:n(3),wear:n(5),trim:[0,6,7,8,9][n(5)],eye:n(8)};
 if(roll()>.33)a.fur=n(12);
 if(a.fur===a.mark)a.mark=a.fur===6?1:6;
 a.other=roll()>.75?n(8):a.eye;
 return a
}
export function portrait(a){
 const {fur,mark,bib,trim,eye,other}=palette(a),c=hex(fur),m=hex(mark);
 const white=a.pattern===3;
 return `<circle cx="45" cy="45" r="44" fill="#fff9e9"/><circle cx="45" cy="45" r="38" fill="#ffca62"/>
 <path fill="${white?'#fff3da':c}" stroke="#554047" stroke-linejoin="round" stroke-width="2" d="M15 44Q11 24 17 15Q19 12 35 25Q45 22 56 25Q70 11 74 16Q79 26 75 44Q85 69 46 73Q6 69 15 44Z"/>
 ${white?'<path fill="'+c+'" d="M15 44Q11 24 17 15Q19 12 35 25Q46 37 33 47Q21 55 15 44Z"/><path fill="'+m+'" d="M52 26Q70 11 74 16Q79 26 75 44Q52 51 52 26"/>':''}
 <path fill="#ffada4" d="M19 36L20 21L30 29ZM61 29L70 21L71 36Z"/>
 ${a.pattern===0?'<path fill="'+m+'" d="M33 26L39 36L39 25L43 25L46 38L50 25L53 25L52 35L59 26M14 46L24 50L14 51M76 46L66 50L76 51"/>':''}
 ${[5,6].includes(a.pattern)?'<g fill="'+m+'"><circle cx="36" cy="31" r="5"/><circle cx="56" cy="31" r="4"/><circle cx="72" cy="46" r="4"/></g>':''}
 <path fill="${hex(bib)}" d="M15 55Q34 61 45 ${a.pattern===2?30:42}Q55 59 75 55Q69 72 45 72Q20 70 15 55"/>
 ${[eye,other].map((v,j)=>'<g transform="translate('+(j?59:31)+' 46)"><ellipse fill="'+hex(v)+'" stroke="#302438" stroke-width="2" rx="6.5" ry="7.5"/><ellipse fill="#2a2233" rx="4.3" ry="6"/><circle cx="-2" cy="-3" r="2" fill="white"/></g>').join('')}
 <path d="M41 53Q45 50 49 53L45 57Z" fill="#d47770"/><path stroke="${[6,8].includes(a.fur)&&a.pattern===1?'#f8ded1':'#553635'}" stroke-linecap="round" stroke-width="2" fill="none" d="M45 56Q42 63 38 58M45 56Q48 63 52 58M8 52L20 54M9 59L20 57M81 52L70 54M81 59L70 57"/>
 ${a.wear===3?'<g transform="translate(25 27)" fill="#fff7d6"><circle cy="-6" r="4.6"/><circle cy="6" r="4.6"/><circle cx="6" r="4.6"/><circle cx="-6" r="4.6"/><circle r="4.5" fill="#ffb800"/></g>':''}
 ${a.wear===1?'<path d="M34 70L56 81V70L34 81Z" fill="'+hex(trim)+'"/>':''}
 ${a.wear!==4?'<path d="M31 72Q45 78 59 72" stroke="'+hex(trim)+'" stroke-width="5" stroke-linecap="round" fill="none"/>':''}
 ${a.wear!==4&&a.trim>10?'<path d="M31 72Q45 78 59 72" stroke="#ffdc84" stroke-dasharray="2 4" stroke-width="2" fill="none"/>':''}
 ${a.wear!==4&&a.trim===10?'<path d="M31 72Q45 78 59 72" stroke="#fff3cf" stroke-dasharray="3 5" stroke-width="5" fill="none"/>':''}
  ${a.wear===2?'<circle cx="45" cy="77" r="5" fill="#ffb521" stroke="#ad5b36"/>':''}`
}
