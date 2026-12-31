import {canvas,clamp} from './scene.js';

// Find a low-contrast join through the unused margins of a photographic plate.
// All rows share one connected seam. Only the 36px around it are feathered.
export function wrapSky(image,overlap=208) {
  const w=image.width-overlap,h=image.height, out=canvas(w,h);
  const g=out.getContext('2d');g.drawImage(image,0,0);
  const left=g.getImageData(0,0,overlap,h);
  g.drawImage(image,w,0,overlap,h,0,0,overlap,h);
  const right=g.getImageData(0,0,overlap,h),a=left.data,b=right.data;
  let cost=new Float64Array(overlap),newCost=cost.slice();
  const parent=new Int16Array(h*overlap),lo=21,hi=overlap-22;
  for(let y=0;y<h;y++){
    for(let x=lo;x<=hi;x++){
      let best=x;
      for(let n=Math.max(lo,x-2);n<=Math.min(hi,x+2);n++)
        if(cost[n]+2*Math.abs(x-n)<cost[best]+2*Math.abs(x-best))best=n;
      const j=y*overlap+x, i=j*4;
      newCost[x]=cost[best]+2*Math.abs(x-best)+Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
      parent[j]=best;
    }
    [cost,newCost]=[newCost,cost];
  }
  let center=lo;
  for(let i=lo+1;i<=hi;i++)if(cost[i]<cost[center])center=i;
  for(let y=h-1;y>=0;y--){
    for(let x=0;x<overlap;x++) {
      const u=clamp((x-center+18)/36,0,1),s=u*u*(3-2*u),k=(y*overlap+x)*4;
      for(let i=k;i<k+3;i++)a[i]=Math.round(a[i]*s+b[i]*(1-s));
    }
    center=parent[y*overlap+center];
  }
  g.putImageData(left,0,0);
  // One-pixel gutters allow fractional travel at either edge without transparent seams.
  const strip=canvas(w*2,h);strip.getContext('2d').drawImage(out,0,0);strip.getContext('2d').drawImage(out,w,0);
  return strip;
}

// A moving parcel keeps its original dimensions and colour. Its lifetime
// travels with the emulsion. The temporal neighbours are exactly one wind
// journey apart, regardless of whether that is five pixels or five screens.
// Birth and dispersal follow a multiscale field in photographic coordinates.
function atmosphere(strip,seed){
 const w=strip.width>>1,h=strip.height,stride=w+1020;
 const src=strip.getContext('2d').getImageData(0,0,w,h).data;
 const life=new Uint16Array(stride*h),rgb=new Uint8Array(stride*h*4);
 // Evaluate the coarse noise grids once. Their horizontal periods all
 // divide the photograph exactly, including the overlap at the join.
 function octave(n,m,salt){
  const rows=Math.ceil(h/m)+1,table=new Float32Array(n*rows),v=new Float32Array(w);
  const ix=new Uint16Array(w),jx=new Uint16Array(w);
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   let a=(Math.imul(i,1873319)^Math.imul(j+salt,196613)^541793^Math.imul(seed,16777619));
   a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);
   table[j*n+i]=((a^a>>>16)>>>0)/2147483648-1
  }
  for(let x=0;x<w;x++){
   const u=x*n/w,xx=u|0,d=u-xx;
   ix[x]=xx;jx[x]=(xx+1)%n;v[x]=d*d*(3-2*d)
  }
  const row=new Float32Array(w);
  return y=>{
   const a=y/m,b=a|0,e=a-b,s=e*e*(3-2*e);
   for(let x=0;x<w;x++){
    const p=ix[x]+b*n,q=jx[x]+b*n,f=v[x];
    row[x]=(1-s)*((1-f)*table[p]+f*table[q])+s*((1-f)*table[p+n]+f*table[q+n])
   }
   return row
  }
 }
 const coarse=octave(6,128,9),bank=octave(13,73,71),fold=octave(31,34,114),wisp=octave(74,16,37),fine=octave(151,8,86);
 for(let y=0;y<h;y++){
  const a=coarse(y),b=bank(y),c=fold(y),d=wisp(y),e=fine(y),j=y*stride;
  for(let x=0;x<w;x++){
   const n=.60*a[x]+.34*b[x]+.19*c[x]+.10*d[x]+.05*e[x];
   life[j+x]=Math.round(2047.5*(1+Math.tanh(2.48*n)))
  }
  life.copyWithin(j+w,j,j+stride-w);
  rgb.set(src.subarray(y*w*4,(y+1)*w*4),j*4);
  rgb.copyWithin(4*(j+w),4*j,4*(j+stride-w))
 }
 // Cache a surface per preview density. The sky stays in original photo
 // coordinates so changing density never changes the wind or loop phase.
 const levels=new Map()
 const source={w,h,stride,life,rgb},sample=cloudSampler(source)
 let prev='';
 return function render(phase,distance,left,width,evolution,step,ahead){
  if(!levels.has(step)){
   const c=canvas(Math.ceil(1018/step),Math.ceil(h/step)),ctx=c.getContext('2d',{willReadFrequently:true})
   levels.set(step,{c,ctx,buf:ctx.createImageData(c.width,c.height)})
  }
  const {c,ctx,buf}=levels.get(step)
  const time=phase-Math.floor(phase+.5),signature=time+'/'+distance+'/'+left+'/'+evolution+'/'+step+'/'+width;
  if(signature===prev)return c;
  prev=signature;
  const ready=ahead?.(source,c,time,distance,left,width,evolution,step)
  if(ready)ctx.putImageData(ready,0,0)
  else{
   const end=sample(buf.data,c,time,distance,left,width,evolution,step)
   ctx.putImageData(buf,0,0,0,0,end,c.height)
  }
  return c
 }
}

