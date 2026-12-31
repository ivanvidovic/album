// Botanical press. All drawing, separations and responsive type are generated here.
// One petal is a curved fan of veins. Its pitch, depth, opening and position are
// projected anew at the transport time. No pre-rendered animation or photography.
import {canvas,filmTile,hash,clamp} from '../../src/engine/scene.js'
import {bloomDefaults} from './project.js'
const {sin,cos,PI,abs,min,max,pow}=Math,tau=PI*2
const noise=n=>hash(n+754919)/4294967296
const pigments=[
 ['#0a0b1b','#202393','#6e80ff','#ffa9d3','#fff0c9','#ff5332'],
 ['#03151c','#10508e','#31cacc','#79fddd','#f0ffce','#fff37e'],
 ['#190b1c','#810a44','#ef2957','#ff6b29','#ffef8d','#e6fc89'],
 ['#130c21','#5e1896','#ce56eb','#ff91ab','#fff3dc','#ffb234'],
 ['#111414','#445811','#abd742','#e3fa95','#fff9d0','#ff5729']
]
const shapes=[[17,.23,.28,1],[10,.38,-.12,.89],[31,.12,.53,.99],[8,.51,-.44,1.04],[22,.16,.09,.96]]
const cache=new Map()
function petal(n,detail){
 const key=n+':'+detail
 if(cache.has(key))return cache.get(key)
 const [,dark,mid,light,rim]=pigments[n]
 const twist=shapes[n][2]
 const w=detail,h=detail*2,c=canvas(w,h),g=c.getContext('2d')
 g.translate(w/2,h-3);g.scale(w/500,(h-6)/1000)
 const curve=(t,u)=>{
  const a=Math.pow(Math.max(.00001,sin(PI*Math.pow(t,1.48))),n===1?.5:.76)
  const curl=twist*310*(t-t*t*t)
  return [curl+u*180*a+20*sin(6*t)*a,-t*970+u*u*44*a+32*u*a*sin(t*5)]
 }
 const stops=(x,v)=>{for(const [i,col] of v)x.addColorStop(i,col);return x}
 const paint=stops(g.createLinearGradient(0,0,0,-970),[[0,dark],[.39,mid],[.78,light],[1,rim]])
 function vein(u,move){
  for(let i=0;i<=40;i++){
   const t=(move?i:40-i)/40
   const [x,y]=curve(t,u)
   if(!i&&move)g.moveTo(x,y);else g.lineTo(x,y)
  }
 }
 g.beginPath();vein(-1,true);vein(1,false);g.closePath()
 g.fillStyle=paint;g.globalAlpha=.27;g.fill()
 g.strokeStyle=rim;g.lineWidth=3;g.globalAlpha=.75;g.stroke()
 for(let i=0;i<63;i++){
  const u=(i-31)/31
  g.beginPath();vein(u,true)
  g.lineWidth=i%6===0?3.8:2.25
  g.strokeStyle=i%8===0?rim:paint
  g.globalAlpha=.28+noise(i*37)*.59
  g.stroke()
 }
 for(let i=0;i<650;i++){
  const u=noise(71*i)*2-1,t=.16+noise(79*i)*.84,[x,y]=curve(t,u)
  g.globalAlpha=.26+.64*noise(i*23);g.fillStyle=i%5?rim:mid
  g.fillRect(x,y,1.8,2+noise(7*i)*6)
 }
 cache.set(key,c)
 return c
}
function circ(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
}
function star(g,x,y,r,c){
 g.beginPath()
 for(let i=0;i<8;i++){
  const a=i*PI/4,d=i%2?.22*r:r
  g.lineTo(x+d*cos(a),y+d*sin(a))
 }
 g.closePath();g.fillStyle=c;g.fill()
}
function type(g,words,x,y,size,maxWidth,face,ink,align='center',spacing=0){
 g.save();g.fillStyle=ink;g.textAlign=align;g.textBaseline='middle'
 g.font=face.replace('@',size+'px')
 if('letterSpacing' in g)g.letterSpacing=spacing+'px'
 g.fillText(words,x,y,maxWidth);g.restore()
}
function spectrum(g,ink,amount,t,features,index,beat,gain){
 g.save();g.strokeStyle=ink;g.lineWidth=1.85;g.beginPath()
 for(let j=0;j<144;j++){
  const a=tau*j/144+t*.12
  const k=Math.floor(abs((j+36)%72-36)*1.8)
  const level=(features?.bands?.[80*index+k]||0)*gain
  const radius=343+3*sin(7*a+t)
  const end=radius+amount*(4+(j%6?0:9)+8*(1+sin(6*a+2*t))+min(45,48*level+beat*14))
  g.moveTo(radius*cos(a),radius*sin(a));g.lineTo(end*cos(a),end*sin(a))
 }
 g.stroke();g.restore()
}
function fan(g,n,layer,theta,scale,t,beat,depth,detail){
 if(!scale)return
 const [count,bow,twist,radius]=shapes[n],img=petal(n,detail)
 const N=max(7,Math.round(count*(1-.18*layer))),tilt=.36*depth*sin(t+layer*.72)
 const length=(309-layer*83)*scale*radius
 const center=theta+layer*2.15
 for(let j=0;j<N;j++){
  const a=j*tau/N+center,b=a*3+2*t,pitch=.27*sin(b)+.12*cos(5*a-t)
  const z=depth*(.35*sin(a)*tilt+.12*sin(b))+.045*beat
  const len=length*(.94+z+.08*cos(2*a-t))*(1+.04*beat)
  const width=len*bow*2.54*(1+.1*cos(b))
  g.save()
  g.rotate(a);g.transform(1,0,pitch*.4+twist*.24,1,0,-14-layer*3)
  g.globalAlpha=clamp(.86+z-.14*layer,.5,1)
  g.drawImage(img,-width/2,-len,width,len)
  g.restore()
 }
}
function seedhead(g,size,t,light,ember,beat){
 if(!size)return
 g.save();g.scale(size,size);g.rotate(t*.5)
 const r=49+beat*7
 const ink=g.createRadialGradient(0,0,2,0,0,r*1.34)
 ink.addColorStop(0,ember);ink.addColorStop(.53,'#59234f');ink.addColorStop(1,'#090d2500')
 circ(g,0,0,r*1.34,ink)
 for(let j=0;j<260;j++){
  const a=2.399963*j,x=r*Math.sqrt(j/260)*(1+.11*sin(7*a+2*t))
  circ(g,x*cos(a),x*sin(a),1.35+1.65*noise(j*215),j%3?light:ember)
 }
 circ(g,0,0,14,ember);star(g,0,0,11,light);g.restore()
}
function design(g,v,dim,settings,moment,features,index,beat,title,artist,mini){
 const s={...bloomDefaults,...settings}
 const {w,h}=dim
 const [,dark,mid,light,rim,ember]=pigments[v[0]],paper=pigments[v[3]][0]
 const depth=s.parallax/100
 const t=tau*moment
 const unit=min(w,h)/1000
 g.save();g.scale(unit,unit)
 const W=w/unit,H=h/unit
 g.fillStyle=paper;g.fillRect(-6000,-6000,12000,12000)
 const glow=g.createRadialGradient(0,0,14,0,0,666)
 glow.addColorStop(0,dark);glow.addColorStop(.55,dark+'4f');glow.addColorStop(1,dark+'00')
 g.fillStyle=glow;g.fillRect(-680,-680,1360,1360)
 const twinkle=s.pollen/100
 if(twinkle)for(let i=1;i<=(mini?80:390);i++){
  const a=tau*noise(17*i+v[5]),r=Math.sqrt(noise(i*23)),x=cos(a)*r*W*.68,y=sin(a)*r*H*.68
  const d=sin(t+i)*twinkle,b=cos(t+i*2)*twinkle
  g.globalAlpha=clamp(.54+.34*d,0,1)
  if(i%13===0)star(g,x+14*d,y+9*b,(6+d*3)*twinkle,i%2?light:rim)
  else circ(g,x+9*d,y+14*b,(1+noise(i*71)*1.9)*twinkle,i%4?mid:rim)
 }
 g.globalAlpha=1
 const side=clamp((W/H-1.16)/.44,0,1),upright=clamp((H/W-1.1)/.5,0,1)
 const spread=side*side*(3-2*side)
 const scale=mini?1.15:.815+.167*spread+.296*upright
 g.save();g.translate(0,mini?0:-18+18*upright)
 g.scale(scale,scale)
 const detail=mini?128:Math.hypot(g.getTransform().a,g.getTransform().b)>1.45?640:320
 g.translate(10*depth*sin(t),7*depth*sin(2*t))
 if(s.spectrum)spectrum(g,pigments[v[4]][3],s.spectrum/100,t,features,index,beat,(s.gain??100)/100)
 g.globalCompositeOperation='screen'
 fan(g,v[0],0,t*s.turns,s.corolla/100,t,beat,depth,detail)
 fan(g,v[1],1,-t*s.turns,s.calyx/100,t+.48,beat,depth,detail)
 fan(g,v[2],2,t*s.turns+.23,s.calyx/100,t+.25,beat,depth,detail)
 g.globalCompositeOperation='source-over'
 seedhead(g,s.pistil/100,t,pigments[v[3]][4],pigments[v[3]][5],beat)
 g.restore()
 if(!mini&&s.lockup&&s.brand!==false){
  const cream='#fff6dc',mono='500 @ Recursive,monospace',serif='400 @ SerifItalic,Georgia,serif'
  const x=W/2-57,y=H/2-60
  g.globalAlpha=s.lockup/100
  if(spread>0){
   g.globalAlpha*=spread
   const lines=title.trim().split(/\s+/),a=lines.shift()
   type(g,a,-x,-y+40,135,W*.27,serif,cream,'left',-4)
   if(lines.length)type(g,lines.join(' '),-x+31,-y+171,135,W*.265,serif,cream,'left',-4)
   type(g,artist.toUpperCase(),x,y-5,31,W*.28,mono,cream,'right',5)
   star(g,x-22,-y+22,28,ember)
   type(g,'SR   /   01',-x,y-4,17,W*.16,mono,light,'left',2)
  }
  if(spread<1){
   g.globalAlpha=s.lockup/100*(1-spread)
   const offset=H*(.398-.05*upright),footer=H*(.453-.05*upright)
   type(g,title,0,-offset,111+upright*29,815,serif,cream,'center',-3.5)
   type(g,artist.toUpperCase(),0,footer,26+upright*6,710,mono,cream,'center',8)
   star(g,-407,footer,19,ember);star(g,407,footer,19,ember)
  }
 }
 g.restore()
}
// Ink expands radially, brush wipes diagonally, tear follows a seeded edge.
// The same mask is used for offline frames, seeking and the loop return.
export function drawBloom(g,params){
 const {from,to,mix,kind,s,dim}=params
 const draw=v=>design(g,v,dim,s,params.phase,params.features,params.index,params.beat,params.title,params.artist,false)
 if(!from||mix>=1)return draw(to)
 draw(from)
 if(mix<=0)return
 const t=mix*mix*(3-2*mix),r=Math.hypot(dim.w,dim.h)*.55
 g.save();g.beginPath()
 if(kind==='ink'||kind==='spatter'){
  for(let i=0;i<=168;i++){
   const a=i*tau/168,d=r*t*(1+(.11*sin(6*a+2*t)+.045*sin(19*a-3*t))*(1-t))
   g.lineTo(d*cos(a),d*sin(a))
  }
 }else{
  g.moveTo(-r,-r)
  for(let j=0;j<=128;j++){
   const a=j/128,edge=kind==='tear'?.052*noise(j)+.055*sin(23*a):.27*(a-.5)+.06*sin(53*a)+.04*noise(j)
   g.lineTo((2*t-1+edge*4*t*(1-t))*r,(2*a-1)*r)
  }
  g.lineTo(-r,r)
 }
 g.closePath();g.clip();draw(to);g.restore()
}
function separation(ink){
 const c=canvas(960,540),g=c.getContext('2d'),image=g.createImageData(960,540)
 const data=image.data
 for(let j=0;j<data.length;j+=4){
  const r=hash(j+(ink?1797:8867))
  data[j]=ink?r&127:(r&1023)<3?220:0
  data[j+1]=ink?(r>>11)&63:0;data[j+2]=80+(r>>>24)*.375;data[j+3]=255
 }
 g.putImageData(image,0,0);return c
}
export function createBloom(){
 const thumb=(c,values)=>{
  const g=c.getContext('2d')
  g.save();g.translate(c.width/2,c.height/2)
  design(g,values,{w:c.width,h:c.height},{},0,null,0,0,'','',true);g.restore()
 }
 const sample=canvas(196,196);thumb(sample,[0,0,0,0,0,0])
 return {art:{stock:separation(false),press:separation(true),sun:sample},grain:filmTile(4715),
  botanical:true,thumb,clip:new Path2D(),actor:()=>-1,region:()=>-1,show(){},
  photos:{use(){},release(){},revision:0},panelIds:null}
}
