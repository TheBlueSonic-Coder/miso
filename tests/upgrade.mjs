// Replace a disposable copy at the same file URL, just like rebuilding the clay experiment.
// The test never opens the player's browser profile or changes a real save.
import {chromium} from 'playwright-core';
import {copyFileSync,mkdtempSync,unlinkSync,rmdirSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const old=process.argv.slice(2).find(a=>!a.startsWith('--'))||new URL('../outputs/clay-c119/Porto Miao.html',import.meta.url);
const next=new URL('../outputs/clay/Porto Miao.html',import.meta.url);
assert.ok(existsSync(old)&&existsSync(next),'Keep the earlier clay game and rebuild C12 before the in-place upgrade test.');
const dir=mkdtempSync(join(tmpdir(),'porto-upgrade-')),file=join(dir,'Porto Miao.html');
let browser;
try{
 copyFileSync(old,file);
 browser=await chromium.launch({channel:'chrome',args:process.argv.includes('--native')?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:960,height:600},offline:true});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 const press=k=>p.keyboard.press(k);
 const hit=s=>p.locator(s).dispatchEvent('click');
 const shelf=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('porto-miao-clay-c5')));
 const shot=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
 await p.goto(pathToFileURL(file).href);
 const previous=await p.title();
 assert.match(previous,/(C5(?:\.1 · The Clay Workshop)?|C6 · The Miniature Set|C7 · The Puppet Workshop|C8 · The Handcrafted Piazza|C8\.1 · The Lemon Grove|C9 · Paws in the Sand|C10 · When the Boats Come In|C11 · A Light Across the Bay)$/);
 const motion=/C(?:7|8(?:\.1)?|9|10|11) ·/.test(previous),lens=motion||previous.includes('C6'),workshop=previous.includes('C5.1')||lens;
 await hit('#beginLabel');await shot();
 await press('Escape');
 if(lens)await hit('#focus');
 if(motion)await hit('#stopMotion');
 await hit('#reset');
 const slot=(await shelf()).slots[0];
 const cat={...slot,look:{...slot.look,name:'Fico'},day:24,hour:19,still:true,quality:'Eco',
  fish:[2,8,11],feathers:[2,3],friends:[1],home:2,bond:4};
 await p.locator('#incoming').setInputFiles({name:'Fico.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({game:'Porto Miao',edition:4,cat}))});
 await p.getByText('Imported Fico into save 2.').waitFor();
 await hit('#slots .slot:nth-child(2)');await shot();
 const oldBook=await shelf();
 assert.equal(oldBook.active,1);assert.equal(oldBook.slots[1].day,24);
 assert.deepEqual(oldBook.slots[1].fish,[2,8,11]);
 if(workshop){
  await press('l');await hit('[data-finish="Soft"]');await hit('#keepLook');
 }else await p.evaluate(()=>localStorage.setItem('porto-miao-clay-workshop-1','{broken'));
 copyFileSync(next,file);
 await p.reload();await shot();
 assert.match(await p.title(),/C12 · The Secret Courtyard/);
 if(lens)assert.equal(await p.evaluate(()=>localStorage.getItem('porto-miao-clay-focus-1')),'off');
 await press('Escape');
 assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),String(motion));
 if(!motion)await hit('#stopMotion');
 await press('Escape');
 assert.equal(await p.locator('#name b').innerText(),'Fico');
 assert.deepEqual(await shelf(),oldBook);
 await press('l');
 const depth=()=>p.locator('#dial-depth').inputValue();
 assert.equal(await depth(),workshop?'85':'145');
 await hit('[data-finish="Pressed"]');await hit('#keepLook');
 await p.reload();await shot();
 assert.deepEqual(await shelf(),oldBook);
 await press('Escape');
 assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),'true');
 await press('Escape');
 await press('l');assert.equal(await depth(),'195');
 await press('Escape');await press('Escape');await hit('#reset');
 await hit('#slots .slot:nth-child(1)');await shot();
 await press('l');assert.equal(await depth(),'195');
 await p.evaluate(()=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k==='porto-miao-clay-workshop-1')throw Error('Storage unavailable');
   write.call(this,k,v)
  }
 });
 await hit('[data-finish="Soft"]');await hit('#keepLook');
 assert.match(await p.locator('#toast').textContent(),/close the tab/);
 await press('l');assert.equal(await depth(),'85');await press('Escape');
 await p.reload();await shot();await press('l');assert.equal(await depth(),'195');
 assert.deepEqual((await shelf()).slots[1],oldBook.slots[1]);
 if(lens){
  // Change just the temporary HTML at the existing URL, exactly as in
  // the rollback instructions. Keep both slots and the C7 device option.
  // Page exit saves the current hour. Hold the clock through the normal
  // control so a changing timestamp cannot mask an actual difference.
  await press('Escape');await press('t');
  assert.equal(await p.locator('#hold').innerText(),'Hold clock');
  await hit('#hold');await press('Escape');
  const expected=await shelf();
  assert.ok(expected.slots.every(slot=>!slot||slot.still));
  copyFileSync(old,file);await p.reload();await shot();
  assert.equal(await p.title(),previous);
  assert.equal(await p.locator('#name b').innerText(),'Miso');
  assert.deepEqual(await shelf(),expected);
  await press('Escape');
  if(motion)assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),'true');
  else assert.equal(await p.locator('#stopMotion').count(),0);
  copyFileSync(next,file);await p.reload();await shot();
  assert.deepEqual(await shelf(),expected);
  await press('Escape');
  assert.equal(await p.locator('#stopMotion').getAttribute('aria-pressed'),'true');
  console.log('Rollback to',previous,'and return to C12 preserved both slots and the animation preference.')
 }
 assert.deepEqual(errors,[]);
 console.log('Same-file upgrade from',previous,'to C12, two slots, '+(workshop?'preserved settings':'malformed settings')+', Eco, shared looks and failed writes passed.')
}finally{
 await browser?.close();
 if(existsSync(file))unlinkSync(file);
 rmdirSync(dir)
}
