import assert from 'node:assert/strict';

export function checkClay(game){
 const {readLook,look,finishes,controls,storageKey,workshopKey,recipes,clayMat,clayDetail,tuneClay,T}=game;
 const block=game.pressBlock(2.24,1,.22,.1,1),edges=new Map();
 assert.deepEqual(block.attributes.position.array,game.pressBlock(2.24,1,.22,.1,1).attributes.position.array);
 assert.notDeepEqual(block.attributes.position.array,game.pressBlock(2.24,1,.22,.1,2).attributes.position.array);
 for(let i=0;i<block.index.count;i+=3)for(let j=0;j<3;j++){
  const a=block.index.getX(i+j),b=block.index.getX(i+(j+1)%3);
  const id=Math.min(a,b)+':'+Math.max(a,b);
  edges.set(id,(edges.get(id)||0)+1)
 }
 assert.ok([...edges.values()].every(n=>n===2),'A pinched edge opened up');
 const label=game.lettering(new T.Group(),'LIMONI',0x056752,0,0,0,1,.2);
 const bounds=new T.Box3().setFromObject(label).getSize(game.v());
 assert.ok(Math.abs(bounds.x-1)<.001&&Math.abs(bounds.y-.2)<.001&&bounds.z>.04);
 for(const g of [label.geometry,block,game.thrown([[0,0],[.2,.1],[.23,.5],[.26,.54],[.25,.57],[.23,.57]])]){
  for(const attribute of ['normal','position'])assert.ok(g.attributes[attribute].array.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
 }
 console.log('Closed sculpted blocks, revolved profiles and raised lettering passed.');
 let previous=game.keyDirection(24-1/60);
 for(let m=0;m<1440;m++){
  const direction=game.keyDirection(m/60);
  assert.ok(Math.abs(1-direction.length())<1e-6&&direction.y>.45,'Shadow projection unbounded');
  assert.ok(direction.angleTo(previous)<.056,'Discontinuity in key light at minute '+m);
  previous=direction
 }
 const morning=game.keyDirection(7),sunset=game.keyDirection(20);
 assert.ok(morning.x>0&&sunset.x<0&&sunset.y<game.keyDirection(12).y);
 console.log('Continuous low evening light and bounded ground shadows passed.');
 assert.equal(storageKey,'porto-miao-clay-c5');
 assert.notEqual(workshopKey,storageKey);
 assert.deepEqual(readLook(null),finishes.Handmade);
 assert.deepEqual(readLook({depth:300,wax:-10,warm:NaN,shadow:16,sun:'50',rough:Infinity,hack:2}),
  {...finishes.Handmade,depth:250,wax:0,shadow:15});
 for(const finish of Object.values(finishes)){
  assert.deepEqual(readLook(finish),finish);
  assert.deepEqual(Object.keys(finish),controls.map(row=>row[0]))
 }
 // Compile hooks must still land in the correct Three shader chunks after
 // dependency upgrades. Browser checks exercise these on a real WebGL context.
 const shader=kind=>{
  const material=clayMat({},kind),s={...T.ShaderLib.lambert,uniforms:{}};
  material.onBeforeCompile(s);
  assert.match(s.fragmentShader,/vec2 stepUV=/);
  assert.doesNotMatch(s.fragmentShader,/#include <shadowmap_pars_fragment>/);
  assert.match(s.fragmentShader,/reliefDepth/);
  assert.match(s.fragmentShader,/transmit=/);
  assert.match(s.fragmentShader,/bounce=down/);
  assert.match(s.fragmentShader,/rim=edge/);
  return s
 };
 const props=shader('batch');
 assert.match(props.vertexShader,/attribute vec4 clayRecipe/);
 for(const [name,recipe] of Object.entries(recipes)){
  assert.equal(recipe.length,4);assert.ok(recipe.every(x=>Number.isFinite(x)&&x>0));
  const s=shader(name);
  assert.deepEqual(s.uniforms.clayRecipe.value.toArray(),recipe);
  assert.equal(s.uniforms.claySettings,props.uniforms.claySettings);
  assert.equal(s.uniforms.pressMap.value,props.uniforms.pressMap.value)
 }
 assert.ok(recipes.coat[1]<recipes.prop[1]&&recipes.petal[3]>recipes.plaster[3]);
 const grain=props.uniforms.pressMap.value.image.data;
 for(let channel=0;channel<4;channel++){
  const tones=new Set();
  for(let i=channel;i<grain.length;i+=4)tones.add(grain[i]);
  assert.ok(tones.size>75,'Missing clay channel '+channel)
 }
 Object.assign(look,finishes.Pressed);tuneClay();
 assert.deepEqual(props.uniforms.claySettings.value.toArray(),[1.95,.7,.8,.45]);
 Object.assign(look,finishes.Handmade);tuneClay();
 clayDetail('Eco');assert.equal(props.uniforms.pressLevel.value,0);
 clayDetail('High');assert.equal(props.uniforms.pressLevel.value,1);
 console.log('Workshop bounds, defaults, shader hooks, shared textures and material profiles passed.');

 const {scene,camera,renderer,visibility,prepareMotion,drawMotion,moving,worldTick,tickRoofs,perches}=game;
 const limit=renderer.capabilities.maxTextureSize;
 renderer.capabilities.maxTextureSize=4096;
 for(const [q,pixels,expected] of [['Auto',950000,2048],['Auto',1800000,3072],['High',400000,4096],['Eco',1400000,2048]]){
  game.shadowResolution(q,pixels);
  assert.deepEqual(game.sun.shadow.mapSize.toArray(),[expected,expected])
 }
 renderer.capabilities.maxTextureSize=limit;
 game.shadowResolution('High',1600000);
 assert.ok(game.sun.shadow.mapSize.x<=limit);
 camera.aspect=1.6;camera.position.set(0,2.6,14);camera.lookAt(0,1,9);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 // Verify recipes stick to their original transform and colour when several
 // instances share a geometry and a camera turn rearranges the visible set.
 const fixed=scene.children.filter(m=>m.geometry?.attributes.clayRecipe);
 const item=(m,i)=>[
  ...m.instanceMatrix.array.subarray(16*i,16*i+16),
  ...m.instanceColor.array.subarray(3*i,3*i+3),
  ...m.geometry.attributes.clayRecipe.array.subarray(4*i,4*i+4)
 ].join(',');
 const matrixSet=m=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array.subarray(i*16,i*16+16).join(',')).sort();
 const casters=fixed.filter(m=>m.castShadow);
 const allCasters=casters.map(matrixSet);
 const original=fixed.map(m=>new Set(Array.from({length:m.count},(_,i)=>item(m,i))));
 const total=()=>fixed.reduce((sum,m)=>sum+m.count,0),before=total();
 assert.ok(before>1000);
 const target={x:0,y:0,z:9};
 visibility(target);renderer.shadowMap.needsUpdate=false;
 for(const x of [0,11,-10]){
  camera.lookAt(x,1,9);camera.updateMatrixWorld();visibility(target);
  assert.ok(total()>0&&total()<before);
  fixed.forEach((m,k)=>{
   for(let i=0;i<m.count;i++)assert.ok(original[k].has(item(m,i)),'Finish moved between objects')
  })
 }
 const visible=total();
 renderer.shadowMap.needsUpdate=true;visibility(target);assert.equal(total(),visible);
 casters.forEach((m,i)=>{
  const n=m.count;
  assert.ok(m.visible);m.onBeforeShadow();
  assert.deepEqual(matrixSet(m),allCasters[i]);
  m.onAfterShadow();assert.equal(m.count,n)
 });
 renderer.shadowMap.needsUpdate=false;visibility(target);assert.equal(total(),visible);
 prepareMotion();
 worldTick(1);tickRoofs(1,new Set());drawMotion();
 const batches=new Set();
 moving.traverse(m=>{if(m.isMesh)batches.add(m.userData.batch)});
 assert.ok(batches.size>0&&batches.size<45);
 const surfaces=new Set();
 for(const group of [moving,scene])group.traverse(m=>{
  const g=m.geometry;
  if(!g||surfaces.has(g))return;
  surfaces.add(g);
  assert.ok(g.attributes.position.array.every(Number.isFinite),'Invalid mesh '+g.name);
  if(g.attributes.normal)assert.ok(g.attributes.normal.array.every(Number.isFinite),'Invalid normals '+g.name)
 });
 assert.ok([...batches].some(m=>m.material.userData.pressed==='fabric'&&m.count>0),'Sails missing');
 console.log('Finite geometry across',surfaces.size,'buffers and',batches.size,'moving batches passed.');
 const submitted=()=>[...batches].reduce((sum,m)=>sum+m.count,0);
 assert.ok(submitted()>0);
 // Aim at a feather, then collect it. Its entire animated hierarchy must vanish.
 const perch=perches[0];
 camera.position.copy(perch.plume.position);camera.position.z+=3;
 camera.lookAt(perch.plume.position);camera.updateMatrixWorld();
 drawMotion();const withFeather=submitted();
 tickRoofs(1,new Set([perch.id]));drawMotion();
 assert.ok(submitted()<withFeather);
 const cat=new game.Cat(0,0,9);
 game.prepareCats();game.drawCats();
 const pads=scene.getObjectByName('Paw contacts');
 assert.equal(pads.count,4);
 cat.y=1;cat.vy=2;cat.animate(.025,1);game.drawCats();
 assert.equal(pads.count,0);
 const room=new T.Scene();game.setCatStage(room,null);
 cat.y=0;cat.vy=0;cat.animate(.025,1.1);game.drawCats(room);
 assert.equal(pads.parent,room);assert.equal(pads.count,4);
 console.log('Static material alignment, animated scenery, feather visibility and paw contacts passed.')
}
