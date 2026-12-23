import assert from 'node:assert/strict';

// Import a late-game edition-four backup through the normal file picker.
// The progress and captures belong only to this disposable browser profile.
export async function sunsetStory(p,tick,options={}){
 const click=id=>p.locator(id).dispatchEvent('click');
 await p.keyboard.press('Escape');await click('#reset');
 const first=await p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')).slots[0]);
 const late={...first,day:24,hour:20.17,still:true,quality:'High',home:1,bond:4,visitDay:3,
  fish:Array.from({length:12},(_,i)=>i),feathers:[0,1,2,3,4],friends:[1,2,3,4,5],...options};
 const story={game:'Porto Miao',edition:4,cat:late};
 await p.locator('#incoming').setInputFiles({name:'Miso.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(story))});
 await p.getByText('Imported Miso into save 2.').waitFor();
 await click('#slots .slot:nth-child(2)');await tick();
 return first
}

export async function homecoming({p,tick,shot}){
 const click=id=>p.locator(id).dispatchEvent('click');
 const pause=()=>p.keyboard.press('Escape');
 const shelf=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
 const count=async id=>(await p.locator(id).textContent()).replaceAll(/\s/g,'');
 const sit=async()=>{
  await p.keyboard.press('b');
  await p.getByText('Sit',{exact:true}).first().dispatchEvent('click');
  for(let i=0;i<18;i++)await tick(185)
 };
 const first=await sunsetStory(p,tick);
 assert.equal(await count('#fishCount'),'12/12');
 assert.equal(await count('#pawCount'),'5/6');
 assert.equal(await count('#featherCount'),'5/6');
 await sit();
 await p.mouse.move(585,406);await p.mouse.down();await p.mouse.move(574,369);await p.mouse.up();
 await p.mouse.wheel(0,115);await tick(300);await tick(300);
 await shot('homecoming');
 await pause();await click('#visitCafe');await tick();
 assert.match(await p.locator('#ask').innerText(),/Nap on the windowsill/);
 await sit();await shot('seat');
 await pause();await click('#reset');await click('#slots .slot:nth-child(1)');await tick();
 const slots=(await shelf()).slots;
 assert.equal(await count('#fishCount'),'0/12');
 assert.equal(await count('#pawCount'),'0/6');
 assert.equal(await count('#featherCount'),'0/6');
 assert.deepEqual(slots[0].fish,first.fish);
 assert.equal(slots[0].bond,0);assert.equal(slots[1].bond,4);
 assert.equal(slots[1].fish.length,12);assert.deepEqual(slots[1].friends,[1,2,3,4,5]);
 console.log('Late-game HUD, adopted window seat and two same-name cats with independent progress passed.')
}
