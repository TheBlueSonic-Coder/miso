import assert from 'node:assert/strict';

// Check the actual indexed meshes. A bad join can show up as a flash of
// water between the bevels, or as a dark triangle on just one end of a strip.
function closed(g,name,T){
 const edges=new Map(),p=g.attributes.position,n=g.attributes.normal;
 assert.equal(g.attributes.clayTouch.count,p.count,name);
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),avg=a.clone(),tmp=a.clone();
 for(let i=0;i<g.index.count;i+=3){
  const ids=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)];
  avg.set(0,0,0);
  for(let j=0;j<3;j++){
   const u=ids[j],v=ids[(j+1)%3];
   assert.ok(u<p.count&&u!==v,name+' index');
   avg.add(tmp.fromBufferAttribute(n,u));
   const key=u*p.count+v;
   assert.ok(!edges.has(key),name+' repeated edge');
   edges.set(key,v*p.count+u)
  }
  a.fromBufferAttribute(p,ids[0]);b.fromBufferAttribute(p,ids[1]);c.fromBufferAttribute(p,ids[2]);
  assert.ok(b.sub(a).cross(c.sub(a)).dot(avg)>1e-9,name+' inverted triangle '+i/3)
 }
 for(const reverse of edges.values())assert.ok(edges.has(reverse),name+' open seam')
}

export function checkScenery(game){
 const {geos,distantShape,T,scene,blocks,spots,zones}=game;
 const instances=g=>{
  const m=scene.children.find(m=>m.geometry?.attributes.position===g.attributes.position&&m.isInstancedMesh);
  assert.ok(m,'Missing scenery instances');
  return Array.from({length:m.instanceMatrix.count},(_,i)=>{
   const matrix=new T.Matrix4();m.getMatrixAt(i,matrix);return matrix
  })
 };
 const trees=blocks.filter(b=>Math.abs(b.w*3.5-.62*b.top)<1e-6&&Math.abs(b.d*3.5-.64*b.top)<1e-6);
 assert.equal(trees.length,14);
 const fruit=instances(geos.get('lemon'));
 assert.equal(fruit.length,12*trees.length);
 const counts=new Map();
 for(const m of fruit){
  const v=new T.Vector3().setFromMatrixPosition(m);
  const nearest=trees.map(t=>({t,d:Math.hypot(t.x-v.x,t.z-v.z)*3.5/t.top})).sort((a,b)=>a.d-b.d)[0];
  assert.ok(nearest.d<3.22&&v.y>1.15,'Loose lemon');
  counts.set(nearest.t,(counts.get(nearest.t)||0)+1)
 }
 assert.equal(counts.size,trees.length);
 assert.equal(instances(geos.get('olive-crown')).length,7*trees.length);
 assert.equal(instances(geos.get('cypress')).length,blocks.filter(b=>Math.abs(b.w*4-b.top*.6)<1e-6&&b.w===b.d).length);
 for(const key of ['olive-crown','olive-tuft']){
  const g=geos.get(key),low=distantShape(g).far;
  closed(g,key,T);closed(low,key+' distant',T);
  assert.ok(low.index.count<g.index.count*.5)
 }
 assert.ok(geos.get('olive-tuft').index.count<=200*3);
 let profiles=0;
 for(const [name,g] of geos){
  if(!name.startsWith('rolled:'))continue;
  const far=distantShape(g).far;
  closed(g,name,T);closed(far,name+' distant',T);
  assert.ok(far.index.count<=48*3&&far.index.count<g.index.count/2,name+' distance budget');
  profiles++
 }
 assert.ok(profiles>=6);
 // Boards fill every half-metre of each exposed pier. No overlap board
 // crosses the kerb into town, although the walkable regions still overlap.
 const planks=instances(geos.get('rolled:4:0.203:0.496:0.094:2')).map(m=>new T.Vector3().setFromMatrixPosition(m));
 const [, ,north]=zones[0];
 let count=0;
 for(const [l,r,b,f] of zones.slice(1)){
  const a=Math.max(l,zones[0][1]),e=Math.min(r,zones[0][0]);
  const n=f<=0?2*(north-b):2*(r-l-1);
  for(let i=0;i<n;i++){
   const u=.25+i*.5;
   const x=f<=0?(l+r)/2:r>0?a+u:e-u,z=f<=0?b+u:(b+f)/2;
   assert.ok(planks.some(p=>Math.hypot(p.x-x,p.z-z)<.04),'Missing plank at '+x+', '+z);
   assert.ok(game.onLand(x,z,.22));count++
  }
 }
 assert.equal(planks.length,count);
 const nap=spots.find(p=>p.action==='nap'&&p.x< -12&&p.x> -19&&p.z< -14);
 const seat=blocks.find(b=>b.x===nap.x&&b.z===nap.z);
 const crate=blocks.find(b=>b.x===-18.16);
 assert.ok(seat.left>crate.right+.08,'Seat inside crate');
 console.log(trees.length+' lemon trees, '+fruit.length+' lemons, '+profiles+' rounded profiles, '+count+' pier boards and quay seat clearance passed.')
}
