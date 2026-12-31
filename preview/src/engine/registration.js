import {canvas,clamp,hash,mod} from './scene.js';

// A small registration error per physical impression. The song frame, not
// wall time or the display refresh rate, determines where each piece lands.
// A fixed ring of knots closes both position and interpolation slope.
// Slow settings may cover less than one knot. Travel partway and return
// continuously rather than forcing the rate up to a full shake per loop.
function clock(f,hz,length){
 if(!length)return [f*hz/24,0];
 const exact=length*hz/24,k=Math.round(exact),u=mod(f,length)/length;
 if(k<2)return [.5*Math.min(1,exact)*(1-Math.cos(2*Math.PI*u)),2];
 return [mod(f,length)*k/length,k]
}
const tickAt=(f,s,length)=>{
 const t=clock(f,s.wiggleFps||s.wiggleHz||10,length)[0];
 return s.wiggleFps?Math.floor(t):t
};
function value(i,tick,lane,n){
 return hash(Math.imul(i+31,331999)+Math.imul(n?mod(tick,n):tick,152501)+lane)/2147483648-1
}
export function driftAt(frame,i,amount,hz=10,length=0){
 const [t,n]=clock(frame,hz,length),k=Math.floor(t),x=t-k,u=x*x*(3-2*x);
 const scale=clamp(amount,0,100)*.03;
 const blend=lane=>scale*((1-u)*value(i,k,lane,n)+u*value(i,k+1,lane,n));
 return [blend(71),blend(3107)]
}
function shift(frame,i,power,s,length){
 return s.wiggleFps?offsetAt(frame,i,power,s.wiggleFps,length):driftAt(frame,i,power,s.wiggleHz,length)
}
// Retain stepped sampling for earlier projects.
export function offsetAt(frame,i,amount,rate=12,length=0){
 const [t,n]=clock(frame,rate,length),k=Math.floor(t),a=clamp(amount,0,100)/100;
 const motion=lane=>.78*value(i,k,lane,n)+.22*value(i,k-1,lane,n);
 return [a*3*motion(71),a*2.3*motion(3107)]
}
const amount=(s,i)=>s.parts?.[i]?.wiggle??s.wiggle??0;
// A 1:1 browser blit can round subpixel positions to the same source texel.
// Sample the two integer neighbours on each axis with their precise weights.
// Source-atop preserves the coverage of every torn edge, including pinholes.
function impression(ctx,source,dx,dy){
 ctx.globalAlpha=1;ctx.globalCompositeOperation='copy';ctx.drawImage(source,0,0);
 ctx.globalCompositeOperation='source-atop';
 if(Math.abs(dx)>=1||Math.abs(dy)>=1){ctx.drawImage(source,dx,dy);return}
 if(dx){ctx.globalAlpha=Math.abs(dx);ctx.drawImage(source,Math.sign(dx),0)}
 if(dy){ctx.globalAlpha=Math.abs(dy);ctx.drawImage(ctx.canvas,0,Math.sign(dy))}
 ctx.globalAlpha=1
}
function stage(w,h){
 const c=canvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});
 return {c,ctx}
}
export function registration(scene){
 const memo=[],pieces=[];
 // Source-atop keeps the exact torn silhouette and prevents holes where
 // the translated photograph ends. Reuse the impression on held frames.
 function draw(g,values,patches,frame,s,length=0){
  for(let i=0;i<values.length;i++){
   const power=amount(s,i),patch=patches?.[i];
   const detail=patch||scene.photos?.sharp(i,values[i]);
   if(!power){pieces[i]=detail;continue}
   const plate=scene.plate(i,values[i]),source=detail||plate.v;
   if(memo[i]?.c.width!==source.width||memo[i]?.c.height!==source.height)memo[i]=stage(source.width,source.height);
   const t=memo[i];
   const tick=tickAt(frame,s,length),legacy=!!s.wiggleFps;
   if(patch||t.source!==source||t.tick!==tick||t.power!==power||t.legacy!==legacy||t.length!==length){
    const [dx,dy]=shift(frame,i,power,s,length);
    impression(t.ctx,source,dx*source.width/plate.v.width,dy*source.height/plate.v.height);
    t.source=source;t.tick=tick;t.power=power;t.legacy=legacy;t.length=length
   }
   pieces[i]=t.c
  }
  scene.mountains(g,values,pieces)
 }
 return {draw}
}
