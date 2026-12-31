// Geometry in print units. The caller supplies two live drawings and its own
// inks. A single rasterization of each drawing keeps complex masks inexpensive.
import {hash,clamp,canvas} from './scene.js'
import {strength,shapeSeed,tearMix} from './techniques.js'
import {bearing} from './direction.js'
const {cos,sin,PI,hypot,abs,min,max,floor}=Math,turn=2*PI
const pool=new WeakMap()
function plate(g,slot,w=g.canvas.width,h=g.canvas.height){
 let slots=pool.get(g)
 if(!slots)pool.set(g,slots=[])
 const c=slots[slot]??=canvas(w,h)
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const b=c.getContext('2d')
 b.resetTransform();b.clearRect(0,0,w,h)
 return b
}
function dot(path,x,y,r){
 if(r<=0)return
 path.moveTo(x+r,y);path.arc(x,y,r,0,turn);path.closePath()
}
export function printReveal(g,q,p,dim,ink,render){
 const {w,h}=dim,unit=min(w,h)/1000
 const m=g.getTransform(),W=g.canvas.width,H=g.canvas.height
 const b=plate(g,0)
 b.save();b.setTransform(m);render(b);b.restore()
 const seed=shapeSeed(q),rnd=i=>hash(seed+Math.imul(i+147,17737))/4294967296
 const amount=strength(q),power=amount/100
 const t=p*p*(3-2*p),pulse=4*t*(1-t),kind=q.cut
 g.save();g.scale(unit,unit)
 const tr=g.getTransform(),inv=tr.inverse()
 const corners=[[0,0],[W,0],[0,H],[W,H]].map(([x,y])=>inv.transformPoint({x,y}))
 const X=max(w/unit/2,...corners.map(c=>abs(c.x)))+2,Y=max(h/unit/2,...corners.map(c=>abs(c.y)))+2
 const R=hypot(X,Y)+4
 const path=new Path2D()
 function stamp(mask,source=b.canvas,dx=0,dy=0,alpha=1,mode='source-over'){
  g.save();if(mask)g.clip(mask);g.globalAlpha=alpha;g.globalCompositeOperation=mode
  g.resetTransform();g.drawImage(source,dx*tr.a,dy*tr.d,W,H);g.restore()
 }
 function edge(line,color,size,alpha){
  g.save();g.globalCompositeOperation='screen';g.lineWidth=size;g.lineJoin='round';g.strokeStyle=color;g.globalAlpha=alpha*pulse;g.stroke(line);g.restore()
 }
 function fill(mask,color,alpha){
  g.save();g.globalCompositeOperation='screen';g.fillStyle=color;g.globalAlpha=alpha*pulse;g.fill(mask);g.restore()
 }
 const [,base,mid,light,rim,fire]=ink
 if(kind==='pixel'){
  // Quantized clusters radiate from the flower's central disk.
  const d=max(6,amount*2.6),spark=new Path2D(),band=new Path2D()
  for(let j=-Math.ceil(Y/d);j<=Y/d;j++)for(let i=-Math.ceil(X/d);i<=X/d;i++){
   const v=hypot(i+.5,j+.5)*d/R*.78+rnd(i+3119*j)*.22,delta=t-v
   if(delta>0)path.rect(i*d,j*d,d+.25,d+.25)
   if(abs(delta)<.087)band.rect(i*d,j*d,d+.25,d+.25)
   if(abs(delta)<.016)spark.rect(i*d+1,j*d+1,d-2,d-2)
  }
  stamp(path)
  const low=plate(g,1,max(1,Math.round(W/(d*tr.a))),max(1,Math.round(H/(d*tr.d))))
  low.drawImage(b.canvas,0,0,low.canvas.width,low.canvas.height)
  g.save();g.imageSmoothingEnabled=false;stamp(band,low.canvas);g.restore()
  fill(spark,light,.42)
 }else if(kind==='ink'){
  // Capillary lobes follow the incoming flower's petal count.
  for(let i=0;i<=520;i++){
   const a=turn*i/520,k=dim.petals
   const wave=.58*cos(k*a+.7*sin(3*a)+seed)+.24*sin(7*a+3*p)+.12*cos(47*a)+.06*sin(113*a)
   const r=R*t+pulse*((24+power*120)*wave+12*sin(3*a+seed))
   path.lineTo(r*cos(a),r*sin(a))
  }
  path.closePath();stamp(path)
  edge(path,mid,18+power*36,.16);edge(path,light,2.4,.68)
 }else if(kind==='spatter'){
  // Stable spray. Each drop starts as a speck and grows into a wet pool.
  const small=new Path2D(),halos=new Path2D()
  const step=64+power*136
  for(let y=-Math.ceil(Y/step);y<=Y/step;y++)for(let x=-Math.ceil(X/step);x<=X/step;x++){
   const j=(x+7919*y)*11,cx=(x+.7*rnd(j))*step,cy=(y+.7*rnd(j+1))*step
   const birth=.68*rnd(j+2)+.15*min(1,hypot(cx,cy)/R)
   const life=clamp((t-birth)/(.99-birth),0,1)
   if(!life)continue
   const r=step*(.06*Math.sqrt(life)+1.32*life*life)
   dot(path,cx,cy,r)
   if(life<.42)dot(halos,cx,cy,r+2)
   for(let k=0;k<4;k++){
    const a=turn*rnd(j+3+k),d=r*(1.35+rnd(j+4+k))
    dot(small,cx+cos(a)*d,cy+sin(a)*d,1+r*.09)
   }
  }
  stamp(path);edge(halos,light,2,.78);fill(small,fire,.74)
 }else if(kind==='etch'){
  // Engraved curved lines spread apart, then meet to form a continuous plate.
  const d=amount*2.35,angle=-.4+.12*sin(seed),strand=new Path2D()
  g.rotate(angle)
  for(let i=-Math.ceil(R/d)-2;i<=R/d+2;i++){
   const y=i*d,lift=clamp((t-.26*rnd(i))/.74,0,1)
   if(!lift)continue
   const a=sin(y*.004+seed)*64,depth=d*(lift*1.12)
   path.moveTo(-R,y);path.bezierCurveTo(-R*.31,y+a,R*.34,y-a,R,y)
   path.lineTo(R,y+depth);path.bezierCurveTo(R*.34,y-a+depth,-R*.31,y+a+depth,-R,y+depth);path.closePath()
   if(i%3===0){strand.moveTo(-R,y);strand.bezierCurveTo(-R*.31,y+a,R*.34,y-a,R,y)}
  }
  stamp(path);edge(strand,mid,1.35,.55)
 }else if(kind==='print'){
  // Pull three offset impressions through the existing ink. The last settles
  // in register. Tint only printed detail so the dark paper stays dark.
  const o=amount*2.1*pulse
  for(let i=0;i<3;i++){
   const platePass=plate(g,1),u=clamp((t-i*.215)/.57,0,1)
   if(!u)continue
   platePass.drawImage(b.canvas,0,0)
   if(i<2){platePass.globalCompositeOperation='multiply';platePass.fillStyle=i?light:fire;platePass.fillRect(0,0,W,H);platePass.globalCompositeOperation='source-over'}
   const mask=new Path2D()
   dot(mask,0,0,R*u)
   stamp(mask,platePass.canvas,i===2?0:(i?o:-o),i===2?0:(i?-.36:.36)*o,1,i===2?'source-over':'screen')
  }
 }else if(kind==='burn'){
  // A travelling light leak eats through the emulsion from one edge.
  const x=(rnd(5)>.5?1:-1)*X*.84,y=(rnd(8)-.5)*Y
  const radius=hypot(X+abs(x),Y+abs(y))*t
  const heat=.28+power
  for(let i=0;i<=450;i++){
   const a=turn*i/450,r=radius+pulse*heat*(62*sin(4*a+seed)+21*cos(11*a)+12*sin(25*a)+9*rnd(i%450))
   path.lineTo(x+r*cos(a),y+r*sin(a))
  }
  path.closePath();stamp(path)
  const flare=g.createRadialGradient(x,y,max(0,radius-260*heat),x,y,radius+280*heat)
  for(const [at,col] of [[0,base+'00'],[.32,mid+'8a'],[.52,fire+'e0'],[.68,base+'72'],[1,mid+'00']])flare.addColorStop(at,col)
  fill(new Path2D('M-8000 -8000h16000v16000h-16000Z'),flare,.94)
  edge(path,fire,88*heat,.28);edge(path,rim,15*heat,.78);edge(path,'#fffdf2',4,1)
 }else{
  const angle=kind==='tear'?-.21+.4*rnd(7):bearing(q)*PI/180
  const D=abs(cos(angle))*X+abs(sin(angle))*Y
  const L=abs(sin(angle))*X+abs(cos(angle))*Y+4
  g.rotate(angle)
  const front=D*(2*t-1)
  if(kind==='brush'){
   const strands=new Path2D()
   let row=0
   for(let y=-L;y<L;row++){
    const thick=1.4+5*rnd(row),tip=front+pulse*(46*sin(y*.06)+110*(rnd(row+413)-.5))
    const drag=rnd(row+899)<power*.58?pulse*(84+395*rnd(row+700)):0
    path.rect(-D,y,Math.max(0,D+tip-drag),thick+.45)
    if(rnd(row+942)>.45)strands.rect(tip-drag-42,y,48+rnd(row+314)*117,1.4)
    y+=thick
   }
   stamp(path);fill(strands,light,.72)
  }else{
   const line=new Path2D(),chips=new Path2D()
   const pitch=kind==='tear'?3:kind==='loaded'?4:8
   const pieces=tearMix(q)/100
   path.moveTo(-D,-L)
   for(let i=0,y=-L;y<=L+pitch;i++,y+=pitch){
    let x=front
    if(kind==='tear'){
     x+=pulse*(.15+power)*(48*sin(y*.015+seed)+22*sin(y*.057)+11*sin(y*.18)+26*(rnd(i)-.5))
     if(rnd(i+202)<pieces*.22){const d=4+15*rnd(i+191);chips.moveTo(x+8,y);chips.lineTo(x+8+d*2,y-d);chips.lineTo(x+7+d,y+3);chips.closePath()}
    }else if(kind==='loaded'){
     x+=pulse*((26+power*48)*sin(y*.014+seed)+20*cos(y*.057)+6*rnd(i))
     for(let j=0;j<15;j++){
      const dy=(y-L*(2*rnd(j+661)-1))/(5+13*rnd(j+164))
      x+=pulse*(42+150*power)*Math.exp(-dy*dy)*rnd(j+17)
     }
    }else x+=pulse*(3*sin(y*.091)+4*rnd(i))
    line.lineTo(x,y);path.lineTo(x,y)
   }
   path.lineTo(-D,L+pitch);path.closePath();stamp(path)
   if(kind==='tear'){
    edge(line,base,25,.88);edge(line,rim,6,.94);fill(chips,light,.85)
   }else if(kind==='loaded'){
    edge(line,mid,38,.42);edge(line,light,12,.64);edge(line,rim,3,.96)
   }else{
    const nip=new Path2D(),roll=new Path2D(),d=30+power*96
    roll.rect(front-d,-L,d,2*L);nip.rect(front-5,-L,9,2*L)
    fill(roll,mid,.27);fill(nip,rim,.86)
    for(let i=0;i<850;i++)dot(chips,front-rnd(i)*d,L*(2*rnd(i+999)-1),.65+power*2*rnd(i+2200))
    fill(chips,light,.58)
   }
  }
 }
 g.restore()
}
