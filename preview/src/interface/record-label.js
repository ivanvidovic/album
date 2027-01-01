import {artworkType} from '../modules/type-ink.js'

import {brandLine} from '../modules/brand.js'
// Design in 1,000-unit circles. Rasterize on selection only, never per playback frame.
export const labels=['Heritage','Catalog','Imprint','Split','Orbit']
const ink='#241e19',cream='#f5edda',gold='#dfa332',tau=2*Math.PI
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const rgb=v=>'rgb('+v.map(Math.round).join(' ')+')'
const mix=(a,b,t)=>a.map((x,i)=>x*(1-t)+b[i]*t)
const single=s=>String(s||'').normalize('NFC').replace(/\s+/g,' ').trim().slice(0,400)
export function cleanTitle(s){
 return single(s).replace(/(?:\s+[·|•_–-]\s*|\s*\()(?:rehearsal|demo|untimed|practice|draft|restored|copy)(?:\s+\d+)?\)?$/i,'').trim()||'Untitled'
}
const luma=([r,g,b])=>.2126*r+.7152*g+.0722*b
function swatch(image){
 if(!image)return [223,163,50]
 const c=canvas(32).getContext('2d'),pool=new Map()
 try{c.drawImage(image,0,0,32,32)}catch{return [223,163,50]}
 const d=c.getImageData(0,0,32,32).data
 for(let i=0;i<d.length;i+=4){
  if(d[i+3]<160)continue
  const a=[d[i],d[i+1],d[i+2]],key=a.map(x=>x>>5).join()
  const v=pool.get(key)||{sum:[0,0,0],weight:0,n:0}
  v.n++;v.sum=v.sum.map((x,j)=>x+a[j])
  v.weight+=4+Math.max(...a)-Math.min(...a)
  pool.set(key,v)
 }
 const v=[...pool.values()].sort((a,b)=>b.weight-a.weight)[0]
 return v?v.sum.map(x=>x/v.n):[223,163,50]
}
export function palette(image){
 const a=swatch(image),light=luma(a),accent=light<94?mix(a,[245,225,182],.36):light>213?mix(a,[134,96,42],.25):a
 const shade=mix([20,19,19],a,.06)
 return {key:rgb(accent),dark:rgb(shade),onKey:luma(accent)<132?cream:rgb(shade),paper:rgb(mix([249,244,231],accent,.09))}
}
const parts=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
const glyphs=s=>parts?Array.from(parts.segment(s),x=>x.segment):Array.from(s)
function fitEnd(text,limit,measure){
 const a=glyphs(text)
 if(measure(text)<=limit)return text
 let lo=0,hi=a.length
 while(hi>lo){const n=Math.ceil((lo+hi)/2);if(measure(a.slice(0,n).join('')+'…')<=limit)lo=n;else hi=n-1}
 return a.slice(0,lo).join('').trimEnd()+'…'
}
export function fitLines(text,width,size,min,lines,measure){
 const value=single(text),words=value.split(' ')
 for(let px=size;px>=min;px-=1){
  const m=s=>measure(s,px)
  if(m(value)<=width)return {px,rows:[value]}
  if(lines<2||words.length<2||px>Math.min(size*.9,64))continue
  let best=null,diff=Infinity
  for(let i=1;i<words.length;i++){
   const a=words.slice(0,i).join(' '),b=words.slice(i).join(' '),x=m(a)
   if(x>width)break
   const y=m(b)
   if(y<=width&&Math.abs(x-y)<diff){diff=Math.abs(x-y);best=[a,b]}
  }
  if(best)return {px,rows:best}
 }
 const m=s=>measure(s,min)
 if(lines===1)return {px:min,rows:[fitEnd(value,width,m)]}
 const a=glyphs(value)
 let i=1
 while(i<a.length&&m(a.slice(0,i+1).join(''))<=width)i++
 const first=a.slice(0,i).join(''),space=first.lastIndexOf(' ')
 if(space>i*.52)i=glyphs(first.slice(0,space)).length
 return {px:min,rows:[a.slice(0,i).join('').trim(),fitEnd(a.slice(i).join('').trim(),width,m)]}
}
// The paper and its emblem are independent assets.
const seals=new WeakMap()
function plate(image){
 if(seals.has(image))return seals.get(image)
 const out=canvas(62),c=out.getContext('2d')
 if(image.seal)c.drawImage(image.seal,-3,-3)
 else c.drawImage(image,-1807,-47)
 const patch=c.getImageData(0,0,62,62),p=patch.data
 for(let i=0;i<p.length;i+=4){
  p[i+3]=Math.max(0,Math.min(255,(186-p[i])*2.2));p[i]=36;p[i+1]=30;p[i+2]=25
 }
 c.putImageData(patch,0,0);seals.set(image,out);return out
}
let stock
function paper(c){
 if(!stock){
  stock=canvas(180)
  const q=stock.getContext('2d'),data=q.createImageData(180,180)
  let s=68425
  for(let i=0;i<data.data.length;i+=4){
   s=s*16807%2147483647
   data.data[i]=data.data[i+1]=data.data[i+2]=s%2?255:0
   data.data[i+3]=s%451===0?48:s%13
  }
  q.putImageData(data,0,0)
 }
 c.fillStyle=c.createPattern(stock,'repeat');c.fillRect(-500,-500,1000,1000)
}
export function renderLabel({typeStyle,style='Heritage',title,artist,duration,colors,art,custom},size=960){
 const el=canvas(size),c=el.getContext('2d')
 c.scale(size/1000,size/1000);c.translate(500,500)
 const {key=gold,dark=ink,onKey=ink,paper:base=cream}=colors||{}
 const name=cleanTitle(title),by=name.toUpperCase()===single(artist).toUpperCase()?'':single(artist).toUpperCase()
 const seconds=Math.round(duration||0),time=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):''
 const mono='400 @px DM,monospace',bold='800 @px Albert,Arial,sans-serif',serif='700 @px Asul,Georgia,serif'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function circle(x,y,r,color,stroke=0){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function text(value,x,y,band,px,color,font=bold,spacing=0,lines=1,floor=25){
  if(!value)return
  c.save();c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
  const fontAt=n=>{c.font=font.replace('@',n);c.letterSpacing=spacing+'px'}
  const {px:n,rows}=fitLines(value,band,px,Math.min(px,floor),lines,(s,k)=>{fontAt(k);return c.measureText(s).width})
  fontAt(n)
  rows.forEach((line,i)=>artworkType(c,typeStyle,line,x,y+(i-(rows.length-1)/2)*n*1.04,band))
  c.restore()
 }
 function arc(value,r,px,color,font,tracking,bottom=false,span=2.35){
  if(!value)return
  c.save();c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
  let chars=glyphs(value),w
  function measure(){
   c.font=font.replace('@',px);w=chars.map(ch=>c.measureText(ch).width+tracking)
   return w.reduce((a,b)=>a+b,0)
  }
  while(measure()>r*span&&tracking>1)tracking--
  while(measure()>r*span&&px>26)px--
  if(measure()>r*span){
   while(w.length&&w.reduce((a,b)=>a+b,0)>r*span-px*1.35){chars.pop();w.pop()}
   chars.push('…')
  }
  let pos=-measure()/2
  chars.forEach((ch,i)=>{
   c.save();c.rotate((bottom?-1:1)*(pos+w[i]*.5)/r);artworkType(c,typeStyle,ch,0,bottom?r:-r);c.restore();pos+=w[i]
  })
  c.restore()
 }
 function speed(x,y,px,color){
  text('33',x-.36*px,y,1.23*px,px,color,mono)
  text('1',x+.47*px,y-.20*px,.45*px,.54*px,color,mono)
  text('3',x+1.02*px,y+.2*px,.45*px,.54*px,color,mono)
  c.save();c.translate(x+.74*px,y);c.rotate(.46);rect(-1,-.45*px,2,.9*px,color);c.restore()
 }
 const data=[time,'STEREO'].filter(Boolean).join('   ·   ')
 const heritage=style==='Heritage'
 rect(-500,-500,1000,1000,heritage?key:base)
 if(custom){
  const k=1000/Math.min(custom.width,custom.height),w=custom.width*k,h=custom.height*k
  c.drawImage(custom,-w/2,-h/2,w,h)
  return el
 }
 if(heritage){
  circle(0,0,465,onKey,3);circle(0,0,453,onKey,1.5)
  arc(by,371,64,onKey,art&&by==='DUSTIN KENSRUE'?'400 @px LowdragNarrow':serif,7,false,2.58)
  for(const x of [-388,388])circle(x,-129,6,onKey)
  if(art&&onKey!==cream) c.drawImage(plate(art),-84,-278,168,168)
  else for(let i=0;i<20;i++){c.save();c.translate(0,-197);c.rotate(tau*i/20);rect(-3,29,6,55,onKey);c.restore()}
  circle(0,0,78,onKey,2);circle(0,0,91,onKey,1.4)
  for(const x of [-264,264]){
   for(const y of [-44,44])rect(x-95,y,190,2,onKey)
   if(x<0)text('SIDE A',x,1,186,38,onKey,mono,2);else speed(x,1,43,onKey)
  }
  if(art&&/^american fable$/i.test(name)&&onKey!==cream){
   c.save();c.translate(-235,133);c.scale(1.76,1.76)
   for(const line of art.fableTitle||[])brandLine(c,{...line,x:line.x-1599,y:line.y-947,ink:onKey},typeStyle)
   c.restore()
  }
  else text(name,0,204,600,74,onKey,serif,0,2,30)
  arc(data,382,29,onKey,mono,4,true)
 }else if(style==='Catalog'){
  circle(0,0,459,dark,2)
  text(name,0,-245,568,78,dark,bold,-1,2,30)
  rect(-350,-141,700,5,dark);rect(-350,135,700,5,dark)
  rect(-350,-125,230,245,key)
  text('A',-235,2,196,208,onKey,bold)
  speed(235,-31,53,dark)
  text('STEREO',235,41,202,31,dark,mono,2)
  circle(0,0,62,dark,2)
  text(by,0,214,592,42,dark,bold,1,2)
  text(time,0,330,310,32,dark,mono,3)
 }else if(style==='Imprint'){
  rect(-500,-500,1000,1000,dark)
  for(let i=0;i<29;i++){
   c.save();c.rotate((i-14)*.099);rect(-9,-429,18,270+(i%2)*34,key);c.restore()
  }
  circle(0,0,97,base,2)
  text('A',-322,37,115,53,base,serif);text(time,314,37,164,31,base,mono)
  text(name,0,192,648,82,base,serif,0,2,28)
  arc(by,366,38,base,mono,3,true,2.15)
 }else if(style==='Split'){
  rect(-500,-500,1000,1000,key)
  rect(-500,0,1000,500,dark)
  circle(-230,0,230,dark);circle(230,0,230,key)
  circle(0,0,68,base);circle(0,0,56,dark,2)
  text('A',-233,2,226,183,base,bold);speed(232,0,64,onKey)
  arc(name.toUpperCase(),404,59,onKey,bold,1,false,2.54)
  arc(by,404,44,base,bold,3,true)
  text(time,0,198,211,33,base,mono)
 }else{
  circle(0,0,463,dark,2);circle(0,0,323,dark,2)
  arc(name.toUpperCase(),392,57,dark,bold,2,false,2.55)
  arc(by,393,43,dark,mono,4,true,2.42)
  for(const x of [-394,394])circle(x,0,14,dark)
  circle(0,0,290,key)
  c.save();c.rotate(-.64)
  for(let i=0;i<10;i++){
   c.beginPath();c.ellipse(0,0,280-i*10,89+i*19,0,0,tau);c.lineWidth=4;c.strokeStyle=onKey;c.stroke()
  }
  c.restore()
  circle(0,0,67,dark);circle(0,0,57,base)
 }
 paper(c)
 return el
}

