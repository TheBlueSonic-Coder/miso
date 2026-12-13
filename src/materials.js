// Bake seamless relief when loading the town. Each sheet contains slopes,
// pigment and recesses in one texel, never an extra pass over the frame.
export const sheetSize=512;
const size=sheetSize;
const moulds={
 thumb:   {seed:80371,prints:48,oil:1,strokes:57},
 soft:    {seed:22387,prints:21,oil:.77,strokes:65},
 trowel:  {seed:54821,prints:19,oil:.61,strokes:149},
 stone:   {seed:18061,prints:15,oil:.63,strokes:104},
 scored:  {seed:34019,prints:13,oil:.61,strokes:42}
};
export const sheets=Object.keys(moulds);
export const layerFor={
 coat:'soft',skin:'soft',ear:'soft',petal:'soft',leaf:'soft',
 plaster:'trowel',cloud:'trowel',paving:'stone',wood:'scored'
};
const sat=x=>Math.max(0,Math.min(1,x));
export function clayField(style='thumb'){
 const profile=moulds[style];
 let seed=profile.seed;
 const scored=style==='scored',stone=style==='stone',trowel=style==='trowel';
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const heights=new Float32Array(size*size),marble=new Float32Array(size*size);
 const pixels=new Uint8Array(size*size*4);
 function noise(n){
  const grid=Float32Array.from({length:n*n},()=>rand()-.5);
  return (u,v)=>{
   const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
   const f=a*a*(3-2*a),g=b*b*(3-2*b),r=i%n,s=(i+1)%n,t=j%n*n,k=(j+1)%n*n;
   return (grid[r+t]*(1-f)+grid[s+t]*f)*(1-g)+(grid[r+k]*(1-f)+grid[s+k]*f)*g
  }
 }
 const rocky=stone||trowel;
 const smear=noise(5),knead=noise(13),grain=noise(55),tooth=noise(159),wash=noise(3);
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const u=x/size,v=y/size;
  const coarse=smear(u,v),soft=knead(u,v),fine=grain(u,v),grit=tooth(u,v),bits=rand()-.5;
  heights[i]=.71*coarse+.386*soft+.071*fine+.011*grit+.0035*bits;
  marble[i]=.5+.33*wash(u,v)+.22*coarse+.122*soft+.089*fine+.072*grit+.088*bits;
  if(rocky){
   // A worn flagstone holds small pits. Limewash catches the trowel in
   // broader, more irregular trails. Keep the material seamless at edges.
   const toothMark=Math.max(0,grit-.29)*Math.max(0,.53-fine);
   heights[i]+=(stone?.016:.025)*grit-.181*toothMark+.041*fine;
   marble[i]-=.24*toothMark
  }
  if(scored){
   // Tines of a modelling tool drawn along the grain in broken runs.
   const arc=v*6.2831853+coarse*.087+soft*.021;
   const cut=Math.max(0,Math.cos(31*arc+.46*Math.sin(arc*8))-.62);
   const mark=cut*cut*(.49+soft);
   heights[i]-=.39*mark;marble[i]-=.49*mark
  }
 }
 // Off-centre nested ovals. Partial overlaps make the impressions look
 // pressed at different angles instead of forming regular concentric dots.
 for(let stamp=0;stamp<profile.prints;stamp++){
  const cx=rand()*size,cy=rand()*size,angle=rand()*6.283,rx=29+rand()**1.5*78,ry=rx*(.47+rand()*.4);
  const sn=Math.sin(angle),cs=Math.cos(angle),spacing=.87+rand()*.54;
  const intensity=(.016+.022*rand())*profile.oil,reach=Math.ceil(rx);
  for(let j=-reach;j<=reach;j++)for(let i=-reach;i<=reach;i++){
   const index=((Math.floor(cy)+j+size)%size)*size+(Math.floor(cx)+i+size)%size;
   const x=(cs*i-sn*j)/rx,y=(sn*i+cs*j)/ry;
   const fade=1-x*x-y*y;if(fade<=0)continue;
   const curve=x+.41+.13*y*y+.065*Math.sin(y*5+.75);
   const radius=Math.sqrt(curve*curve+(y+.13*x*x)**2*.58+.009);
   const phase=radius*rx*spacing*.71+heights[index]*5+2.2*Math.sin(x*3.3+y*2);
   const press=Math.pow(fade*fade*(3-2*fade),.68);
   const oil=.74+.26*Math.sin(7*y+9*x+stamp);
   const line=Math.sin(phase+.34*Math.cos(16*y-5*x));
   // A shallow bowl with a lip of displaced clay. The breaks in the
   // parallel ridges keep adjacent impressions from looking machined.
   const lip=Math.max(0,1-((fade-.19)*5)**2);
   heights[index]+=.039*lip*lip+press*(2.26*intensity*line*oil-.167);
   marble[index]+=.018*lip+press*(.034*line-.042)
  }
 }
 // A modeller's thumb sometimes smooths over a stamp and drags a short
 // ridge along its edge. Tile the strokes in the same field as the grain.
 for(let stroke=0;stroke<profile.strokes;stroke++){
  const cx=Math.floor(rand()*size),cy=Math.floor(rand()*size),angle=scored?(rand()-.5)*.116:rand()*6.283;
  const sn=Math.sin(angle),cs=Math.cos(angle),r=12+rand()*53,w=r*((rocky||scored?.071:.13)+rand()*(scored?.086:.31));
  const bend=rand()-.5,base=heights[cy*size+cx];
  for(let j=-70;j<=70;j++)for(let i=-70;i<=70;i++){
   const x=(cs*i-sn*j)/r,y=(sn*i+cs*j)/w+bend*(1-x*x);
   const f=1-x*x-y*y;if(f<=0)continue;
   const k=((cy+j+size)%size)*size+(cx+i+size)%size;
   const pressure=f*f*(3-2*f);
   const drag=Math.sin((y+.06*x*x)*13.5+.34*Math.sin(6*x));
   const strokeDepth=trowel?.2:stone?.112:.086;
   heights[k]+=pressure*(.136*y-strokeDepth+.011*drag+.42*(base-heights[k]));
   marble[k]+=pressure*(.046*y+(trowel?.041:.024)+.014*drag)
  }
 }
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
  const dx=heights[y*size+(x+1)%size]-heights[y*size+(x+size-1)%size];
  const dy=heights[(i+size)%heights.length]-heights[(i+heights.length-size)%heights.length];
  pixels[4*i]=255*sat(.5+dx*6);pixels[4*i+1]=255*sat(.5+dy*6);
  // Separate light-catching relief from tint. Alpha stores local depressions.
  const bowl=heights[y*size+(x+2)%size]+heights[y*size+(x+size-2)%size]
   +heights[(i+2*size)%heights.length]+heights[(i+heights.length-2*size)%heights.length]-4*heights[i];
  pixels[4*i+2]=255*sat(marble[i]);pixels[4*i+3]=255*sat(.5+bowl*2.25)
 }
 return pixels
}
