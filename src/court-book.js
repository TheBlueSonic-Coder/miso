// Edition four, optional per-cat discoveries. Never store an active game,
// a live prop, room coordinates or an NPC pose in a save slot.
export const chapters=[
 ['Little footprints','Follow the flour in Il Forno, west of Sunset Terrace.'],
 ['Something in the laundry','Look in the basket by the courtyard washbasin.'],
 ['A quiet hello','Sit beside the kitten. Give her a slow blink.'],
 ['Come and play','Try a play bow with Farina by the laundry.'],
 ['Follow me','Find her by the teal step and jump onto the striped awning.'],
 ['Room for two','Curl up on the quilt in La Soffitta with Farina.']
];
const integer=(v,max)=>Number.isInteger(v)&&v>=0?Math.min(max,v):0;
export function courtBook(raw){
 const v=raw&&typeof raw==='object'?raw:{};
 const story=integer(v.story,chapters.length);
 return {story,loaf:v.loaf===true,attic:v.attic===true||story===6,
  sewn:v.sewn===true,cloth:v.sewn===true?integer(v.cloth,4):0,
  bunting:v.bunting===true,plant:v.plant===true,stars:v.stars===true,
  rounds:integer(v.rounds,999),buttons:v.buttons===true}
}
export const courtEntry=book=>book&&Object.values(book).some(Boolean)?book:undefined;
export const ovenOpen=h=>h>=5&&h<19.35;
export const shopOpen=h=>h>=8&&h<18.5;
