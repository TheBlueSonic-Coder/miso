// Short native WebGL frame samples. Capture nothing during the timer.
// Run on an idle machine, by itself. This measures browser frame intervals.
import {chromium} from 'playwright-core';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';

const seconds=Number(process.argv.find(x=>x.startsWith('--seconds='))?.split('=')[1]||6);
assert.ok(seconds>=2&&seconds<=60);
const mobile=process.argv.includes('--touch');
const viewport=mobile?{width:430,height:745}:{width:1280,height:764};
const b=await chromium.launch({channel:'chrome'});
const report={chrome:b.version(),viewport,seconds,sound:false,mode:'Auto',motion:'Smooth',runs:[]};
try{
 for(const [version,path]of [['C11.9','clay-c119'],['C12','clay']]){
  const file=new URL('../outputs/'+path+'/Porto Miao.html',import.meta.url);
  const hash=createHash('sha256').update(readFileSync(file)).digest('hex');
  const p=await b.newPage({offline:true,viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
  const press=k=>p.keyboard.press(k);
  const click=s=>p.locator(s).dispatchEvent('click');
  const walk=async(key,ms)=>{
   await p.keyboard.down(key);await p.waitForTimeout(ms);await p.keyboard.up(key);
   await p.waitForTimeout(168)
  };
  const jump=async id=>{await press('Escape');await click('#'+id);await p.waitForTimeout(250)};
  await p.goto(file.href);
  await click('#beginLabel');await press('Escape');
  const sound=p.locator('#sound');
  if((await sound.innerText()).includes('on'))await click('#sound');
  assert.equal(await sound.innerText(),'Sound off');
  await press('Escape');await press('t');await click('#hold');await click('[data-hour="8"]');
  const info=await p.evaluate(()=>{
   const gl=document.querySelector('#world').getContext('webgl2');
   const dbg=gl.getExtension('WEBGL_debug_renderer_info');
   return dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
  });
  console.log(version,info);report.renderer=info;
  const sample=async name=>{
   const place=await p.locator('#place span').innerText();
   assert.equal(place,mobile&&name==='Cortile dei Gatti'?'Il Cortile':name);
   const data=await p.evaluate(seconds=>new Promise(resolve=>{
    const c=document.querySelector('#world'),samples=[],sizes={};
    let start,last;
    const frame=t=>{
     if(start===undefined){start=t;last=t}
     // Allows the Auto controller to settle after a door or resize.
     if(last-start>=1700){
      samples.push(t-last);
      const size=c.width+' × '+c.height;
      sizes[size]=(sizes[size]||0)+1
     }
     last=t;
     if(t-start<1700+1000*seconds)return requestAnimationFrame(frame);
     const sorted=[...samples].sort((a,b)=>a-b);
     const pct=n=>Number(sorted[Math.ceil(n*samples.length)-1].toFixed(1));
     const fps=1000*samples.length/samples.reduce((a,b)=>a+b);
     resolve({frames:samples.length,fps:+fps.toFixed(2),p95:pct(.95),max:pct(1),slow:samples.filter(d=>d>100.1).length,
      sizes,error:c.getContext('webgl2').getError()})
    };
    requestAnimationFrame(frame)
   }),seconds);
   assert.equal(data.error,0);assert.ok(data.frames>0);
   report.runs.push({version,hash,place,...data});
   console.log(name,JSON.stringify(data))
  };
  await sample('Piazza del Sole');
  if(version==='C12'){
   await walk('w',1811);await walk('a',917);await press('e');await p.waitForTimeout(416);
   await sample('Aldo’s Workshop');
   await jump('court');await sample('Cortile dei Gatti');
   await walk('w',744);await press('e');await p.waitForTimeout(457);await sample('Il Forno');
   await walk('d',925);await walk('w',1256);await press('e');await p.waitForTimeout(436);await sample('La Soffitta')
  }
  assert.deepEqual(errors,[]);await p.close()
 }
 const dir=process.env.PORTO_SHOTS||new URL('../work/qa-clay-c12/'+report.runs.at(-1).hash.slice(0,10)+'/',import.meta.url);
 mkdirSync(dir,{recursive:true});
 const json=mobile?'phone-profile.json':'performance.json';
 writeFileSync(typeof dir==='string'?dir+'/'+json:new URL(json,dir),JSON.stringify(report,null,2)+'\n')
}finally{await b.close()}
