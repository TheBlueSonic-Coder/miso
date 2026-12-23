import assert from 'node:assert/strict';

const noop=()=>{};
const pet=(x,z,y=0)=>({x,y,z,yaw:0,speed:0,vy:0});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const silence={say:noop,toast:noop,sound:noop,burst:noop,pose:noop,together:noop,save:noop,share:noop,menu:noop,clearTrail:noop};

function land(G){
 const r=.324;
 let before=0,after=0,island=0;
 // Include the eastern cliff of Isola del Faro. Indoor sets begin at x > 70.
 for(let x=-52;x<=54;x+=.25)for(let z=-92;z<55;z+=.25){
  const old=z< -54?G.faroLand(x,z,r):x< -33&&G.onQuay(x,z,r)||G.beachLand(x,z,r)||
    G.zones.some(([l,h,b,d])=>x>=l+r&&x<=h-r&&z>=b+r&&z<=d-r);
  const now=G.onLand(x,z,r);
  if(old&&z< -54)island++;
  if(old){before++;assert.ok(now,'Lost a C11 path at '+x+', '+z)}
  if(now)after++
 }
 assert.equal(island/16,853.5625);
 const pct=(after/before-1)*100;
 assert.ok(pct>8&&pct<10);
 console.log('Outdoor land at 0.25 spacing',before/16,'to',after/16,'gain',pct.toFixed(2)+'%');
 assert.equal(G.blocks.filter(a=>a.house&&a.x< -34&&a.z>7).length,4);
 for(const z of [15.23,23,33.55]){
  const map=G.outdoorPaths();
  assert.ok(map.path({x:-32.6,z:15},{x:z===23?-37:-41,z}).length)
 }
 assert.ok(!G.onLand(-45,23,.324),'Preserve water around the pier')
}
function rooms(G){
 const ids=Object.keys(G.centres);
 const stages=new Set(ids.map(k=>G.openRoom(k).scene));
 assert.equal(stages.size,4);
 const n=G.blocks.length,areas=G.zones.length;
 for(const id of ids){
  const r=G.openRoom(id);
  for(let j=0;j<30;j++)assert.strictEqual(G.openRoom(id),r);
  assert.ok(r.spots.includes(r.exit));
  assert.ok(r.anchor.x<60);
  r.scene.traverse(o=>{
   if(!o.geometry)return;
   for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),id+' malformed geometry')
  })
 }
 assert.equal(n,G.blocks.length);assert.equal(areas,G.zones.length);
 for(const doors of Object.values(G.doorways))for(const a of doors){
  const p=G.locationFor(a.target);
  assert.ok(p,a.label);
  const f=pet(p.friendX,p.friendZ,p.friendY);
  assert.ok(gap(f,p)>1.97,a.label+' arrival spacing');
  for(const b of [p,f]){
   assert.ok(G.onLand(b.x,b.z,.324),a.target);
   assert.ok(Math.abs(G.floorAt(b.x,b.z,b.y+.76,.293)-b.y)<.012,a.label+' footing');
   for(const block of G.blocks){
    if(block.bottom>b.y+1.21||G.heightAt(block,b.x,b.z)<b.y+.041)continue;
    assert.ok(!G.inside(block,b.x,b.z,.324),a.target+' inside '+block.kind+' at '+block.x+', '+block.z)
   }
  }
 }
 console.log('Four lazy interiors, repeated entries, solid furniture and all ten paired arrivals passed.')
}
function book(G){
 const old=G.restore({friends:[1,6],bonds:[0,3,0,0,0,0,3],look:{name:'Pepe',trim:10},crossings:7,home:2,feathers:[2]});
 const data=JSON.parse(G.serialize(old));
 assert.ok(!('court' in data));
 assert.equal(old.look.trim,10);
 for(const raw of [false,1,[],{story:'6',cloth:3,buttons:1,rounds:-55}]){
  const slot=G.restore({...data,court:raw,look:{trim:12}});
  assert.equal(slot.look.trim,0);assert.deepEqual(slot.court,G.courtBook())
 }
 for(let story=0;story<=6;story++)for(let cloth=0;cloth<5;cloth++)for(const trim of [11,12]){
  const court=G.courtBook({story,attic:true,buttons:true,loaf:true,sewn:true,cloth,plant:true,stars:true,bunting:true,rounds:7});
  const next=G.restore({...data,court,look:{...old.look,trim}});
  const copy=G.restore(JSON.parse(G.serialize(next)));
  assert.deepEqual(copy.court,court);
  assert.deepEqual(copy.friends,old.friends);assert.equal(copy.look.trim,trim);
  assert.equal(copy.crossings,7);assert.equal(copy.home,2);assert.equal(copy.look.name,'Pepe')
 }
 console.log('Legacy saves, corrupt court records, seven story states, five quilts and both scarf unlocks passed.')
}
function play(G){
 let count=0;
 for(const [id,hides] of Object.entries(G.hideouts)){
  const room=G.centres[id]?G.openRoom(id):null;
  for(const h of hides){
   const n=h.den;
   assert.ok(G.onLand(n.x,n.z,.32),h.name);
   assert.ok(Math.abs(G.floorAt(n.x,n.z,n.y+.38,.302)-n.y)<.1,h.name);
   for(const start of [h.gate,h.den])for(let day=1;day<=hides.length;day++)for(let k=1;k<=7;k++){
    const c=pet(h.gate.x,h.gate.z),f={...pet(start.x,start.z,start.y),id:k,name:'cat'};
    const S={room,cat:c,companion:k===7?null:f,kitten:k===7?f:{absent:true},court:G.courtBook({story:6}),port:{},day,paused:false,district:{kitten:{endPlay:noop,release:noop}}};
    if(id==='figs'&&day===3&&k!==7)S.kitten={...pet(-41.737,35.74),sleeping:true};
    let target,message;
    const q=S.district.game=G.hideAndSeek(S,{...silence,toast:m=>message=m,leap:(key,p)=>target=p,pop(){
     c.hiding=false;assert.ok(gap(c.returnSpot,f)>1.71,'Cramped landing at '+h.name)
    }});
    const wait=phase=>{
     for(let t=0;q.active&&t<800&&q.phase!==phase;t++)q.step(1/40);
     assert.equal(q.phase,phase,h.name+' / '+message)
    };
    if(S.kitten.sleeping){q.start(f)}else q.toggle();
    wait('seek');q.call();
    Object.assign(c,q.clue()[0]);q.use(q.prompt()?.key);wait('hide');
    assert.ok(gap(f,c)>1.71,'Cramped handover at '+h.name);
    Object.assign(c,q.clue()[0]);q.use(q.prompt()?.key);
    assert.ok(target);Object.assign(c,target);q.landed();
    assert.equal(q.prompt()?.key,'invitePeek');q.use('invitePeek');wait('');
    assert.equal(S.court.rounds,1);assert.ok(!c.hiding&&!f.hiding&&!f.route);
    q.start(f);q.step(.1);q.stop();assert.ok(!q.active&&!f.hiding&&!f.route);
    count++
   }
  }
 }
 console.log(count,'two-way hide-and-seek rounds with seven partners, clear landings and cancellation passed.')
}
function story(G){
 for(const hz of [24,60,120]){
  const c=pet(-38.151,16.74),k={...pet(0,0),id:7},b=G.courtBook({story:1});
  const pal=pet(-37.62,19.156);
  const S={cat:c,kitten:k,companion:pal,port:{},hour:12,yaw:0,pitch:.32,zoom:5.23,court:b,district:{game:{active:false}}};
  const a=G.farina(S,{...silence,pose:key=>c.trick=key,discover:step=>b.story=step});
  let clock=0;
  const wait=n=>{for(let i=0;i<hz*n;i++){clock+=1/hz;a.step(1/hz,clock);a.company(pal,1/hz)}};
  wait(.1);assert.equal(a.offer().key,'uncover');a.use('uncover');wait(1.32);
  const across=(pal.x-(c.x+k.x)/2)*Math.cos(S.yaw)-(pal.z-(c.z+k.z)/2)*Math.sin(S.yaw);
  assert.ok(Math.abs(across)>2.4&&gap(pal,c)>2&&gap(pal,k)>2,'Friend should leave the greeting in view');
  assert.equal(pal.trick,'sit');
  a.action('blink');assert.equal(c.trick,'sit');assert.equal(b.story,2);
  wait(.63);assert.equal(a.offer().key,'trust');a.use('trust');wait(2.694);
  assert.equal(b.story,3);assert.equal(a.offer().key,'invitePlay');
  a.use('invitePlay');wait(7.307);
  assert.ok(!pal.trick&&pal.trail?.length,'A seated companion should resume walking');
  assert.equal(b.story,4);assert.ok(gap(c,k)<6.12,'Farina should wait');
  Object.assign(c,pet(-41.61,16.77));wait(2.85);
  Object.assign(c,pet(-41.83,11.96));wait(2.83);
  assert.ok(k.y>3&&!k.route,'Farina reached the awning');
  Object.assign(pal,pet(-41.55,13.726));
  Object.assign(c,G.canvasEdge);wait(.14);assert.equal(b.story,5);
  assert.ok(pal.route&&pal.route.target===G.canvasFriend);
  wait(1.246);
  assert.ok(!pal.route&&gap(c,k)>1.9&&gap(pal,k)>2&&gap(pal,c)>4);
  assert.ok(Math.abs(G.floorAt(pal.x,pal.z,pal.y+.2,.293)-pal.y)<.012);
  S.room=G.openRoom('attic');Object.assign(c,G.landings.attic);wait(.46);a.home();
  assert.ok(!pal.trick&&!pal.route);assert.equal(b.story,6);assert.ok(k.sleeping);assert.equal(a.place,'attic');
  S.room=null;Object.assign(c,pet(-38.16,16.74));wait(.3);assert.ok(a.action('bow'));wait(3.93);
  assert.ok(a.following);wait(29);assert.ok(!a.following);
  for(const [hour,place] of [[8,'bakery'],[13,'laundry'],[17,'figs'],[21,'attic']]){
   S.room=G.centres[place]?G.openRoom(place):null;S.hour=hour;
   a.reset();wait(1.9);assert.equal(a.place,place);assert.ok(!k.absent)
  }
  for(let step=0;step<7;step++){
   b.story=step;S.room=null;S.hour=11;a.reset();wait(.3);
   assert.ok(Number.isFinite(a.chart().x)&&!k.absent)
  }
 }
 console.log('Farina’s six encounters, idle wait, short walk, routine and saved checkpoints passed at 24, 60 and 120 Hz.')
}
function sound(G){
 const S={cat:pet(100,-3),hour:12,time:0,port:{},sound:true,indoors:true,customers:[],district:{stitch:0}};
 const heard=[];
 function listen(id){
  S.room=G.openRoom(id);heard.length=0;
  for(let j=0;j<160;j++){S.time+=1/30;G.townSound(S,1/30,s=>heard.push(s))}
 }
 listen('bakery');assert.deepEqual([...new Set(heard)],['ember']);
 S.cat.speed=2.2;listen('attic');assert.deepEqual([...new Set(heard)],['floorboard']);
 listen('tailor');assert.deepEqual([...new Set(heard)],['needle']);
 S.hour=23;listen('tailor');assert.equal(heard.length,0);
 S.sound=false;S.hour=12;listen('bakery');assert.equal(heard.length,0)
}
export function checkCourt(G){
 land(G);rooms(G);book(G);play(G);story(G);sound(G)
}
