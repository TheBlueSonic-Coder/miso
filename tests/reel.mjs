// Record a matched pair of performances from the actual WebGL canvas.
// Only the local review embeds these frames. The game stays procedural.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sunsetStory} from './homecoming.mjs';
export async function take({p,tick,shot,shots}){
 assert.ok(shots,'Set PORTO_SHOTS to the review directory');
 const stopped=process.argv.includes('--stop-motion');
 const name=stopped?'stopped':'smooth';
 const press=k=>p.keyboard.press(k);
 const action=async title=>{
  await press('b');await p.getByText(title,{exact:true}).first().dispatchEvent('click')
 };
 // Keep the bright fish pickup out of the tail silhouette in both takes.
 await sunsetStory(p,tick,{day:34,hour:20.05,feathers:[0,1,2,3,4,5]});
 await press('Escape');
 assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),String(stopped));
 assert.equal(await p.locator('#quality').innerText(),'Graphics · High');
 await press('Escape');await action('Sit');
 await tick(125);await press('v');
 for(let i=0;i<17;i++)await tick(125);
 const frames=[];
 for(let i=0;i<144;i+=6){
  frames.push(...await p.evaluate(()=>{
   const frame=document.createElement('canvas'),src=document.querySelector('#world');
   const ctx=frame.getContext('2d');
   frame.width=480;frame.height=372;
   const out=[];
   for(let j=0;j<6;j++){
    window.step(1000/24);
    ctx.drawImage(src,536,318,480,372,0,0,480,372);
    out.push(frame.toDataURL('image/webp',.89))
   }
   return out
  }));
  if(i===36||i===78||i===96||i===108||i===132)await shot(name+'-'+i)
 }
 assert.equal(frames.length,144);
 assert.ok(frames.every(f=>f.startsWith('data:image/webp;base64,')&&f.length>4500));
 assert.ok(new Set(frames).size>65);
 writeFileSync(shots+'/'+name+'.json',JSON.stringify(frames));
 console.log(name,frames.length,'frames at 24 samples a second.')
}
