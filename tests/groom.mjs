import assert from 'node:assert/strict';
import {sunsetStory} from './homecoming.mjs';

// Start at the same time of day as the reported close-ups, in a disposable
// slot. Exercise the shipped controls, including interruption and idle grooming.
export async function groom({p,tick,walk,shot}){
 const key=k=>p.keyboard.press(k);
 const drag=async(dx,dy=0)=>{
  await p.mouse.move(560,400);await p.mouse.down();
  await p.mouse.move(560+dx,400+dy);await p.mouse.up()
 };
 const action=async name=>{
  await key('b');await p.getByText(name,{exact:true}).first().dispatchEvent('click')
 };
 await sunsetStory(p,tick);
 await key('Escape');
 assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),String(process.argv.includes('--stop-motion')));
 await key('Escape');
 await p.mouse.wheel(0,-217);await drag(0,-24);
 for(let i=0;i<22;i++)await tick(128);
 await action('Wash');
 for(let i=1;i<=41;i++){
  if(i===1)await drag(124);
  if(i===17)await drag(134);
  if(i===32)await drag(-330);
  await tick(100);
  if([2,5,8,11,13,14,15,18,22,25,27,29,31,34,38,41].includes(i))await shot('wash-'+i)
 }
 await drag(72);await tick(120);
 await action('Wash');for(let i=0;i<12;i++)await tick(100);
 await walk('w',550);await tick(120);await shot('walk-away');
 await walk('w',3810);await walk('d',798);await tick(145);
 await drag(242);await p.mouse.wheel(0,-430);await tick(130);await shot('marco');
 for(let i=0;i<70;i++){
  await tick(116);
  if([10,31,46,66].includes(i))await shot('terrace-'+i)
 }
 await key('q');await tick(200);
 assert.match(await p.locator('#speech').textContent(),/fine set of whiskers/);
 await shot('hello-marco');
 console.log('Wash, moving away, automatic grooming and Marco’s greeting passed.')
}
