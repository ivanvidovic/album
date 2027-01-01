// Settings stay absent on legacy projects until an edit. Numeric style fields
// can be linked across outputs by the existing per-property controls.
export const inkDefaults={
 typeFill:-1,typeOpacity:100,keyInk:0xffedc7,keyWidth:0,keyAlpha:100,keySide:1,keyJoin:0,
 highlightMode:-1,accentInk:0xffaf55,fillMethod:0,hitAmount:100,fitMode:0,fitWidth:90,
 fitPad:0,fitWrap:0,fitUniform:0,fitX:50,fitY:75,fitTarget:0,styleTitle:0,
 scrollEase:0,pressEase:0,stepEase:0,karaokeEase:0,holdEase:0,crawlEase:0,
 scrollPower:100,pressPower:100,stepPower:40,holdPower:100,
 holdRate:100,pressRate:100,stepRate:100,karaokeRate:100,scrollRate:100,
}
export function setting(s,key){
 return s[key]??((key==='pressRate'||key==='scrollRate')?s.lyricSpeed??100:inkDefaults[key])
}
export const hex=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
export const curve=(n,x)=>n===1?x*x*(3-2*x):n===2?1-(1-x)**3:n===3?x*x*x:x
// Isolate the outline before clipping so holes stay transparent even on an
// opaque, fully composited background. Rasterise in device pixels.
let surface
function border(g,text,width,side,color,opacity,join,em){
 if(!opacity||!width)return
 g.save();g.lineJoin=['round','bevel','miter'][join]||'round';g.miterLimit=3
 g.strokeStyle=color;g.lineWidth=width*(side===1?1:2);g.globalAlpha*=opacity
 if(side===1){g.strokeText(text,0,0);g.restore();return}
 const m=g.getTransform(),r=Math.max(1,Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))
 const b=g.measureText(text),pad=width*3+2
 const left=Math.ceil(((b.actualBoundingBoxLeft??em)+pad)*r),top=Math.ceil(((b.actualBoundingBoxAscent??em)+pad)*r)
 const w=Math.max(1,left+Math.ceil(((b.actualBoundingBoxRight??em)+pad)*r)),h=Math.max(1,top+Math.ceil(((b.actualBoundingBoxDescent??em)+pad)*r))
 const c=surface??=document.createElement('canvas')
 if(c.width<w)c.width=Math.ceil(w/128)*128
 if(c.height<h)c.height=Math.ceil(h/128)*128
 const ctx=c.getContext('2d')
 ctx.save();ctx.clearRect(0,0,c.width,c.height);ctx.setTransform(r,0,0,r,left,top)
 ctx.font=g.font;ctx.textAlign=g.textAlign;ctx.textBaseline=g.textBaseline
 ctx.strokeStyle=color;ctx.lineJoin=g.lineJoin;ctx.lineWidth=g.lineWidth;ctx.miterLimit=3
 ctx.strokeText(text,0,0);ctx.globalCompositeOperation=side===0?'destination-in':'destination-out'
 ctx.fillStyle='#fff';ctx.fillText(text,0,0);ctx.restore()
 g.drawImage(c,0,0,w,h,-left/r,-top/r,w/r,h/r);g.restore()
}
export function artworkType(g,s,text,x,y,width){
 if(!s?.styleTitle){if(width==null)g.fillText(text,x,y);else g.fillText(text,x,y,width);return}
 g.save();g.translate(x,y)
 if(width)g.scale(Math.min(1,width/Math.max(1,g.measureText(text).width)),1)
 paintGlyph(g,s,{c:text},parseFloat(g.font.match(/[\d.]+px/)?.[0])||60)
 g.restore()
}
export function paintGlyph(g,s,v,em,hit=null,custom=null){
 const mode=hit?.mode||0,on=hit?.on,amount=(s.hitAmount??100)/100
 let body=custom?.color||(s.typeFill>=0?hex(s.typeFill):g.fillStyle),stroke=hex(s.keyInk??0xffedc7)
 const high=hex(s.accentInk??0xffaf55)
 let width=s.keyWidth||0,alpha=(s.typeOpacity??100)/100
 const text=v.c
 const draw=(ink,opacity=1)=>{g.save();g.fillStyle=ink;g.globalAlpha*=opacity;g.fillText(text,0,0);g.restore()}
 if(custom?.scale)g.scale(custom.scale,custom.scale)
 if(mode===2||mode===4)width=width||Math.max(.8,em*.024)
 if(on&&mode===1){
  if(amount<1)draw(body,alpha*(1-amount))
  alpha*=Math.min(1,amount);body=high
 }
 if(on&&mode===4)[body,stroke]=[stroke,body]
 if(on&&mode===3){
  const base=Number(g.font.match(/^(\d+) /)?.[1])||400
  const advance=g.measureText(text).width
  g.font=g.font.replace(/^\d+ /,Math.min(1000,base+Math.round(400*amount))+' ')
  const newWidth=g.measureText(text).width
  if(newWidth)g.scale(advance/newWidth,1)
  if(Math.abs(newWidth-advance)<.01&&amount){g.lineWidth=em*.038*amount;g.strokeStyle=body;g.strokeText(text,0,0)}
 }
 if(on&&mode===7){
  const off=em*.09*amount*(1-hit.phase)
  g.save();g.translate(-off,off*.35);draw(high,.86);g.translate(2*off,0);draw(stroke,.76);g.restore()
 }
 if(on&&mode===8){
  const d=em*.045*amount
  g.save();g.translate(0,d);draw('#fff8dc',.78);g.translate(0,-2*d);draw('#171219',.92);g.restore()
  body=high
 }
 if(mode===2){
  const method=s.fillMethod||0,p=hit.p
  const u=method===4?+on:method===0?+(p>0):method===2?+(p>hit.left):Math.min(1,Math.max(0,(p-hit.left)/hit.frac))
  if(u>0){
   g.save()
   if(u<1){
    const w=v.width,x=w*(u-.5)
    g.beginPath()
    if(method===3){
     g.moveTo(-em*2,-em*2)
     for(let i=-32;i<=16;i++)g.lineTo(x+em*.09*Math.sin(i*.68+u*6)*Math.sin(Math.PI*u),i*em/16)
     g.lineTo(-em*2,em)
    }else g.rect(-em*2,-2*em,2*em+x,3*em)
    g.clip()
   }
   if(on&&amount<1)draw(body,alpha*(1-amount))
   draw(on?high:body,on?alpha*Math.min(1,amount):alpha);g.restore()
  }
 }else if(on&&mode===6){
  // Punch the live word from an isolated solid strip. The artwork
  // beneath it is never erased, even on a transparent output.
  const r=Math.min(6,Math.max(2,Math.hypot(g.getTransform().a,g.getTransform().b)))
  const w=v.width+2,h=em*1.28
  const c=surface??=document.createElement('canvas')
  if(c.width<w*r)c.width=Math.ceil(w*r)
  if(c.height<h*r)c.height=Math.ceil(h*r)
  const b=c.getContext('2d')
  b.save();b.clearRect(0,0,c.width,c.height);b.scale(r,r);b.fillStyle=high;b.fillRect(0,0,w,h)
  b.font=g.font;b.textAlign='center';b.textBaseline='alphabetic';b.globalCompositeOperation='destination-out'
  b.fillText(text,w/2,em);b.restore()
  g.save();g.globalAlpha*=Math.min(1,amount);g.drawImage(c,0,0,w*r,h*r,-w/2,-em,w,h);g.restore()
  width=0
 }else draw(body,alpha)
 if(width)border(g,text,width,s.keySide??1,stroke,(s.keyAlpha??100)/100,s.keyJoin||0,em)
}