export function recordPress({owner,session,apply,read,write,sleeve}){
 const cache=new WeakMap()
 function entry(a){
  const active=a.id===owner(),project=active?session():null
  const art=active?sleeve():null
  const title=cleanTitle(a.title),heritage=/^american fable$/i.test(title)
  if(a.example&&!a.image)a.image=a.proof(256)
  const source=a.example?a.image:active?(art?.cover||art?.sun||null):(a.image?.width?a.image:null)
  let e=cache.get(a)
  // Inside one Records session the departing record keeps its actual
  // label, including uploaded art. It can slide back in without repainting.
  if(e?.visited&&!active){e.active=false;return e}
  if(e?.visited&&active&&e.source===source&&e.title===title){e.active=true;return e}
  if(e&&e.source===source&&e.title===title&&(e.active===active||
    (a.example&&active&&!project.recordLabel&&!e.asset))){
   e.active=active;e.visited||=active;return e
  }
  const preset=heritage?'Heritage':labels[Array.from(title).reduce((x,c)=>31*x+c.codePointAt(0)>>>0,0)%labels.length]
  e={source,active,visited:active,typeStyle:project?.settings?.styleTitle?{...project.settings}:null,title,artist:a.by,style:project?.recordLabel?.style||preset,
    inks:project?.recordLabel?.colors,colors:palette(heritage&&!art?.cover?art?.sun:source),art:heritage?art?.paper:null,
    custom:null,asset:project?.recordLabel?.asset,tiles:new Map()}
  Object.assign(e.colors,e.inks)
  cache.set(a,e)
  return e
 }
 function paint(a,duration,style,size){
  const e=entry(a)
  if(!style)style=e.style
  const id=[style,duration,size].join('-')
  if(e.tiles.has(id))return e.tiles.get(id)
  const img=renderLabel({...e,duration,style,custom:style==='Custom'?e.custom:null},size)
  if(e.tiles.size>=10)e.tiles.delete(e.tiles.keys().next().value)
  e.tiles.set(id,img);return img
 }
 function choose(a,style){
  const e=entry(a)
  if(!e.active||!(labels.includes(style)||style==='Custom'&&e.asset))return
  e.style=style;apply({style,...(e.inks?{colors:e.inks}:{}),...(e.asset?{asset:e.asset}:{})})
 }
 async function restore(a){
  const e=entry(a)
  if(!e.asset||e.custom||e.pending)return e.pending
  e.pending=(async()=>{
   const f=await read(e.asset)
   if(!f)throw Error('The saved label is missing. Import the image again.')
   e.custom=await createImageBitmap(f);e.tiles.clear()
   return true
  })()
  try{return await e.pending}finally{e.pending=null}
 }
 async function upload(a,file){
  if(!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error('Choose a PNG, JPEG or WebP image.')
  const e=entry(a),img=await createImageBitmap(file)
  const n=Math.min(1536,img.width,img.height),plate=canvas(n)
  const k=n/Math.min(img.width,img.height),w=k*img.width,h=k*img.height
  plate.getContext('2d').drawImage(img,(n-w)/2,(n-h)/2,w,h);img.close()
  const b=await new Promise(resolve=>plate.toBlob(resolve,'image/png'))
  if(!b)throw Error('Could not decode this image.')
  const asset=await write(b)
  if(owner()!==a.id||entry(a)!==e)return false
  e.asset=asset;e.custom?.close?.();e.custom=plate;e.tiles.clear();choose(a,'Custom')
  return true
 }
 return {labels,entry,paint,choose,restore,upload}
}
