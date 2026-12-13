// Record a matched pair of performances from the actual WebGL canvas.
// Only the local review embeds these frames. C7 itself stays procedural.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
export async function take({p,tick,shot,shots}){
 assert.ok(shots,'Set PORTO_SHOTS to the review directory');
 const stopped=process.argv.includes('--stop-motion');
 const name=stopped?'stopped':'smooth';
 const press=k=>p.keyboard.press(k);
 const action=async title=>{
  await press('b');await p.getByText(title,{exact:true}).first().dispatchEvent('click')
 };
 await press('Escape');
 assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),String(stopped));
 await p.locator('#quality').dispatchEvent('click');
 await press('Escape');await press('t');
 await p.locator('#hold').dispatchEvent('click');
 await p.locator('[data-hour="20"]').dispatchEvent('click');
 await tick(120);await action('Sit');
 for(let i=0;i<12;i++)await tick(125);
 const frames=[];
 for(let i=0;i<144;i+=6){
  if(i===90)await action('Wave');
  frames.push(...await p.evaluate(()=>{
   const frame=document.createElement('canvas'),src=document.querySelector('#world');
   const ctx=frame.getContext('2d');
   frame.width=480;frame.height=372;
   const out=[];
   for(let j=0;j<6;j++){
    window.step(1000/24);
    ctx.drawImage(src,400,308,480,372,0,0,480,372);
    out.push(frame.toDataURL('image/webp',.89))
   }
   return out
  }));
  if(i===36||i===66||i===108)await shot(name+'-'+i)
 }
 assert.equal(frames.length,144);
 assert.ok(frames.every(f=>f.startsWith('data:image/webp;base64,')&&f.length>4500));
 assert.ok(new Set(frames).size>65);
 writeFileSync(shots+'/'+name+'.json',JSON.stringify(frames));
 console.log(name,frames.length,'frames at 24 samples a second.')
}
