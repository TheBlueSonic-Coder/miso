import {shoreX,faroPier,bridgeX,origin,sailTime} from './faro.js';

// Draw directly from the walkable shoreline, using the same north-up
// coordinates as the mainland map. No map texture in the render loop.
export function chart(c,S){
 const g=c.getContext('2d'),u=x=>300+13*(x-origin.x),k=z=>217+12*(z-origin.z);
 g.scale(2,2);g.lineCap=g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
 const rect=(x,y,w,h,r,col)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()};
 const dot=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
 const text=(s,x,y,ink='#674730',size=19)=>{
  g.font='600 '+size+'px Fredoka, sans-serif';g.strokeStyle='#fff4cf';g.lineWidth=5;
  g.strokeText(s,x,y);g.fillStyle=ink;g.fillText(s,x,y)
 };
 const path=(points,color,width)=>{
  g.beginPath();for(const [x,z] of points)g.lineTo(u(x),k(z));
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 };
 const sea=g.createLinearGradient(0,0,0,464);sea.addColorStop(0,'#55bfd4');sea.addColorStop(1,'#79d9d4');
 rect(0,0,600,464,27,sea);
 for(let i=1;i<72;i++)rect(16+556*(.5+.5*Math.sin(73*i)),14+(137*i)%432,7+(i%7),2.6,2,'#aef0e2');
 g.beginPath();
 for(const side of [-1,1])for(let j=0;j<=208;j++){
  const v=(15.05-30.1*j/208)*side;
  g.lineTo(300+shoreX(v,side)*13,217+v*12)
 }
 g.closePath();
 for(const [col,w] of [['#adf0dd',23],['#fff2b3',12],['#da9362',5]]){
  g.strokeStyle=col;g.lineWidth=w;g.stroke()
 }
 g.fillStyle='#ffcd90';g.fill();
 g.save();g.clip();
 for(const [y,r,col] of [[170,192,'#c8d879'],[90,156,'#a6c666'],[69,107,'#ebbd7c']]){
  g.beginPath();g.ellipse(286,y,234,r,.041,0,2*Math.PI);g.fillStyle=col;g.fill()
 }
 for(let i=0;i<47;i++){
  const x=117+116*(.5+.5*Math.sin(i*5.373)),y=131+92*(.5+.5*Math.cos(i*3.52));
  rect(x,y,7,14,4,i%2?'#9566ae':'#b579b8')
 }
 for(let i=0;i<23;i++){
  const x=71+444*(.5+.5*Math.sin(i*44.54)),y=195+140*(.5+.5*Math.cos(i*16.252));
  if(x>204&&x<338)continue;
  dot(x,y,11,'#648245');dot(x-2,y-3,9,'#8eab4e');dot(x+3,y-6,2.86,'#ffd03c')
 }
 for(const road of [[[28.4,-60],[31.8,-66],[33.7,-73],[33.6,-80]],[[22,-67.1],[27,-65],[31.8,-66]],[[33,-69.45],[43.5,-69.45]],[[33.7,-73],[26,-75],[24,-80],[30,-82]],[[37,-83.4],[44.9,-85.33],[45.3,-82]],[[45.3,-80],[45.3,-73],[43.5,-69.45]]]){
  path(road,'#f5bb73',22);path(road,'#ffe4ab',15)
 }
 g.restore();
 path([[bridgeX,-84.45],[bridgeX,-78.2]],'#aa7350',24);
 path([[bridgeX,-84.45],[bridgeX,-78.2]],'#f9dea5',19);
 g.setLineDash([1,6]);path([[bridgeX,-84.45],[bridgeX,-78.2]],'#d9ae7e',17);g.setLineDash([]);
 const jet=u(faroPier.x);rect(jet-16,370,32,73,4,'#af6736');
 for(let i=0;i<8;i++)rect(jet-18,371+9*i,36,7,2,'#e89955');
 // The tower, its two bands and the illuminated copper lantern.
 rect(309,95,34,40,8,'#fffaea');rect(309,111,34,10,1,'#d74438');
 rect(304,92,44,9,4,'#a13736');rect(315,74,22,19,3,'#344f55');
 rect(319,77,14,13,3,'#ffd54d');rect(311,68,30,8,4,'#db453e');
 rect(363,235,68,36,4,'#fff8da');rect(357,227,80,20,5,'#df6341');rect(388,251,14,21,3,'#207c75');
 for(const s of [-1,1])rect(391+s*21,252,12,13,2,'#238386');
 dot(166,278,30,'#ac8268');dot(166,285,23,'#6d5957');rect(128,293,77,12,6,'#76cfc4');
 text('Il Faro',326,48);text('Cliff Walk',489,91);text('Lavender Steps',156,130);
 text('Echo Cave',148,324);text('Keeper’s Cottage',426,303);text('Faro Jetty',322,417);
 if(S.sailing){
  // The channel is wider than the map. Chart the passage in the margin
  // so the launch remains visible all the way between the two piers.
  const t=S.sailing.time/sailTime,f=S.sailing.back?1-t:t;
  g.save();g.strokeStyle='#126277';g.lineWidth=3;g.setLineDash([2,8]);
  g.beginPath();g.moveTo(34,422);g.quadraticCurveTo(113,463,jet-19,427);g.stroke();g.restore();
  dot(34,422,7,'#fff8d9');dot(34,422,4,'#155869');
  text('East Pier',72,399,'#15586a',18);
  g.save();g.translate(34+(jet-53)*f,422+f*5+78*f*(1-f));g.scale(S.sailing.back?-1:1,1);
  g.strokeStyle='#fff4d3';g.lineWidth=4;g.beginPath();g.moveTo(-20,-4);g.lineTo(20,-4);
  g.lineTo(10,7);g.lineTo(-14,7);g.closePath();g.stroke();g.fillStyle='#15626c';g.fill();
  rect(-12,-15,19,12,4,'#fff5d9');rect(-15,-18,24,5,2,'#d45036');rect(-7,-12,10,6,2,'#26677b');g.restore()
 }else text('↓  Porto Miao',103,418,'#145b6d',18);
 for(const [x,y] of [[u(35),k(-77.76)],[u(44.75),k(-71.96)]]){
  dot(x,y,12,'#fff4d3');dot(x,y,10,'#cc4b37');text('↑',x,y,'#75442f',15)
 }
 const markers=[S.keeper,...S.pals].filter(a=>!a.sailing&&a.z< -54&&(!a.keeper||a.active));
 markers.forEach((a,i)=>{
  const x=u(a.x),y=k(a.z);
  dot(x,y,11,'#fff9e0');dot(x,y,8,a.keeper?'#b04821':S.friends.has(a.id)?'#157878':'#e55e48');
  text(a.name,x,y+(i%2?21:-21),'#164e52',17)
 });
 if(!S.sailing&&S.cat.z< -54){
  g.translate(u(S.cat.x),k(S.cat.z));g.rotate(-S.yaw);
  g.beginPath();g.moveTo(0,-16);g.lineTo(10,10);g.lineTo(0,6);g.lineTo(-10,10);g.closePath();
  g.strokeStyle='white';g.lineWidth=4;g.stroke();g.fillStyle='#1c4677';g.fill()
 }
}
