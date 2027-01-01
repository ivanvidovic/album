import {hex} from './type-ink.js'
// One isolated ink layer per spoken word. Derive the envelope from the
// transformed face bounds so italic overhang and punctuation remain inside.
let sheet
export function wordMask(g,letters,s,size,ratio,arc){
 const m=g.getTransform(),base=g.font,scale=letters[0].sc
 const pad=(s.knockPad??5)*scale,em=size*scale
 let lo=Infinity,hi=-Infinity,top=-Infinity,bottom=Infinity

 for(const l of letters){
  const {x,y,angle:a,custom:o,v}=l
  l.face=o?.weight?base.replace(/^\d+ /,o.weight+' '):base
  g.font=l.face
  const b=g.measureText(v.c),k=l.sc*(o?.scale||1)
  l.k=k
  const left=-(b.actualBoundingBoxLeft??b.width/2)*ratio*k
  const right=(b.actualBoundingBoxRight??b.width/2)*ratio*k
  const up=Math.max(.72*em,(b.actualBoundingBoxAscent??size)*k)
  const down=Math.max(.07*em,(b.actualBoundingBoxDescent||0)*k)
  for(const dx of [left,right,0])for(const dy of [-up,down]){
   const X=x+dx*Math.cos(a)-dy*Math.sin(a),Y=y+dx*Math.sin(a)+dy*Math.cos(a)
   const d=arc?Math.hypot(X-arc.x,Y-arc.y):-Y
   let u=arc?Math.atan2(X-arc.x,arc.y-Y):X
   if(arc)u+=Math.round((a-u)/(2*Math.PI))*2*Math.PI
   lo=Math.min(lo,u);hi=Math.max(hi,u);top=Math.max(top,d);bottom=Math.min(bottom,d)
  }
 }
 g.font=base
 top+=pad;bottom-=pad
 const edge=arc?pad/Math.max(1,arc.radius):pad
 lo-=edge;hi+=edge
 const path=new Path2D()
 let points=[]
 if(arc){
  bottom=Math.max(.1,bottom)
  path.arc(arc.x,arc.y,top,lo-Math.PI/2,hi-Math.PI/2)
  path.arc(arc.x,arc.y,bottom,hi-Math.PI/2,lo-Math.PI/2,true)
  path.closePath()
  for(const r of [top,bottom]){
   for(let i=0;i<=32;i++){
    const a=lo+(hi-lo)*i/32
    points.push([arc.x+r*Math.sin(a),arc.y-r*Math.cos(a)])
   }
  }
 }else{
  path.rect(lo,-top,hi-lo,top-bottom)
  points=[[lo,-top],[hi,-top],[lo,-bottom],[hi,-bottom]]
 }
 const xs=points.map(([x,y])=>m.a*x+m.c*y+m.e),ys=points.map(([x,y])=>m.b*x+m.d*y+m.f)
 const fringe=3+(arc?Math.ceil(top*((hi-lo)/32)**2*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))/8):0)
 const X=Math.max(0,Math.floor(Math.min(...xs))-fringe),Y=Math.max(0,Math.floor(Math.min(...ys))-fringe)
 const W=Math.min(g.canvas.width,Math.ceil(Math.max(...xs))+fringe)-X,H=Math.min(g.canvas.height,Math.ceil(Math.max(...ys))+fringe)-Y
 if(W<=0||H<=0)return
 const c=sheet??=document.createElement('canvas')
 if(c.width<W)c.width=W
 if(c.height<H)c.height=H
 const ctx=c.getContext('2d')
 ctx.save();ctx.clearRect(0,0,W,H)
 ctx.setTransform(m.a,m.b,m.c,m.d,m.e-X,m.f-Y)
 ctx.fillStyle=hex(s.knockInk>=0?s.knockInk:s.accentInk??0xffaf55)
 ctx.fill(path)
 ctx.globalCompositeOperation='destination-out'
 ctx.textAlign='center';ctx.textBaseline='alphabetic'
 for(const l of letters){
  ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.angle);ctx.scale(l.k*ratio,l.k)
  ctx.font=l.face;ctx.fillText(l.v.c,0,0);ctx.restore()
 }
 ctx.restore()
 g.save();g.resetTransform();g.globalAlpha*=Math.min(1,(s.hitAmount??100)/100)*(s.knockAlpha??100)/100
 g.drawImage(c,0,0,W,H,X,Y,W,H);g.restore()
}