// Shared photographic sampler. The foreground path is also the exact fallback
// for a seek, a cold cache or a browser without a module worker.
// When two generations nearly coincide, the same photographed edges
// would be printed twice. Spread the residual over the complete journey.
// Do not quantize a short loop, a stationary sky or a partial first lap.
export function skyRegistration(distance,w){
 const laps=Math.round(distance/w),travel=laps*w
 const error=Math.abs(distance-travel)
 if(!laps)return {travel:distance,lock:0}
 const limit=Math.min(52,Math.abs(travel)*.037)
 const a=clamp((error-limit)/(limit*.65),0,1)
 return {travel,lock:1-a*a*(3-2*a)}
}
export function cloudSampler({w,h,stride,life,rgb}){
 const flight=new Int32Array(3),frac=new Float64Array(3),tables=Array.from({length:3},()=>new Float32Array(4096));
 let previous=NaN,registration
 // One photographic sample per pixel on a registered lap. Give each
 // cloud bank its own periodic opacity envelope, preserving evolution
 // across turns without a second displaced contour. At entry it is
 // exactly the original plate. Both the worker and exports use this path.
 const air=new Float32Array(4096)
 function registered(out,c,time,left,end,step,evolution){
  const {lock,travel}=registration
  const a=left-Math.round(time*travel*65536)/65536,b=Math.floor(a),u=a-b,l=1-u
  const start=((b%w)+w)%w+(step>>1),phase=time*2*Math.PI
  const drift=.5-.5*Math.cos(phase),gust=.5+.5*Math.sin(phase)
  for(let i=0;i<4096;i++){
   const n=i/4095
   air[i]=lock*(1-.24*evolution*drift*(gust*n+(1-gust)*(1-n)))
  }
  const keep=1-lock
  for(let j=0;j<c.height;j++){
   const y=Math.min(h-1,j*step+(step>>1)),row=y*stride+start
   const r=16+10*y/h,g=102+52*y/h,d=163+32*y/h
   for(let x=0,i=j*c.width*4,p=row;x<end;x++,p+=step,i+=4){
    const k=4*p,f=air[life[p]]*l+air[life[p+1]]*u,v=lock-f
    out[i]=keep*out[i]+f*(l*rgb[k]+u*rgb[k+4])+v*r
    out[i+1]=keep*out[i+1]+f*(l*rgb[k+1]+u*rgb[k+5])+v*g
    out[i+2]=keep*out[i+2]+f*(l*rgb[k+2]+u*rgb[k+6])+v*d
    out[i+3]=255
   }
  }
  return end
 }
 return (out,c,time,distance,left,width,evolution,step)=>{
  if(previous!==distance){registration=skyRegistration(distance,w);previous=distance}
  const end=Math.min(c.width,Math.ceil(width/step)+1)
  if(registration.lock===1)return registered(out,c,time,left,end,step,evolution)
  // Keep fractional travel, even across multiple circuits. Only wrap the
  // final source coordinate. A three-generation envelope sums to unity
  // for stationary air, so very low winds approach the untouched print.
  for(let k=0;k<3;k++){
   // Use fixed-point subpixels. Floating error at exact half-pixels would
   // otherwise round ties in opposite directions at a generation change.
   const t=time+k-1,a=left-Math.round(t*distance*65536)/65536,b=Math.floor(a),lut=tables[k];
   flight[k]=((b%w)+w)%w;frac[k]=a-b;
   for(let i=0;i<4096;i++){
    const z=clamp((.805-Math.abs(t+(.55-1.1*i/4095)*evolution))/.61,0,1);
    lut[i]=z*z*(3-2*z)
   }
  }
  const [A,B,C]=tables,[u,v,z]=frac;
  for(let j=0;j<c.height;j++){
   const y=Math.min(h-1,j*step+(step>>1)),row=y*stride+(step>>1)
   let a=row+flight[0],b=row+flight[1],q=row+flight[2],i=j*c.width*4;
   const r0=16+10*y/h,g0=102+52*y/h,b0=163+32*y/h;
   for(let x=0;x<end;x++,a+=step,b+=step,q+=step,i+=4){
    const f=A[life[a]]*(1-u)+A[life[a+1]]*u;
    const g=B[life[b]]*(1-v)+B[life[b+1]]*v;
    const l=C[life[q]]*(1-z)+C[life[q+1]]*z;
    const total=f+g+l,over=total>1?.65*(total-1):0,gain=1/(1+over);
    const p=4*a,r=4*b,s=4*q;
    let red=0,green=0,blue=0;
    if(f){
     red=f*(rgb[p]+u*(rgb[p+4]-rgb[p]));
     green=f*(rgb[p+1]+u*(rgb[p+5]-rgb[p+1]));
     blue=f*(rgb[p+2]+u*(rgb[p+6]-rgb[p+2]))
    }
    if(g){
     red+=g*(rgb[r]+v*(rgb[r+4]-rgb[r]));
     green+=g*(rgb[r+1]+v*(rgb[r+5]-rgb[r+1]));
     blue+=g*(rgb[r+2]+v*(rgb[r+6]-rgb[r+2]))
    }
    if(l){
     red+=l*(rgb[s]+z*(rgb[s+4]-rgb[s]));
     green+=l*(rgb[s+1]+z*(rgb[s+5]-rgb[s+1]));
     blue+=l*(rgb[s+2]+z*(rgb[s+6]-rgb[s+2]))
    }
    const sky=1-total+over;
    out[i]=(red+sky*r0)*gain;out[i+1]=(green+sky*g0)*gain;out[i+2]=(blue+sky*b0)*gain;out[i+3]=255
   }
  }
  if(registration.lock)registered(out,c,time,left,end,step,evolution)
  return end
 }
}

