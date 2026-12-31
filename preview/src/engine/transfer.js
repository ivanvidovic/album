import {boundary} from './boundary.js';
import {tearMap,tearTile} from './tear.js';
import {projectTurn} from './turn.js';
import {heading,isPaint} from './direction.js';
import {paintMap,paintTile,adoptStamp} from './paint.js';
import {organicMap,organicTile,paper} from './organic.js';
import {canvas,hash,clamp,panelChanges} from './scene.js';
import {techniques,known,strength,shapeSeed,isImprint,tearMix} from './techniques.js';
import {separate,impression} from './imprint.js';
export {techniques};
// The same six panel lags as the approved moving proof.
const lag=[.09,.16,.045,0,.12,.065];
export const spanDefault=32;
const sheet={x:440,y:400,w:1040,h:448};
const fields=new Map();
function stock(seed){
 const table=new Float32Array(256*256);
 for(let i=0;i<table.length;i++)table[i]=hash(i+seed)/4294967296-.5;
 return function n(x,y){
  const a=Math.floor(x),b=Math.floor(y),i=(a+256*b)&65535;
  const t=x-a,u=y-b,s=t*t*(3-2*t),v=u*u*(3-2*u);
  return (table[i]*(1-s)+table[(i+1)&65535]*s)*(1-v)+(table[(i+256)&65535]*(1-s)+table[(i+257)&65535]*s)*v
 }
}
// First-arrival time measured on a porous sheet. Fronts start at separate
// deposits and follow the local grain. The two sweeps propagate diagonally too.
function wet(seed,n,A,W,H){
 const area=W*H,full=W===sheet.w&&H===sheet.h;
 const resistance=new Float32Array(area);
 A.fill(1e7);
 const count=full?11:Math.max(3,Math.round(11*area/(sheet.w*sheet.h)));
 for(let i=0;i<count;i++){
  const x=full?55+hash(seed+i*7)%921:Math.floor(W*.10)+hash(seed+i*7)%Math.max(1,Math.floor(W*.8));
  const y=full?52+hash(seed+i*19+1)%335:Math.floor(H*.14)+hash(seed+i*19+1)%Math.max(1,Math.floor(H*.72));
  A[y*W+x]=i===0?0:8+hash(seed+i*5+2)%100
 }
 for(let i=0,y=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const r=1+.88*n(x/58,y/61)+.88*n(x/15,y/17)+.68*n(x/5,y/4)+.34*n(x/3.5,y/2.3);
  resistance[i]=Math.max(.19,r*r)
 }
 for(let k=0;k<3;k++){
  for(let i=0;i<area;i++){
   const c=resistance[i],x=i%W;
   if(x)A[i]=Math.min(A[i],A[i-1]+c);
   if(i>=W)A[i]=Math.min(A[i],A[i-W]+c,(x?A[i-W-1]:1e7)+1.41*c,(x<W-1?A[i-W+1]:1e7)+1.41*c)
  }
  for(let i=area-1;i>=0;i--){
   const c=resistance[i],x=i%W;
   if(x<W-1)A[i]=Math.min(A[i],A[i+1]+c);
   if(i<area-W)A[i]=Math.min(A[i],A[i+W]+c,(x?A[i+W-1]:1e7)+1.41*c,(x<W-1?A[i+W+1]:1e7)+1.41*c)
  }
 }
 // Smooth capillary travel before thresholding. Per-pixel randomness in
 // arrival time used to break a continuous meniscus into isolated dots.
 const scratch=resistance;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,j=y*W;
  scratch[i]=(6*A[i]+4*(A[x?i-1:i]+A[x<W-1?i+1:i])+A[Math.max(j,i-2)]+A[Math.min(j+W-1,i+2)])/16
 }
 for(let i=0,y=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const a=y?i-W:i,b=y<H-1?i+W:i;
  A[i]=(6*scratch[i]+4*(scratch[a]+scratch[b])+scratch[y>1?a-W:a]+scratch[y<H-2?b+W:b])/16
 }
}
// The gradient converts arrival time to local distance in plate pixels.
// Thus a slow patch in the paper cannot get a thick, jagged outline.
function inkField(age,W,H){
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<age.length;i++){lo=Math.min(lo,age[i]);hi=Math.max(hi,age[i])}
 const bins=new Uint32Array(16384),m=(bins.length-1)/Math.max(hi-lo,.0001);
 for(let i=0;i<age.length;i++)bins[Math.floor((age[i]-lo)*m)]++;
 const curve=new Float32Array(4097),width=new Float32Array(age.length);
 let sum=0;
 for(let k=0,j=0;k<curve.length;k++){
  const target=age.length*k/4096;
  while(j<bins.length-1&&sum+bins[j]<target)sum+=bins[j++];
  curve[k]=lo+(j+(target-sum)/Math.max(1,bins[j]))/m
 }
 for(let i=0,y=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const dx=(age[x<W-1?i+1:i]-age[x?i-1:i])*.5;
  const dy=(age[y<H-1?i+W:i]-age[y?i-W:i])*.5;
  width[i]=Math.max(.22,Math.sqrt(dx*dx+dy*dy))
 }
 return {wet:age,width,curve}
}
// A narrow pool on the wet side, thinner capillary wash in front.
// Use the two emulsion colours and the stock rather than a flat outline.
const wash=new Float32Array(1025),pool=new Float32Array(1025);
for(let i=0;i<=1024;i++){
 const d=i/64-8,t=clamp(.5-d/4.2,0,1);
 wash[i]=t*t*(3-2*t);
 pool[i]=.31*Math.exp(-(((d+.52)/1.34)**2))+.12*Math.exp(-(((d-.15)/3.75)**2))
}
export function printInk(field,box,jobs,p,amount){
 const {wet,width,curve,paper}=field;
 const pos=p*4096,j0=Math.min(4095,Math.floor(pos)),gate=curve[j0]+(curve[j0+1]-curve[j0])*(pos-j0);
 const size=(amount===50?1:.08+amount/54.35)*Math.min(1,Math.min(p,1-p)*45),reach=size*8;
 for(const {tile,left,top,old,next} of jobs){
  const {ctx,frame,w,h,dest}=tile,rgba=frame.data;
  for(let y=0,i=0;y<h;y++){
   let j=(top-box.y+y)*box.w+left-box.x;
   const row=((y+top)&511)*512;
   for(let x=0;x<w;x++,i++,j++){
    const d=wet[j]-gate,scale=width[j];
    if(!p||d>=reach*scale){dest[i]=old[i];continue}
    if(d<=-reach*scale){dest[i]=next[i];continue}
    const a=old[i],b=next[i];
    if(!(a|b)){dest[i]=0;continue}
    const grain=paper?(paper[row+((left+x)&511)]-128)/255:0;
    const k=clamp(Math.round(512+64*(d/(size*scale)+grain*.56)),0,1024);
    const mix=wash[k],wetness=pool[k]*(1+.35*grain)*Math.min(1.55,size);
    // Premultiplied interpolation preserves the exact cutout at both ends.
    const before=(a>>>24)*(1-mix),after=(b>>>24)*mix,alpha=before+after;
    if(!alpha){dest[i]=0;continue}
    const r=before/alpha,s=after/alpha,o=i*4;
    rgba[o]=((a&255)*r+(b&255)*s)*(1-.84*wetness)+4*wetness;
    rgba[o+1]=((a>>>8&255)*r+(b>>>8&255)*s)*(1-.98*wetness)+2*wetness;
    rgba[o+2]=((a>>>16&255)*r+(b>>>16&255)*s)*(1-wetness)+2*wetness;
    rgba[o+3]=alpha
   }
  }
  ctx?.putImageData(frame,0,0)
 }
}
function remember(key,map){
 adoptStamp(map);fields.delete(key);
 if(map.layers||map.tear){
  const old=[...fields].filter(([,v])=>v.layers||v.tear);
  if(old.length>=2)fields.delete(old[0][0])
 }
 if(fields.size>=6)fields.delete(fields.keys().next().value);
 fields.set(key,map);return map
}
// Cache tear, ink and print geometry independently of parameters sampled at draw time.
const geometry=(kind,amount)=>kind==='tear'||kind==='ink'||isImprint(kind)?0:amount;
const fieldKey=(kind,seed,mask,values,angle,sy,amount,prior)=>[kind,seed,mask,values.join('.'),angle??'old',angle==null&&!isImprint(kind)&&kind!=='tear'?1:sy,geometry(kind,amount),isImprint(kind)?prior.join('.'):''].join('/');
function bounds(jobs,slots){
 if(jobs.length===slots)return sheet;
 let x=Infinity,y=Infinity,right=0,bottom=0;
 for(const {left,top,tile:{w,h}} of jobs){
  x=Math.min(x,left);y=Math.min(y,top);right=Math.max(right,left+w);bottom=Math.max(bottom,top+h)
 }
 return {x,y,w:right-x,h:bottom-y}
}
// Both eager and on-demand paths use this exact computation. The worker
// samples the changed artwork locally for Print, Etch and Burn.
export function bakeField(type,seed,box,jobs,fibers,angle=null,sy=1,amount=strength({cut:type})){
 if(type==='tear')return tearMap(seed,box,fibers,sy,jobs);
 if(isImprint(type))return {layers:jobs.map(j=>separate(j,type,seed,fibers,sy))};
 if(isPaint(type))return paintMap(type,seed,type==='brush'?stock(seed):null,box,jobs,fibers,angle,sy,amount);
 const {w:W,h:H}=box,area=W*H;
 const n=stock(seed),age=new Float32Array(area);
 if(['peel','spatter'].includes(type)){
  return organicMap(type,seed,n,age,W,H,null,jobs,box,amount)
 }
 if(type==='ink'){wet(seed,n,age,W,H);return inkField(age,W,H)}
 else for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  if(type==='pixel'){
   const xx=amount*Math.floor(x/amount),yy=amount*Math.floor(y/amount);
   age[i]=xx/W*.59+.29*hash(xx+440+1013*(400+yy)+seed)/4294967296+.12*(.5+.5*Math.sin((yy+400)*.06+(xx+440)*.03))
  }
 }
 // Equal area progression prevents long empty tails as the last drop settles.
 const bins=new Int32Array(2048);let lo=Infinity,hi=-Infinity;
 for(let i=0;i<area;i++){lo=Math.min(lo,age[i]);hi=Math.max(hi,age[i])}
 const m=2047/(hi-lo);for(let i=0;i<area;i++)bins[Math.floor((age[i]-lo)*m)]++;
 for(let i=1;i<bins.length;i++)bins[i]+=bins[i-1];
 const out=new Uint16Array(area);
 for(let i=0;i<area;i++)out[i]=Math.round(bins[Math.floor((age[i]-lo)*m)]*65535/area);
 return out
}
let worker,pending=false,unavailable=false;
const defer=fn=>globalThis.requestIdleCallback?requestIdleCallback(fn,{timeout:85}):setTimeout(fn,0);
export function warmTransition(scene,prev,q,changed,sy=1){
 if(pending||unavailable||!q||q.cut==='cut'||q.cut==='step'||!known(q.cut))return;
 const values=q.values,mask=changed??panelChanges(prev.values,values,scene.panelIds);
 if(!mask)return;
 const kind=q.cut,seed=shapeSeed(q),angle=heading(q),amount=strength(q),prior=prev.values.slice();
 const key=fieldKey(kind,seed,mask,values,angle,sy,amount,prior);
 if(fields.has(key))return;
 pending=true;
 // Snapshot before yielding. A live edit can replace the next look or seed.
 const after=values.slice(),jobs=[],weighted=isPaint(kind)||kind==='spatter'||kind==='tear';
 const fail=()=>{worker?.terminate();worker=null;pending=false;unavailable=true};
 let i=0;
 function prepare(deadline){
  if(fields.has(key)){pending=false;return}
  try{
   while(i<after.length){
    const id=i++;
    if(!(mask&(1<<id)))continue;
    const plate=scene.plate(id,after[id]),[left,top]=plate.xy;
    const job={i:id,tile:{w:plate.v.width,h:plate.v.height},left,top,alpha:weighted?plate.a:null};
    if(isImprint(kind)){job.prior=scene.plate(id,prior[id]).pixels;job.target=plate.pixels}
    jobs.push(job);
    if(i<after.length&&(!deadline||deadline.timeRemaining()<4)){defer(prepare);return}
   }
   if(!worker){
    worker=new Worker(new URL('./field-worker.js',import.meta.url),{type:'module'});
    worker.onerror=worker.onmessageerror=fail;
    worker.onmessage=({data:{key,map}})=>{
     pending=false;
     if(!fields.has(key))remember(key,map)
    }
   }
   const fibers=isPaint(kind)||isImprint(kind)||kind==='tear'?paper(scene.art):null;
   worker.postMessage({key,kind,seed,jobs,box:bounds(jobs,after.length),fibers,angle,sy,amount})
  }catch{fail()}
 }
 defer(prepare)
}
// Only the slots that change get a buffer. Keep each fragment in its
// original stack position so ink never coats a piece lying over the reveal.
const impressions=new WeakMap();
export function transfer(scene,sy=1){
 const scratch=[],patches=[];
 let signature='',shape='',jobs=[],field,box;
 const owner={};
 function prepare(a,b,kind,seed,mask,angle,amount){
  jobs=[];patches.length=0;
  for(let i=0;i<b.length;i++){
   if(!(mask&(1<<i)))continue;
   const prior=scene.plate(i,a[i]),next=scene.plate(i,b[i]);
   const [left,top]=next.xy,w=next.v.width,h=next.v.height;
   let tile=scratch[i];
   if(!tile||tile.w!==w||tile.h!==h){
    // Keep the write-only handoff on the regular canvas path. A readback
    // hint here changes how Chromium resamples a patch during export.
    const c=canvas(w,h),ctx=c.getContext('2d'),frame=ctx.createImageData(w,h);
    tile=scratch[i]={c,ctx,frame,w,h,dest:new Uint32Array(frame.data.buffer)};
    impressions.set(c,tile.dest)
   }
   patches[i]=tile.c;
   jobs.push({i,tile,left,top,prior:prior.pixels,target:next.pixels,alpha:next.a});
  }
  // Retain the original wide sheet and ink flow for entire-look swaps.
  box=bounds(jobs,b.length);
  const key=fieldKey(kind,seed,mask,b,angle,sy,amount,a);
  field=remember(key,fields.get(key)??bakeField(kind,seed,box,jobs,isPaint(kind)||isImprint(kind)||kind==='tear'?paper(scene.art):null,angle,sy,amount));
  if(field.layers)jobs.forEach((job,j)=>{job.show=impression(field.layers[j],job,kind)});
  if(field.lip||field.wet)field.paper=paper(scene.art)
 }
 return (before,after,kind,seed,progress,changes=panelChanges(before,after,scene.panelIds),from,to,angle=null,live=false,amount=strength({cut:kind}),form=50)=>{
  if(!changes||progress>=1||kind==='cut'||kind==='step'||!known(kind))return null;
  const plate=[scene.photos?.revision,before.join('.'),after.join('.'),kind,seed,changes,geometry(kind,amount)].join('/');
  const key=plate+'/'+(angle??'old');
  if(key!==signature){
   let staged=false;
   if(live&&shape===plate&&angle!=null&&!fields.has(fieldKey(kind,seed,changes,after,angle,sy,amount,before))){
    staged=projectTurn(owner,plate,angle,()=>({
     kind,seed,sy,box,amount,fibers:paper(scene.art),
     jobs:jobs.map(({tile:{w,h},left,top,alpha})=>({tile:{w,h},left,top,alpha}))
    }),(d,map)=>{
     if(shape!==plate)return;
     remember(fieldKey(kind,seed,changes,after,d,sy,amount,before),map);
     field=map;signature=plate+'/'+d
    })
   }
   if(!staged){
    prepare(before,after,kind,seed,changes,angle,amount);signature=key;shape=plate
   }
  }
  // Reuse the live RGBA buffers. No canvas readback or second texture pass.
  for(const job of jobs){
   job.old=impressions.get(from?.[job.i])||job.prior;
   job.next=impressions.get(to?.[job.i])||job.target
  }
  if(field.layers){
   for(const job of jobs)job.show(progress,amount,lag[job.i]??0);
   return patches
  }
  if(field.tear){
   for(const job of jobs)tearTile(field,box,job,progress,amount,form);
   return patches
  }
  if(field.wet){printInk(field,box,jobs,clamp(progress,0,1),amount);return patches}
  if(field.arrival){
   for(const job of jobs){
    if(field.edge)paintTile(field,kind,clamp(progress,0,1),job,box);
    else organicTile(field,kind,clamp(progress,0,1),job,box,seed);
    job.tile.ctx.putImageData(job.tile.frame,0,0)
   }
   return patches
  }
  const threshold=Math.round(65535*clamp(progress,0,1));
  for(const {tile,left,top,old,next} of jobs){
   const {ctx,frame,w,h,dest}=tile;
   for(let y=0,i=0;y<h;y++){
    let j=(top-box.y+y)*box.w+left-box.x;
    for(let x=0;x<w;x++,i++,j++){
     const age=field[j];
     if(age>threshold){dest[i]=old[i];continue}
     dest[i]=next[i];
    }
   }
   ctx.putImageData(frame,0,0)
  }
  return patches
 }
}

