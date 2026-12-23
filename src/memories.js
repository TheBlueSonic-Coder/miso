// Only discovery IDs and safe, bounded story choices survive a reload.
// Never put a world position, a timer, a 3D object or imported copy on screen.
export const souvenirs={
 mouse:'Blue mouse',wine:'Berry wool',mint:'Mint wool',lemon:'Honey wool',
 plume:'Gull feather',boat:'Cork boat',shell:'Spiral shell',daisy:'Fallen blossom',fish:'Cloth fish',peg:'Wooden peg',pearl:'Dawn shell'
};
export const recipients=['','Home','Sofia','Luna','Olive','Pip','Fig','Sunny','Faro','Nico','Ines','Aldo','Rosa','Ada'];
export const stamps={
 sail:'Across the bay',mouse:'Olive’s little mouse',wool:'Runaway wool',pearl:'A shell for someone',bell:'Light the way',
 cave:'A voice in the rocks',bridge:'Cliff walker',cushion:'Above the waves',
 luna:'One for you, Luna',olive:'A patch of sunshine',pip:'Silver fins',fig:'Fig’s shortcut',sunny:'Lavender race',faro:'A quiet hello'
};
const clean=(ids,table)=>Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&Object.hasOwn(table,id)))]:[];
export function memories(raw){
 const m=raw?.memories||{},found=clean(m.found,souvenirs),marks=clean(m.marks,stamps);
 const shell=recipients.includes(m.shell)?m.shell:'';
 const free=id=>found.includes(id)&&!(id==='mouse'&&marks.includes('mouse')||id==='pearl'&&shell);
 const mouth=free(m.mouth)?m.mouth:'';
 const shelf=clean(m.shelf,souvenirs).filter(id=>id!==mouth&&free(id)).slice(0,3);
 return {found,marks,shell,mouth,shelf,trust:Number.isInteger(m.trust)?Math.min(3,Math.max(0,m.trust)):0,
  thread:m.thread===true,wool:m.wool===true,examined:m.examined===true}
}
export function stamp(S,id){
 if(!stamps[id]||S.memories.marks.includes(id))return false;
 S.memories.marks.push(id);S.saveNow?.();return true
}
