// Archival source for the approved masters. Run in a browser module.
import {catalog,look} from '../../src/interface/threads.js'
const {sin,cos,abs,floor,PI}=Math,tau=2*PI
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),lerp=(a,b,p)=>a+(b-a)*p
const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
const hex=v=>'#'+v.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mixRGB=(left,right,t)=>hex(rgb(left).map((x,i)=>lerp(x,rgb(right)[i],t)))
function rand(seed){let z=Math.imul(seed+0x17B77,0x45d9f3b);z=Math.imul(z^(z>>>16),0x45d9f3b);return ((z^(z>>>16))>>>0)/4294967296}
function sheet(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Separate material study. Every fish has a dorsal field, lateral wash and a distribution of marks.
// The field is continuous in both dimensions. Marks are drawn independently of playback.
const profiles=[
 '123f39 5c771e 92a32b e53116 ff3515 ec1e17 a81428', // sockeye
 '101a39 333267 6567a4 908cc5 babed5 eddac6 b29388',
 '092931 00685e 44a19a c6dec4 db7756 a73427 612a34',
 '123736 2c9079 87c999 d8e6b3 f17890 eddfee e5dfa7',
 '142c2b 526b24 a0bd32 f1ca38 ff3a2b fcb51e ffe39d',
 '042e44 086989 28b9b7 86d8bb d8dfa1 fff4c4 e69748',
 '281b1b 683919 a86422 d79337 f5b342 ffd579 f9e5b4',
 '061e2a 123f33 286344 345d3c 556b3b b47a32 f14d21',
 '071a24 0d3037 254f4f 436a60 738770 c0b697 e4cfb4',
 '091127 173d66 467ca6 a6c7d4 e3a4b3 d2d8e4 f2e6ca',
 '102738 384c35 718236 a6ad46 b8bb5c d9c56d c3bd85',
 '20253e 445b78 8aa5b5 bdcdd0 e6bdc7 eca4a8 f4dec8'
]
const natural=v=>v.w===36&&catalog[v.p]?.fish!=null
const dyeCache=new Map(),treatmentCache=new Map()
function remember(map,key,c,maxSize){if(map.size>=maxSize)map.delete(map.keys().next().value);map.set(key,c);return c}
function wash(x,y,seed){
 const a=floor(x),b=floor(y),k=a+951*b+seed
 return lerp(lerp(rand(k),rand(k+1),smooth(x-a)),lerp(rand(k+951),rand(k+952),smooth(x-a)),smooth(y-b))
}
function riverField(v,square=false){
 const id=catalog[v.p].fish,key=[id,v.scale,v.density,v.spots,square].join('-')
 if(dyeCache.has(key))return dyeCache.get(key)
 const long=square===2,W=long?1536:960,H=long?218:square?960:396,plate=sheet(W,H),g=plate.getContext('2d')
 const seed=7919*(id+1),sz=v.scale*.01,den=v.density*.01,qty=v.spots*.01
 let k=seed+7
 const r=()=>rand(k++),tilt=(r()-.5)*.16
 const field=sheet(long?520:320,long?94:square?320:132),ctx=field.getContext('2d'),img=ctx.createImageData(field.width,field.height),pixels=img.data
 const colors=profiles[id].split(' ').map(c=>rgb('#'+c)),gradient=[0,.14,.29,.416,.53,.69,1]
 const paint=(a,b,t)=>a.map((q,i)=>lerp(q,b[i],t))
 const edge=(a,b,x)=>smooth(clamp((x-a)/(b-a)))
 const dye=(y)=>{
  let j=0;while(j<5&&y>gradient[j+1])j++
  return paint(colors[j],colors[j+1],edge(gradient[j],gradient[j+1],y))
 }
 const mid=(x)=>.51+.037*sin(x*5.76+id*.72)+.017*cos(x*12+id)+tilt*(x-.5)
 for(let j=0;j<field.height;j++)for(let i=0;i<field.width;i++){
  const x=i/field.width,y=j/field.height,wx=i*.038/sz,wy=j*.044/sz
  const f=wash(wx,wy,seed)-.5,l=wash(wx*2.3+f,wy*2.3,seed+5)-.5,q=wash(wx*6,wy*5,seed+24)-.5
  const turn=mid(x)-.51,band=y-turn+.03*f+.018*l+.012*q
  const rip=band+f*.053+l*.027+q*.012
  let col=dye(rip)
  if(id===4||id===3||id===9){
   const u=abs(band-.524+.017*l+.016*f)
   const halo=id===4?.133:id===3?.16:.102
   const mask=1-edge(halo*.23,halo+f*.04,u)
   col=paint(col,id===4?[246,16,43]:id===3?[249,73,134]:[188,97,151],mask*(id===9?.62:.97))
   if(id===4)col=paint(col,[255,101,31],.8*(1-edge(.0,.018,abs(u-.093+q*.021))))
  }
  if(id===7){
   const a=wash(wx*2.9+1.52*l,wy*2.9+f*2,seed+13)
   const stripe=1-edge(.074,.13,abs(a-.51+q*.105))
   col=paint(col,[194,194,69],stripe*(1-edge(.14,.34,rip))*.95)
  }
  if(id===10){
   const u=x*6.5*den/sz+sin(y*6+x*8)*.14+.33*f+.105*l+.087*q
   const step=floor(u),reach=.63+rand(step+16)*.36,from=rand(step+5)*.37
   const h=edge(from-.21,from,rip)*edge(reach,reach-.23,rip)
   const d=abs(u-step-.5)
   col=paint(col,[210,61,112],edge(.4,.18,d)*h)
   col=paint(col,[55,31,68],edge(.24,.125,d+.08*l)*h)
  }
  if(id===0){
   const v=x+.2*turn+.047*f+.024*l+.009*q
   col=paint(col,[206+f*28,39+q*14,29],edge(.04,.24,v)*edge(.13,.47,rip)*.19)
   col=paint(col,[74+f*56+q*24,107+f*29,40],edge(.19,.13,v+y*.135+.07*sin(y*6))*edge(1,.63,y))
  }
  if(id===5){
   const u=x+.1*y-.04
   const a=abs(band-.8+.23*sin(3*u)+.02*f)
   col=paint(col,[251,52,12],edge(.091,.069,a+.21*abs(u-.275))*edge(.67,.45,u))
  }
  const pos=(j*field.width+i)*4,shade=26*f+23*l+21*q
  for(let z=0;z<3;z++)pixels[pos+z]=col[z]+shade
  pixels[pos+3]=255
 }
 ctx.putImageData(img,0,0);g.drawImage(field,0,0,W,H)
 // Overlapping broken crescents catch the light beneath the pigments.
 let s=8.3*sz*(long?.75:square?1.45:1)
 g.lineCap='round'
 for(let j=-1;j<H/s+1;j++)for(let i=0;i<W/s+2;i++){
  const x=(i+(j%2)*.5+.14*r())*s,y=(j+.18*r())*s+sin(x/W*6.5+j*.033)*s*.84
  const shine=wash(i*.14,j*.18,seed+748)
  g.beginPath();g.ellipse(x,y,s*.61,s*(.53+.13*r()),.15, -.95,1.2)
  g.strokeStyle=r()<.48?'#fffbd2':'#f4fdff';g.lineWidth=s*(.06+r()*.13)
  g.globalAlpha=.045+shine*shine*.54*r();g.stroke()
  if(r()<.29){g.lineWidth=.85;g.strokeStyle='#020e23';g.stroke()}
 }
 g.globalAlpha=1
 const unit=sz*(long?.85:square?1.58:1)
 function blot(x,y,rx,ry,angle,color,seed,rag=.15){
  g.fillStyle=color;g.beginPath()
  const co=cos(angle),si=sin(angle),phase=seed*7.18
  for(let j=0;j<=24;j++){
   const a=tau*j/24,l=1+rag*(.79*sin(3*a+phase)+.49*cos(4*a+phase*.7)+.34*sin(8*a+phase))
   const u=rx*l*cos(a),v=ry*l*sin(a)
   g.lineTo(x+u*co-v*si,y+u*si+v*co)
  }
  g.closePath();g.fill()
 }
 const occupied=[]
 function point(x,y,rad,pad){
  if(occupied.some(a=>((x-a[0])**2+(y-a[1])**2)<((a[2]+rad)*pad)**2))return false
  occupied.push([x,y,rad]);return true
 }
 const count=[0,104,70,278,195,279,94,94,178,139,0,53][id]*den*qty*(long?1.42:1)/Math.pow(sz,1.4)
 for(let j=0;j<count*4&&occupied.length<count;j++){
  const y=r()**([1,2,3,4,5,9].includes(id)?1.44:1)*[1,.53,.29,.88,.89,.84,.8,.66,.87,.43,1,.55][id]
  const x=r(),pos=mid(x),X=x*W,Y=H*(y+pos-.51)
  const large=(id===6||id===7||id===8),rr=r()
  if(id===4&&abs(y-.52)<.098&&r()<.92||id===3&&abs(y-.52)<.13&&r()<.72||id===7&&y<.22||id===5&&x<.5&&y>.55)continue
  const R=unit*[0,11,7.3,6,8.7,6.5,14.6,12,9,6,0,16][id]*(.29+.73*rr)*(.98+.15*sin(x*19+y*4))
  const ratio=[1,1.67,1.26,1.09,1.14,1.15,1.1,1.15,1.21,1.18,1,1.6][id]
  if(!point(X,Y,R*ratio,large?1.42:1.12))continue
  const a=(r()-.5)*.92,shape=r()*18,b=R*(.76+.32*r()),w=R*ratio
  const dab=(t,c,rag=.094)=>blot(X,Y,w*t,b*t,a,c,shape,rag)
  if(id===6){
   const red=y>.23&&r()<.56
   dab(1.64,'#ffda873f');dab(1.37,red?'#ffeab1':'#eed99d')
   dab(1.09,red?'#db5728':'#86431a')
   dab(.96,red?'#e62c0c':'#241714')
   if(red)dab(.51,'#fb4313')
  }else if(id===7){
   if(r()<.38){dab(1.55,'#1b465b');dab(1.36,'#3c96dd');dab(1.05,'#87daff');dab(.81,'#a93016');dab(.68,'#ff4923')}
   else{dab(1.16,'#9da33e');dab(1,'#e2e075')}
  }else if(id===8){
   const peach=y>.28&&r()<.49
   dab(1.34,peach?'#e24e3644':'#ffe89c33')
   dab(.97,peach?'#ff8857':'#ffe7a7');dab(.73,peach?'#ff9b6e':'#fff5ce')
  }else{
   if(r()<.42)dab(1.19,'#ffffcc50')
   dab(1,['','#16142c','#071d25','#102431','#19201a','#0c2435','','','','#111729','','#181a2d'][id],id===11?.065:large?.092:.135)
  }
 }
 // Screen-print tooth and the occasional iridescent fleck, locked to the ground.
 const top=g.getImageData(0,0,W,H),buf=top.data
 for(let a=0;a<buf.length;a+=4){
  const f=rand(seed+a),p=rand(seed+333+a),noise=(f+p-1)*20+(f>.987?42:0)
  buf[a]+=noise;buf[a+1]+=noise;buf[a+2]+=noise+7*(p-.5)
 }
 g.putImageData(top,0,0)
 return remember(dyeCache,key,plate,24)
}

export {riverField,look}