// Immersion and Studio Auto can look ahead on the song clock. Only rasterize
// the changed fragments, using the existing transition field and the actual
// placed span. An uncached frame always takes the normal synchronous path.
export function strokeQueue(scene){
 let worker,signature='',until=0,idle,failed=false,from=0
 const frames=new Map(),tiles=[]
 function release(){
  if(!worker)return
  clearTimeout(idle);worker.terminate();worker=null;signature=''
  frames.clear();tiles.length=0
 }
 function fail(){failed=true;release()}
 function read(cues,now,at,total){
  const i=now.mask?now.idx:now.idx+1,q=cues[i],before=cues[i-1]
  if(failed||typeof Worker==='undefined'||!q||!before||!['tear','ink','brush'].includes(q.cut)||q.frame-at>180){
   release();return
  }
  const {start,span}=boundary(cues,i,total),index=at-start+1
  if(span<2||index>=span||!Number.isInteger(index)){release();return}
  const mask=panelChanges(before.values,q.values,scene.panelIds)
  const amount=strength(q),form=tearMix(q)
  const key=fieldKey(q.cut,shapeSeed(q),mask,q.values,heading(q),1,amount,before.values)
  const id=[key,before.values,amount,form,start,span,scene.photos?.revision].join('/')
  if(signature!==id)release()
  const field=fields.get(key)
  if(!worker&&(!mask||!field||!(field.wet||field.edge||field.tear)))return
  try{
   if(!worker){
    worker=new Worker(new URL('./stroke-worker.js',import.meta.url),{type:'module'})
    worker.onerror=worker.onmessageerror=fail
    worker.onmessage=({data:{n,images}})=>{
     if(signature===id&&n>=from)frames.set(n,images)
    }
    const jobs=[]
    for(let j=0;j<q.values.length;j++)if(mask&(1<<j)){
     const prev=scene.plate(j,before.values[j]),next=scene.plate(j,q.values[j])
     const [left,top]=next.xy,w=next.v.width,h=next.v.height
     jobs.push({i:j,left,top,tile:{w,h},old:prev.pixels,next:next.pixels})
     tiles[j]=canvas(w,h)
    }
    signature=id
    worker.postMessage({field,box:bounds(jobs,q.values.length),jobs,amount,form,span,kind:q.cut,paper:field.wet?paper(scene.art):null})
    until=Math.max(0,index)
   }
   clearTimeout(idle);idle=setTimeout(release,650)
   from=Math.max(1,index)
   for(const n of frames.keys())if(n<from)frames.delete(n)
   // Cap pending + ready together. Do not accumulate work after a seek.
   until=Math.max(until,index)
   while(until<Math.min(span-1,from+9))worker.postMessage({n:++until})
   const images=frames.get(index)
   if(!images||!now.mask||now.progress!==index/span)return
   for(const [j,pic] of images)tiles[j].getContext('2d').putImageData(pic,0,0)
   return tiles
  }catch{fail()}
 }
 return {read,release}
}
