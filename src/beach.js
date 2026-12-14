import {T,scene,town,group,wall,painted,TAU,cos,sin} from './engine.js';
import {buildShoreline} from './shoreline.js';
import {buildLido} from './lido.js';
import {rolled} from './mould.js';
import {clayMat} from './clay.js';
import {seaLight,seaColour} from './summer.js';
import {parkGate,quayGate,shoreDistance,sandHeight} from './shore.js';

// Fine gold grit, scraped bands and bits of broken shell. Draw the stamp
// once, with wrapped coordinates and a private seed so adding dunes cannot
// change the town, collectible placement or cat routines.
function sandStamp(){
 const stamp=painted(512,(g,n)=>{
  let seed=72377;
  const next=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  g.fillStyle='#f5c681';g.fillRect(0,0,n,n);
  const jitter=(x,i)=>4*sin(x*TAU/n*2+i)+3*cos(x*TAU/n*5-i*1.1);
  for(let j=-1;j<2;j++)for(let i=0;i<18;i++){
   const y=(j+i/18)*n;
   for(let k=0;k<2;k++){
    g.strokeStyle=k?'rgba(255,243,169,.41)':'rgba(190,114,51,.23)';
    g.lineWidth=k?3.7:5.2;
    g.beginPath();
    for(let x=0;x<=n;x+=4)g.lineTo(x,y+4*k+jitter(x,i));
    g.stroke()
   }
  }
  for(let i=0;i<12500;i++){
   const x=next()*n,y=next()*n,r=.27+next()**4*1.45;
   g.fillStyle=next()<.51?'rgba(173,100,50,.31)':'rgba(255,248,193,.56)';
   g.beginPath();g.ellipse(x,y,r*1.26,r*.84,next()*3.14,0,TAU);g.fill()
  }
 });
 stamp.wrapS=stamp.wrapT=T.RepeatWrapping;return stamp
}

// Shade the last few feet of sand in the existing opaque pass. A moving
// free edge, the receding film and its little trapped bubbles need neither
// an extra render target nor transparent, overlapping planes.
const wash=`
 if(vBank.z<2.82){
  vec2 p=vBank.xy;
  float phase=1.57*time+.73*p.x+.53*p.y+.61*sin(.97*p.y-.41*p.x+time*.47);
  float d=vBank.z;
  float teeth=sin(3.1*p.x-1.83*p.y+1.58*time);
  float crest=1.07+.74*sin(phase)+.11*teeth;
  float ripple=sin(13.*p.x+8.3*p.y-.83*time)*.016+cos(8.1*p.x-15.*p.y+.6*time)*.019;
  float depth=crest-d+ripple;
  float film=(1.-smoothstep(1.52,2.46,d+.31*teeth))*(.69+.21*cos(phase));
  float light=.23+.77*uDay+.5*uGold;
  vec3 gloss=mix(vec3(.07,.16,.21),vec3(.32,.78,.76),uDay);
  gloss=mix(gloss,vec3(1.,.439,.307),uGold);
  float flicker=.5+.5*sin(11.*d+2.7*sin(1.37*p.x+.71*time)+2.*time);
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(.69,.64,.6)+gloss*(.23+.17*flicker),film);
  vec3 water=seaAt(vec3(p.x,-.86,p.y));
  float foam=1.-smoothstep(.03,.102+.031*teeth,abs(depth));
  float lace=smoothstep(.41,.91,sin(23.*p.x-6.*p.y)*cos(26.*d+teeth+time));
  foam+=.77*lace*(1.-smoothstep(.09,.324,abs(depth-.13)));
  float c=smoothstep(-.055,.2,depth)*(.25+.74*(1.-smoothstep(.08,1.8,d)));
  outgoingLight=mix(outgoingLight,water+gloss*(.043+.062*flicker),c);
  outgoingLight=mix(water,outgoingLight,smoothstep(.05,.72,d));
  outgoingLight+=light*vec3(.95,1.,.923)*min(1.,foam)*(.46+.54*smoothstep(.01,.45,d));
 }
 #include <opaque_fragment>`;
function tidalFlat(){
 const vertices=[],uv=[],idx=[],bank=[];
 function apron(x,z,w,h){
  const n=w*4,m=h*4;
  let start=bank.length;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const x0=x+i*.25,z0=z+j*.25,d=shoreDistance(x0,z0);
   const y=sandHeight(d);
   vertices.push(x0,y,z0);bank.push(d);
   uv.push(.203*x0+.078*z0+.058*sin(z0*2.7),.218*z0-.079*x0+.046*cos(x0*1.9));
   if(i&&j){
    const b=start+j*(n+1)+i,a=b-n-2;
    if(Math.max(d,bank[a],bank[b-1],bank[a+1])> -1.12)idx.push(a,b-1,a+1,b-1,b,a+1)
   }
  }
 }
 apron(6,40,28,15);apron(34,20,11,35);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('bank',new T.Float32BufferAttribute(bank,1));
 g.setIndex(idx);g.computeVertexNormals();
 const mat=clayMat({map:sandStamp()},'paving'),press=mat.onBeforeCompile;
 mat.customProgramCacheKey=()=>'porto-cove-9';
 mat.onBeforeCompile=s=>{
  press(s);
  Object.assign(s.uniforms,seaLight);
  s.vertexShader='attribute float bank; varying vec3 vBank;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBank=vec3(position.xz,bank);');
  s.fragmentShader=seaColour+'varying vec3 vBank;\n'+s.fragmentShader.replace('#include <opaque_fragment>',wash)
 };
 const sand=new T.Mesh(g,mat);sand.name='Cala dei Limoni';sand.receiveShadow=true;
 scene.add(sand)
}

function descent(gate,turn){
 const p=group(town,gate.x,0,gate.z,turn,'plaster');
 for(let i=0;i<3;i++){
  const step=group(p,0,-.09*(i+1),.246+i*.50);
  for(let j=-1;j<=1;j++){
   const w=gate.width/3;
   const m=rolled(step,[0xffdfa5,0xffe3b5,0xf6ce99][(i+j+1)%3],w*j,-.232,0,1.1,.47,.539,.054,1);
   m.scale.x=(w+.007)/1.1
  }
 }
}
function parapet(east,a,b){
 const middle=(a+b)*.5,span=b-a,x=east?33.86:middle,z=east?middle:39.86;
 const p=group(town,x,0,z,east?Math.PI/2:0,'plaster');
 wall(x,z,east?.38:span,east?span:.38,.49,-1.1,'parapet');
 const n=Math.ceil(span/1.41);
 for(let i=0;i<n;i++){
  const u=(i+.5)*span/n-span*.5;
  const stone=rolled(p,[0xf4c28a,0xf8cc9c,0xffddad,0xf8cb96][i%4],u,-.32,0,1.36,1.42,.412,.06);
  stone.scale.x=(span/n+.008)/1.36;
  const cap=rolled(p,0xffe5b5,u,.408,.013,1.36,.175,.504,.074);
  cap.scale.x=(span/n-.005)/1.36
 }
}
export function buildBeach(){
 tidalFlat();
 descent(parkGate,0);descent(quayGate,Math.PI/2);
 parapet(false,7.67,10.72);parapet(false,14.08,34.02);
 parapet(true,22.47,24.92);parapet(true,27.88,39.67);
 buildLido();buildShoreline()
}
