import {artworkType} from './type-ink.js'
// A sleeve is drawn in 1000-unit stock coordinates. The plate, moving masks
// and typography remain separate at every proof and output resolution.
export const designs=['Original','Redband','Spawning Colors','Brown Trout','Prism','High Desert','Night Loom','Folded Paper','Pollen','Ridgeline','Transit','Sundial','Afterimage','Chamber','Chitin','Ossuary','Inscription','Undertow']
export const direction={6:7,7:1,8:8,9:9,10:10,11:5,12:2,13:3,14:4,15:6,16:11,20:12,17:13,19:14,28:17,24:16}
import {studioImage} from '../engine/image.js'
const photos=new Map()
export async function loadPrints(){
 await Promise.all(['4','0','6','3'].map(async k=>{
  const url=new URL('../../assets/salmonids/'+k+'-1.webp',import.meta.url)
  photos.set(k,await studioImage(url))
 }))
}
const {sin,cos,PI}=Math
const tau=PI*2
export function jacket(g,s,t,name,by,inks,energy=0){
 const [paper,ink,accent]=inks,d=s.design,amp=s.amount/100,beat=energy*(s.response??0)/100*amp
 const a=sin(t)*amp,b=cos(t)*amp,travel=(s.depth??55)/55
 const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const type=(v,x,y,size,max,color=ink,align='left',family='bold @px Albert,Arial,sans-serif')=>{
  if(!s.showType)return
  g.fillStyle=color;g.textAlign=align;g.font=family.replace('@',size);artworkType(g,s,v,x,y,max)
 }
 const serif='italic @px Georgia,serif',mono='@px DM,monospace'
 const spaced=by.toUpperCase().split('').join(' ')
 function windowed(k,x,y,w,h,p=1){
  const img=photos.get(k);if(!img)return
  const sc=Math.max(w/img.width,h/img.height)*1.17
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  g.drawImage(img,x+(w-img.width*sc)/2+p*a*w*.035,y+(h-img.height*sc)/2+p*b*h*.045,img.width*sc,img.height*sc);g.restore()
 }
 const title=name.toUpperCase()
 g.save();g.translate(500+s.plateX,500+s.plateY);g.scale(s.motifScale/100,s.motifScale/100);g.translate(-500,-500)
 if(s.showMotif)switch(d){
 case 17:{
  // Successive intaglio cuts hide the edge of the disc as the current rises.
  circle(628+23*a,478+17*b,233+beat*32,accent)
  for(let n=0;n<55;n++){
   const u=n/54,phase=t-u*3.6
   g.beginPath()
   for(let k=0;k<=88;k++){
    const x=k/88*1120-60,z=x/1000
    const crest=Math.exp(-((z-.24-u*.45)**2)*19)
    const y=546+u*367-(160+34*b+beat*29)*crest+70*sin(z*6.1-2*u+.28*a)+22*amp*travel*cos(phase+z*10)
    if(k===0)g.moveTo(x,y);else g.lineTo(x,y)
   }
   g.lineWidth=2.2+2.9*(.5+.5*cos(u*11+1.6*a))
   g.strokeStyle=n===42?accent:ink;g.stroke()
   g.lineTo(1060,1200);g.lineTo(-60,1200);g.fillStyle=paper;g.fill()
  }
  break
 }
 case 1:{
  // Cross-sections of the same red band, independently suspended.
  block(47,66,906,866,'#180f22')
  for(let i=0;i<7;i++){
   const x=64+i*125,y=160+Math.abs(i-3)*40+sin(t+i*.83)*22*amp*travel
   g.save();g.beginPath();g.roundRect(x,y,119,1000-2*y,60);g.clip()
   windowed('4',0,80+beat*22,1000,816);g.restore()
  }
  circle(500,500,47+16*beat,'#19101d');circle(500,500,10,'#f8f0cf')
  break
 }
 case 2:{
  g.save();g.beginPath();g.arc(500,518,375+beat*9,0,tau);g.clip()
  windowed('0',120,120,760,780)
  for(let i=0;i<14;i++){
   const y=515+i*30
   block(120,y,760,3+i*1.25,paper)
   block(460+150*sin(i*.48+t)*amp,y-5,86,4,accent)
  }
  g.restore()
  for(let i=0;i<6;i++)circle(94,290+i*42,5+i,ink)
  break
 }
 case 3:{
  windowed('6',0,0,1000,1000)
  g.save();g.translate(500,494);g.rotate((a*.13-.18)*travel)
  for(let i=-2;i<=2;i++){
   g.save();g.translate(i*134,68*sin(i*.95+t)*amp);g.beginPath();g.ellipse(0,0,55,260-Math.abs(i)*54,0,0,tau);g.clip()
   g.rotate(PI);windowed('6',-355,-360,710,720,-1);g.restore()
  }
  g.restore();block(0,0,1000,138,paper);block(0,916,1000,84,paper)
  break
 }
 case 4:{
  for(let i=0;i<9;i++){
   g.save();g.translate(490,532);g.rotate(-.34+.035*a);g.translate((i-4)*80,0)
   const h=350-Math.abs(i-4)*33+24*sin(t+i*.63)*amp+12*beat
   g.beginPath();g.rect(-35,-h,70,h*2);g.clip()
   if(i%2)g.rotate(PI)
   windowed('3',-400,-410,800,820)
   g.restore()
  }
  break
 }
 case 5:case 6:{
  // Nested stepped diamonds woven between narrow selvages.
  const hue=d===5?[ink,'#f5cb6a','#b6381c','#133b3a','#f7dfba',accent]:[ink,'#5562bc','#ff7951','#272539','#90d3c4',accent]
  const size=d===5?28:20
  const rows=d===5?23:33,cols=d===5?31:43
  g.save();g.translate(500-cols*size/2,510-rows*size/2)
  for(let i=0;i<cols;i++){
   const off=(sin(t+i*.29)*4+sin(t*2+i*.17)*2)*amp*travel
   for(let j=0;j<rows;j++){
    const u=i-(cols-1)/2,v=j-(rows-1)/2
    const x=Math.abs(u-Math.round(u/14)*14),y=Math.abs(v-Math.round(v/14)*14)
    const r=d===5?x+y:Math.abs(x-y)+Math.floor(Math.abs(u)/7)
    const k=Math.min(i,j,cols-i-1,rows-j-1)
    const n=k<2?[0,4][k]:k===2?(i+j)%2+1:Math.floor(r+1)%6
    const c=hue[n]
    block(i*size,j*size+off,size+.35,size+.4,c)
    block(i*size+size-1.5,j*size+off,1.5,size,'#19101f36')
   }
  }
  g.restore()
  for(let i=0;i<cols;i++){
   const x=500+(i-cols/2+.5)*size
   block(x,518+rows*size/2,2,13+6*sin(i*14+t)*amp,hue[0])
  }
  break
 }
 // These three editions are generated solely from their own palette,
 // phase and controls. Keep the existing printable design IDs stable.
 case 7:{
  // A concertina with a diagonal reverse fold. Adjacent panels meet at
  // shared vertices so the creases hold together while it opens.
  g.save();g.translate(500,500);g.rotate(-.33)
  const seam=j=>[-346+j*70+(j%2?25+13*a*travel:0),58*sin(.7*j+.31)+45*b*travel+(j%2?-17:19)]
  const facet=(p,q,r,u,c1,c2)=>{
   const fill=g.createLinearGradient(...p,...q)
   fill.addColorStop(0,c1);fill.addColorStop(1,c2)
   g.beginPath();g.moveTo(...p);g.lineTo(...q);g.lineTo(...r);g.lineTo(...u)
   g.closePath();g.fillStyle=fill;g.fill()
  }
  const face=(j,sign)=>{
   const [x,y]=seam(j)
   return [x+sign*(j%2?-25:18)+sign*35*a,y+sign*238]
  }
  for(let j=0;j<10;j++){
   const u=seam(j),v=seam(j+1),dark=j%2
   facet(u,v,face(j+1,-1),face(j,-1),dark?accent:ink,paper)
   facet(u,v,face(j+1,1),face(j,1),dark?paper:accent,dark?ink:paper)
   g.beginPath();g.moveTo(...u);g.lineTo(...v);g.lineWidth=1;g.strokeStyle=ink;g.stroke()
  }
  g.restore();break
 }
 case 9:{
  // Circular relief print. Each cut shifts with its depth.
  g.save();g.beginPath();g.arc(500,506,357,0,tau);g.clip()
  block(130,140,740,730,ink)
  circle(593+28*b,339+20*a,96,accent)
  const ridge=(y,k,fill)=>{
   g.beginPath();g.moveTo(0,910)
   for(let x=0;x<=1000;x+=10){
    const u=x+k*18*a*travel
    g.lineTo(x,y+41*sin(.009*u+k*3)+23*sin(.019*u+k)+7*cos(.042*u)+5*sin(.19*u+k))
   }
   g.lineTo(1000,910);g.fillStyle=fill;g.fill()
  }
  g.globalAlpha=.28;ridge(403,1,paper)
  g.globalAlpha=.5;ridge(465,2,paper)
  g.globalAlpha=1;ridge(548,3,paper)
  block(125,614,750,6,ink)
  for(let j=0;j<12;j++)block(140+68*j,620,6,175,ink)
  g.save();g.translate(506+162*a,612)
  for(let car=-2;car<=2;car++){
   const x=car*75-36
   block(x,-31,72,30,'#c63828');block(x,-35,72,4,ink)
   for(let j=0;j<6;j++)block(x+6+j*11,-24,6,10,'#ffe3a2')
   for(let j=0;j<2;j++)block(x+7+j*46,-4,13,6,ink)
  }
  g.restore()
  block(95,706,810,210,accent)
  for(let j=0;j<49;j++){
   const x=j*20+40*a*travel,r=111+49*cos(.21*j)+21*sin(j*63.1)
   g.beginPath();g.moveTo(x,783-r)
   for(const sign of [1,-1]){
    for(let n=0;n<5;n++){
     const k=sign===1?n:4-n
     g.lineTo(x+sign*(5+4*k),783-r*(.76-.18*k))
     g.lineTo(x+sign*(2+4*k),783-r*(.80-.18*k))
    }
    if(sign===1)g.lineTo(x,815)
   }
   g.closePath();g.fillStyle=paper;g.fill();block(x-1.5,775,3,40,paper)
  }
  block(95,778,810,140,paper)
  g.restore();break
 }
 case 8:{
  g.save();g.translate(500,509)
  for(let ring=0;ring<3;ring++){
   const count=[29,17,12][ring],r=[187,116,61][ring]
   g.save();g.rotate(a*.23*(ring%2?-1:1))
   for(let i=0;i<count;i++){
    g.rotate(tau/count)
    g.fillStyle=[ink,accent,paper][ring];g.beginPath()
    g.ellipse(0,-r,r*.173,r*(.83+beat*.17+.08*amp*sin(i+t)),sin(i+t)*.1*amp*travel,0,tau);g.fill()
   }
   g.restore()
  }
  circle(0,0,46,ink)
  for(let i=1;i<41;i++)circle(6*Math.sqrt(i)*cos(i*2.4),6*Math.sqrt(i)*sin(i*2.4),2.5,paper)
  g.restore();break
 }
 case 10:{
  g.save();g.beginPath();g.rect(60,183,880,649);g.clip()
  g.translate(500,516);g.rotate(-.62)
  for(let i=-6;i<=6;i++){
   const x=190*sin(i*.7+t)*amp*travel
   block(-880,i*85,1760,75,i%3?ink:accent)
   for(let j=-4;j<5;j++)block(j*243+x,i*85,46,75,paper)
  }
  g.restore();break
 }
 case 11:{
  for(let j=0;j<4;j++){
   const x=306+j%2*388,y=323+Math.floor(j/2)*375
   circle(x,y,178,ink);circle(x+sin(t+j)*amp*108,y,154,paper)
   circle(x,y,12+16*beat,accent)
  }
  break
 }
 case 13:{
  // Four independent phrasing arcs. Each voice returns to its starting
  // phase at the end of the loop.
  circle(500,532,286,ink)
  g.lineWidth=2
  for(let j=0;j<4;j++){
   g.save();g.translate(500,532);g.rotate(j*PI*.5+.16*sin(t+j)*amp)
   for(let k=0;k<17;k++){
    g.beginPath();g.strokeStyle=k%5?paper:accent
    g.ellipse(0,-93,51+k*9,178-k*2+beat*21,(k-7)*.028+a*.14,0,tau);g.stroke()
   }
   g.restore()
  }
  circle(500,532,36,paper);circle(500,532,25,accent)
  break
 }
 case 14:{
  // Alternating cross sections of a rib cage cut in anodized stock.
  for(let i=0;i<57;i++){
   const u=i/56,y=182+602*u,h=sin(u*PI),c=500+sin(6.28*u+t)*72*amp
   const span=h**.47*(235+115*cos(PI*4*u+t)*amp+beat*68)
   for(const dir of [-1,1]){
    g.fillStyle=(i+(dir===1?3:0))%9===0?accent:ink
    g.beginPath();g.moveTo(c+dir*9,y)
    g.bezierCurveTo(c+dir*span*.6,y+53,c+dir*span,y-92*h,c+dir*span,y-8)
    g.bezierCurveTo(c+dir*span*.85,y-62*h,c+dir*span*.62,y+74,c+dir*10,y+8)
    g.fill()
   }
  }
  break
 }
 case 15:{
  // Branches grow in unequal pairs. The negative space frames the title.
  g.save();g.translate(500,480)
  for(let i=0;i<44;i++){
   g.save();g.rotate(i*tau/44+sin(13*i+t)*.026*amp)
   const r=286+71*sin(i*45.05)+38*sin(t+1.9*i)*amp+beat*50
   g.fillStyle=i%7===2?accent:ink
   g.beginPath();g.moveTo(-12,-178)
   g.bezierCurveTo(2,-222,-42,-r+31,28,-r-45)
   g.quadraticCurveTo(-9,-r+12,2,-240)
   g.lineTo(49,-r+46);g.quadraticCurveTo(8,-215,14,-174);g.fill()
   for(let k=0;k<5;k++)circle(26+sin(k+i)*14,-r-56-k*7,(5-k)*.73,ink)
   g.restore()
  }
  g.restore();circle(500,480,202,ink);circle(500,480,186,paper)
  circle(500,480,156,accent);circle(500,480,137,paper)
  block(0,401,1000,153,paper)
  break
 }
 case 16:{
  g.save();g.translate(500,485);g.rotate(.07*b)
  for(let i=0;i<68;i++){
   g.beginPath()
   const k=1-i/71
   for(let j=0;j<=120;j++){
    const u=j*tau/120
    const r=(307+44*sin(u*3+a)+24*cos(5*u+t)*amp+27*sin(u*2)+beat*24)*k
    const x=cos(u)*r+44*(1-k),y=sin(u)*r-54*(1-k)
    j?g.lineTo(x,y):g.moveTo(x,y)
   }
   g.closePath();g.strokeStyle=i%9===0?accent:ink;g.lineWidth=i%9===0?5:1.75;g.stroke()
  }
  g.restore()
  break
 }
 case 12:{
  // Slit of reflected light, with independently travelling afterimages.
  const x=370+131*a,y=552+27*b
  block(0,140,1000,750,paper)
  const glow=g.createRadialGradient(x,y,0,x,y,520)
  glow.addColorStop(0,accent);glow.addColorStop(.44,ink);glow.addColorStop(1,paper)
  g.fillStyle=glow;g.fillRect(0,140,1000,740)
  for(let j=0;j<14;j++){
   const t1=171+26*j
   block(0,t1,x-37+28*sin(t+j*.41)*amp,2,paper)
  }
  block(x-4,140,8,y-140,'#fff4cf')
  for(let j=0;j<47;j++){
   const u=j/47
   const reach=(12+151*u)*(1+.45*cos(2*t+j*1.7)*amp)
   const light=g.createLinearGradient(x-reach,0,x+reach,0)
   light.addColorStop(0,ink+'00');light.addColorStop(.5,'#fff5c4');light.addColorStop(1,ink+'00')
   g.fillStyle=light;g.fillRect(x-reach,y+u*346,2*reach,6-5*u)
  }
  circle(632,y-84,11,paper)
  g.beginPath();g.moveTo(613,y-23);g.quadraticCurveTo(614,y-76,629,y-76)
  g.lineTo(635,y-76);g.quadraticCurveTo(650,y-76,651,y-23);g.fill()
  block(620,y-23,9,29,paper);block(636,y-23,9,29,paper)
  g.save();g.globalAlpha=.35;block(619,y+7,26,72,paper);g.restore()
  block(0,0,1000,144,paper);block(0,873,1000,127,paper)
 }
 }
 g.restore()
 if(d===17){
  type(name,41,190,228,912,ink,'left',serif)
  type(spaced,47,957,25,829,ink,'left',mono)
  block(912,936,39,19,accent)
 }else if(d===13){
  type(name,500,146,136,890,ink,'center','@px Georgia,serif')
  type(spaced,500,936,31,850,ink,'center','@px Georgia,serif')
  if(s.showType){block(114,187,772,2,ink);block(114,878,772,2,ink)}
 }else if(d===14){
  type(title,44,134,132,856,ink,'left','900 @px Albert,Arial,sans-serif')
  if(s.showType){
   block(39,96,913,5,paper)
   for(let i=0;i<9;i++)block(56+i*18,864,4+i*.67,66,ink)
  }
  type(by,938,933,83,660,ink,'right','italic @px Georgia,serif')
 }else if(d===15){
  if(s.showType){
   // Live blackletter-inspired wedges share the width of each glyph.
   const chars=Array.from(title),pitch=Math.min(133,854/Math.max(1,chars.length))
   chars.forEach((ch,i)=>{
    const x=500+(i-(chars.length-1)/2)*pitch
    if(ch===' ')return
    g.save();g.translate(x,480)
    g.transform(1,0,.1*sin(3*i),1,0,0)
    type(ch,0,58,167,pitch*.99,ink,'center','900 @px Georgia,serif')
    for(const sign of [-1,1]){
     g.fillStyle=ink;g.beginPath()
     g.moveTo(-pitch*.38,58*sign);g.lineTo(pitch*.24,58*sign)
     g.lineTo(-pitch*.22,(91+26*cos(i*7+sign))*sign);g.fill()
    }
    g.restore()
   })
  }
  type(spaced,500,952,36,845,ink,'center',serif)
 }else if(d===16){
  if(s.showType){
   const run=Array.from(title)
   run.forEach((ch,i)=>{
    const u=(i-(run.length-1)/2)*Math.min(.268,2.48/run.length)
    g.save();g.translate(500,501);g.rotate(u)
    type(ch,0,-373,83,790/run.length,ink,'center','@px Georgia,serif')
    g.restore()
   })
  }
  type(spaced,500,947,27,840,ink,'center',mono)
 }else if(d===1){
  type(name,500,143,89,770,s.showMotif?'#f6e7ce':ink,'center',serif)
  type(spaced,500,899,23,780,s.showMotif?'#f6e7ce':ink,'center',mono)
 }else if(d===2||d===9||d===11){
  type(name,500,111,110,900,ink,'center',serif);type(spaced,500,956,25,876,ink,'center',mono)
 }else if(d===5||d===6||d===8){
  type(title,500,117,92,880,ink,'center');type(spaced,500,959,26,836,ink,'center',mono)
 }else{
  type(d===3?name:title,43,105,99,875,ink,'left',d===3?serif:undefined)
  type(by.toUpperCase(),49,968,33,730)
  type('A   /   '+String(d).padStart(2,'0'),947,966,23,164,ink,'right',mono)
 }
}