// Three source frames of look-ahead, never a free-running rendering loop.
// A seek or a change of seed invalidates the queue. Only an exact match is
// usable. Return consumed buffers to the worker rather than allocating per tick.
function skyQueue(){
 let worker,source,key='',failed=false,serial=0,next=-1,idle
 const done=new Map(),pending=new Set(),pool=[]
 function stop(){
  worker?.terminate();worker=source=null;key='';done.clear();pending.clear();pool.length=0
 }
 function fail(){failed=true;stop()}
 return (data,c,time,distance,left,width,evolution,step,period)=>{
  if(failed||typeof Worker==='undefined'||!Number.isInteger(period)||period<8)return
  const frame=Math.round(time*period)
  if(Math.abs(frame-time*period)>1e-6)return
  try{
   const at=(frame+period)%period
   const config=[period,distance,left,width,evolution,step].join('/')
   if(source!==data){
    stop();source=data
    worker=new Worker(new URL('./sky-worker.js',import.meta.url),{type:'module'})
    worker.onerror=worker.onmessageerror=fail
    worker.onmessage=({data:{id,frame,image}})=>{
     if(id!==serial)return
     pending.delete(frame)
     if((frame-next+period)%period<3)done.set(frame,image)
     else pool.push(image.data.buffer)
    }
    worker.postMessage({source})
   }
   if(key!==config){key=config;serial++;done.clear();pending.clear();pool.length=0}
   clearTimeout(idle);idle=setTimeout(stop,800)
   const result=done.get(at)
   done.delete(at);next=(at+1)%period
   for(const [f,img] of done)if((f-next+period)%period>=3){done.delete(f);pool.push(img.data.buffer)}
   for(let i=0;i<3&&pending.size<3;i++){
    const f=(next+i)%period
    if(pending.has(f)||done.has(f))continue
    const buf=pool.pop()
    const t=f/period
    worker.postMessage({id:serial,frame:f,buf,w:c.width,h:c.height,params:[t-Math.floor(t+.5),distance,left,width,evolution,step]},buf?[buf]:[])
    pending.add(f)
   }
   if(result)pool.push(result.data.buffer)
   return result
  }catch{fail()}
 }
}
export function cloudPress(photo,strip=wrapSky(photo)){
 const banks=new Map(),ahead=skyQueue()
 return (g,u,seconds,rate,tall,settings={},density=1,cycle=0)=>{
  const w=tall?1016:1018,h=tall?576:422,period=strip.width/2;
  const seed=settings.skySeed||0,width=w*photo.height/h;
  const x=((tall?402:218)+period*((settings.skyOffset||0)*.01+((seed*0.61803398875)%1)))%period;
  const distance=rate*seconds*(tall?12.5:2.85+11/(1+seconds/20));
  let render=banks.get(seed);
  if(distance&&!render){
   render=atmosphere(strip,seed);
   if(banks.size>=3)banks.delete(banks.keys().next().value);
   banks.set(seed,render)
  }
  // Bound the lifetime spread to keep the outer generations invisible
  // when their indices rotate. Evolution changes form, never travel.
  const evolution=(settings.evolution??100)<=100?clamp((settings.evolution??100)*.01,0,1):1+clamp((settings.evolution-100)*.004,0,.24);
  const step=distance?density:1
  const layer=distance?render(u,distance,x,width,evolution,step,cycle?(...args)=>ahead(...args,cycle):null):strip;
  g.drawImage(layer,distance?0:x,0,width/step,photo.height/step,tall?32:452,tall?160:36,w,h)
 }
}
