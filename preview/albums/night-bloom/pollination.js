// Depth-sorted botanical performance. All coordinates derive from cue time,
// including apparent inertia, so a reverse seek gives the identical drawing.
import {hash,clamp} from '../../src/engine/scene.js'
import {shapeSeed,strength} from '../../src/engine/techniques.js'
import {bearing} from '../../src/engine/direction.js'
const {PI,sin,cos,max,min,abs,pow,exp}=Math,T=PI*2
const sat=x=>clamp(x,0,1),smooth=x=>(x=sat(x),x*x*(3-2*x))
const rng=i=>hash(i|0)/4294967296
function field(a,r,t,seed){
 const x=sin(a*3+seed+t*2)*.47+sin(a*7-t*4+r*5)*.24
 return x+.21*sin(a*13+x*2+t*5)+.08*cos(a*21-r*7)
}
export function gesture(q,u,side){
 const kind=q.cut,seed=shapeSeed(q),axis=['brush','roller','loaded'].includes(kind)?bearing(q)*PI/180:0
 const energy=sin(PI*u),force=.55+.9*strength(q)/100
 return {kind,u,side,seed,axis,energy,force}
}
// Each blade has its own root, angular velocity, projected pitch and
// curvature. The peel travels from the root to the tip with a small lag.
export function perform(g,layers,act,petal,shapes,colors,depth,beat,detail){
 const {kind,u,side,seed,axis,energy:e,force}=act,arrive=side===1
 const blades=[]
 for(let layer=0;layer<layers.length;layer++){
  const [n,theta,scale,t]=layers[layer]
  if(!scale)continue
  const [count,bow,twist,radius]=shapes[n],N=max(7,Math.round(count*(1-.18*layer)))
  const tilt=.36*depth*sin(t+layer*.72),base=(309-layer*83)*scale*radius
  const img=petal(n,detail)
  for(let j=0;j<N;j++){
   const key=seed+layer*319+j*17,h=rng(key),a=j*T/N+theta+layer*2.15,b=a*3+2*t
   const z=depth*(.35*sin(a)*tilt+.12*sin(b))+.045*beat
   const len=base*(.94+z+.08*cos(2*a-t))*(1+.04*beat)
   const w=len*bow*2.54*(1+.1*cos(b))
   const drive=sin(a-axis),grain=field(a,h,u,seed%19)
   let delay=.08+.15*layer+.14*h,turn=0,throwOut=0,fold=0,curl=0,sway=0
   if(kind==='tear'){
    delay=.29+.225*drive+.045*grain
    turn=-.22;throwOut=53;fold=1.1;curl=.34;sway=75
   }else if(kind==='ink'){
    delay=.085+.105*(2-layer)+.13*h
    turn=1.55+.4*grain;throwOut=43;fold=1.3;curl=.53
   }else if(kind==='spatter'){
    delay=.41*h+.075*layer;turn=(h-.5)*3.7;throwOut=155+251*rng(key+4);fold=1.42;curl=.23
   }else if(kind==='brush'||kind==='loaded'){
    delay=.21+.2*drive+.08*h;turn=kind==='brush'?.65:.33
    sway=kind==='brush'?232:121;throwOut=21;fold=1.25;curl=kind==='brush'?.13:.51
   }else if(kind==='roller'){
    delay=.22+.18*cos(a-axis)+.08*drive
    turn=.11;throwOut=-55;fold=1.5;curl=.13;sway=50
   }else if(kind==='print'){
    delay=.16*layer+.08*h;turn=(layer-1)*1.1;throwOut=47;fold=.55;curl=.11
   }else if(kind==='etch'){
    delay=.32*j/N+.08*layer;turn=.5;throwOut=-23;fold=1.42;curl=.28
   }else if(kind==='burn'){
    delay=.11+.22*h+.085*layer;turn=1.8*(h+.28);throwOut=138;fold=1.49;curl=.71
   }else{
    delay=.13*layer+.32*j/N;turn=1.22;throwOut=71;fold=1.28;curl=.38
   }
   const p=sat((u-clamp(delay,0,.56))/.43),ease=smooth(p),v=arrive?1-ease:ease
   const transient=sin(PI*p),spring=sin(PI*p*2)*transient
   const flight=kind==='step'?transient:(kind==='print'||kind==='etch')?.58*transient:v
   const presence=kind==='step'?1:1-flight
   if(presence<=.001)continue
   const k=flight*(.78+.22*force),y=throwOut*k,twirl=turn*k*side+spring*.12*force
   const bend=fold*k+transient*.39*grain
   const dz=sin(bend)*len*.73+spring*54
   const lens=1100/(1100-dz)
   const length=len*lens*(kind==='step'?1:Math.sqrt(presence))*(1+spring*.14)
   const width=w*lens*max(.032,abs(cos(bend)))*Math.sqrt(presence)
   const x=sin(a+twirl)*y+cos(axis)*sway*k*side
   const yy=-cos(a+twirl)*y+sin(axis)*sway*k*side+(kind==='spatter'?125*k*k:0)
   blades.push({layer,j,h,img,a:a+twirl,x,y:yy,len:length,w:width,skew:(.27*sin(b)+.12*cos(5*a-t))*.4+twist*.24,
    alpha:clamp(.86+z-.14*layer,.5,1),dz,light:colors[n][4],dark:colors[n][0],
    curl:curl*(transient+flight*.5)*side*(.63+grain*.6),order:layer*61+dz+z*14})
  }
 }
 blades.sort((a,b)=>a.order-b.order)
 g.save()
 for(const v of blades){
  g.save();g.translate(v.x,v.y);g.rotate(v.a);g.transform(1,0,v.skew,1,0,-14-v.layer*3)
  const {len,w,img}=v
  const shine=sat(v.dz/180)*e
  if(shine>.02){
   g.globalCompositeOperation='source-over';g.globalAlpha=.5*shine;g.fillStyle=v.dark
   g.beginPath();g.ellipse(w*.12+shine*13,-len*.43,w*.33,len*.46,v.curl*.58,0,T);g.fill()
  }
  g.globalCompositeOperation='screen';g.globalAlpha=v.alpha
  if(abs(v.curl)<.012)g.drawImage(img,-w/2,-len,w,len)
  else{
   // Map vein textures onto short tangent strips rather than rotating a rigid sprite.
   const n=9,bow=r=>v.curl*len*r*r*(1.48-r*.74)
   for(let i=0;i<n;i++){
    const r=i/n,x=bow(r),d=bow((i+1)/n)-x
    g.save();g.translate(x,-len*r);g.transform(1,0,-d*n/len,1,0,0)
    g.drawImage(img,0,img.height*(n-i-1)/n,img.width,img.height/n,-w/2,-len/n,w,len/n+.44)
    g.restore()
   }
   g.beginPath();g.moveTo(0,0)
   for(let i=1;i<=12;i++){const r=i/12;g.lineTo(bow(r),-len*r)}
   g.globalAlpha=.48*shine;g.strokeStyle=v.light;g.lineWidth=1.1;g.stroke()
  }
  g.restore()
 }
 g.restore()
}
export function atmosphere(g,act,palette,front){
 const {kind,seed,u,axis,energy:e,force}=act
 const scale=kind==='spatter'?2:kind==='burn'?1.4:kind==='ink'?1:.52
 g.save();g.globalCompositeOperation='screen'
 const tint=palette[3],shine=palette[4]
 const count=front?72:152
 for(let i=0;i<count;i++){
  const k=i*23+seed+(front?9723:0),j=rng(k),a=T*rng(k+1),z=rng(k+2)
  const p=sat((u-j*.47)/(.52+.2*z)),life=sin(p*PI)
  if(life<.001)continue
  const noise=field(a,z,u,seed%9)
  let angle=a+(front?1:-1)*p*(kind==='ink'?2.8:1.1)+noise*.16
  let r=55+z*245+p*(front?410:276)*force
  let x=sin(angle)*r,y=-cos(angle)*r
  if(kind==='spatter'){
   x=cos(a)*(.3+p)*510*z;y=sin(a)*(.3+p)*490*z+400*p*(p-.71)
  }else if(kind==='brush'||kind==='loaded'||kind==='roller'||kind==='tear'){
   const q=(u-.5)*1390+(z-.5)*260,m=(j-.5)*990
   x=q*cos(axis)-m*sin(axis);y=q*sin(axis)+m*cos(axis)
   angle=axis
  }else if(kind==='burn'){
   y=520-p*1160;x=sin(a)*440+noise*96
  }
  const d=(front?3.8:1.85)*(.18+z*z)*life*scale
  g.globalAlpha=life*(front?.74:.46)
  g.fillStyle=i%4?shine:tint
  if(kind==='spatter'&&i%6===0){
   const glow=g.createRadialGradient(x-d,y-d,0,x,y,d*3)
   glow.addColorStop(0,shine);glow.addColorStop(.43,tint+'28');glow.addColorStop(.84,tint+'9b');glow.addColorStop(1,tint+'00')
   g.fillStyle=glow;g.fillRect(x-3*d,y-3*d,6*d,6*d)
  }else{
   g.beginPath();g.ellipse(x,y,kind==='brush'?d*14:d,kind==='burn'?d*2.1:d*.65,angle,0,T);g.fill()
  }
 }
 if(front&&kind==='burn'){
  const x=156*cos(T*u),y=240*sin(T*u),r=76+210*e
  const flash=g.createRadialGradient(x,y,0,x,y,r)
  flash.addColorStop(0,'#fff4bf');flash.addColorStop(.23,palette[5]);flash.addColorStop(.62,tint+'4a');flash.addColorStop(1,tint+'00')
  g.globalAlpha=.9*e;g.fillStyle=flash;g.fillRect(x-r,y-r,2*r,2*r)
 }
 g.restore()
}
