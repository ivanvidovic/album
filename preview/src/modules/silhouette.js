// Resolve overlapping components with the browser's filled glyph. Trace the
// half-coverage contour in local type coordinates before stroking. All font
// loading, shaping, axes and fallback remain native to the drawing context.
const cache=new Map()
let mask,plate,cost=0
export function clearSilhouettes(){cache.clear();cost=0}
globalThis.document?.fonts?.addEventListener('loadingdone',clearSilhouettes)
function buffer(c,w,h){
 if(!c)c=document.createElement('canvas')
 if(c.width<w)c.width=w
 if(c.height<h)c.height=h
 return c
}
// Join interpolated marching-square edges into closed rings, preserving
// counters. Simplify only within a fraction of a sample to avoid noisy joins.
function trace(data,w,h,scale,left,top){
 const points=new Map(),links=new Map(),path=new Path2D()
 function edge(i,j,k,vertical){
  if(points.has(k))return k
  const t=(127.5-data[i*4+3])/(data[j*4+3]-data[i*4+3])
  points.set(k,[(i%w+.5+(vertical?0:t)-left)/scale,((i/w|0)+.5+(vertical?t:0)-top)/scale])
  return k
 }
 function link(a,b){
  for(const [p,q] of [[a,b],[b,a]]){const l=links.get(p);if(l)l.push(q);else links.set(p,[q])}
 }
 for(let y=0;y<h-1;y++)for(let i=y*w,end=i+w-1;i<end;i++){
  const a=data[4*i+3],b=data[4*i+7],d=data[4*(i+w)+3],c=data[4*(i+w)+7]
  const m=(a>>7)|((b>>7)<<1)|((c>>7)<<2)|((d>>7)<<3)
  if(!m||m===15)continue
  const e=[]
  if((a^b)&128)e.push(edge(i,i+1,i*2,false))
  if((b^c)&128)e.push(edge(i+1,i+1+w,i*2+3,true))
  if((d^c)&128)e.push(edge(i+w,i+w+1,(i+w)*2,false))
  if((a^d)&128)e.push(edge(i,i+w,i*2+1,true))
  if(e.length===4){
   if((m===5)!==(a+b+c+d>=510))e.push(e.shift())
   link(e[2],e[3])
  }
  link(e[0],e[1])
 }
 for(const start of links.keys()){
  let k=start,prev=-1;const ring=[]
  do{
   ring.push(points.get(k));const pair=links.get(k);links.delete(k)
   const next=pair[0]===prev?pair[1]:pair[0];prev=k;k=next
  }while(k!==start&&links.has(k))
  if(ring.length<3)continue
  ring.push(ring[0]);path.moveTo(...ring[0])
  function simplify(i,j){
   const [x,y]=ring[i],dx=ring[j][0]-x,dy=ring[j][1]-y,len=dx*dx+dy*dy
   let best=(.34/scale)**2,at=-1
   for(let m=i+1;m<j;m++){
    const u=ring[m][0]-x,v=ring[m][1]-y,t=len?Math.max(0,Math.min(1,(u*dx+v*dy)/len)):0
    const d=(u-t*dx)**2+(v-t*dy)**2
    if(d>best){best=d;at=m}
   }
   if(at<0)path.lineTo(...ring[j]);else{simplify(i,at);simplify(at,j)}
  }
  simplify(0,ring.length-1);path.closePath()
 }
 return path
}
function silhouette(g,text,em,run){
 const key=JSON.stringify([g.font,g.direction,g.fontKerning,g.letterSpacing,g.textAlign,g.textBaseline,text,em,run])
 const found=cache.get(key)
 if(found){cache.delete(key);cache.set(key,found);return found}
 let m=g.measureText(text),pad=em*.13,l=m.actualBoundingBoxLeft+pad,r=m.actualBoundingBoxRight+pad,t=m.actualBoundingBoxAscent+pad,b=m.actualBoundingBoxDescent+pad
 if(run){
  l=r=t=b=pad
  for(const [ch,a,d1,c,d,x,y] of run){
   const box=g.measureText(ch)
   for(const u of [-box.actualBoundingBoxLeft,box.actualBoundingBoxRight])for(const v of [-box.actualBoundingBoxAscent,box.actualBoundingBoxDescent]){
    const X=x+a*u+c*v,Y=y+d1*u+d*v
    l=Math.max(l,pad-X);r=Math.max(r,pad+X);t=Math.max(t,pad-Y);b=Math.max(b,pad+Y)
   }
  }
 }
 if(!(l+r>0&&t+b>0))return
 const scale=Math.min(448/em,4090/(l+r),2038/(t+b))
 const left=Math.ceil(l*scale)+4,top=Math.ceil(t*scale)+4
 const w=left+Math.ceil(r*scale)+4,h=top+Math.ceil(b*scale)+4
 mask=buffer(mask,w,h)
 const c=mask.getContext('2d',{willReadFrequently:true})
 c.resetTransform();c.clearRect(0,0,w,h)
 c.font=g.font;c.textAlign=g.textAlign;c.textBaseline=g.textBaseline;c.direction=g.direction
 if(g.fontKerning)c.fontKerning=g.fontKerning
 if(g.letterSpacing)c.letterSpacing=g.letterSpacing
 c.setTransform(scale,0,0,scale,left,top)
 if(run)for(const [ch,...matrix] of run){
  c.save();c.transform(...matrix);c.fillText(ch,0,0);c.restore()
 }else c.fillText(text,0,0)
 const path=trace(c.getImageData(0,0,w,h).data,w,h,scale,left,top)
 const entry={path,l,r,t,b,cost:w*h}
 cost+=entry.cost;cache.set(key,entry)
 while(cache.size>512||cost>60000000){const id=cache.keys().next().value;cost-=cache.get(id).cost;cache.delete(id)}
 return entry
}
export function border(g,text,width,side,color,opacity,join,em,run){
 if(!opacity||!width||!String(text).trim())return
 const shape=silhouette(g,text,em,run)
 if(!shape)return
 const {path,l,r,t,b}=shape
 function stroke(c){
  c.lineJoin=['round','bevel','miter'][join]||'round';c.miterLimit=3
  c.lineWidth=side===1?width:2*width;c.strokeStyle=color;c.stroke(path)
 }
 g.save();g.globalAlpha*=opacity
 if(side===1)stroke(g)
 else if(side===0){g.clip(path,'evenodd');stroke(g)}
 else{
  // Punch the face out on an isolated plate. Never erase the scene.
  const m=g.getTransform(),pad=3*width+2
  const k=Math.min(Math.max(3,Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)),4092/(l+r+2*pad),2044/(t+b+2*pad))
  const x=Math.ceil((l+pad)*k),y=Math.ceil((t+pad)*k),w=x+Math.ceil((r+pad)*k),h=y+Math.ceil((b+pad)*k)
  plate=buffer(plate,w,h)
  const c=plate.getContext('2d')
  c.save();c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,x,y)
  stroke(c);c.globalCompositeOperation='destination-out';c.fill(path,'evenodd');c.restore()
  g.drawImage(plate,0,0,w,h,-x/k,-y/k,w/k,h/k)
 }
 g.restore()
}
