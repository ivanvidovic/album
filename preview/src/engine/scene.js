import {strokeAt} from './boundary.js'
import {strength,shapeSeed} from './techniques.js';
// A scene receives a clock in frames. No effect depends on how many preview frames were skipped.
export const clamp = (v,lo,hi) => Math.max(lo,Math.min(v,hi));
export const same = (a,b) => a.length===b.length && a.every((v,i)=>v===b[i]);
export const mod = (v,n) => (v%n+n)%n;
export function canvas(w,h) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;return c;
}
export function levelAt(cues,frame) {
  let low=0, high=cues.length;
  while(low+1<high) {
    const mid=(low+high)>>1;
    if (cues[mid].frame<=frame) low=mid;
    else high=mid;
  }
  return low;
}
// A project can assign several choices to the same physical image. Keep
// the stored look indices intact while comparing the visual identities.
export const imageId=(ids,i,n)=>ids?.[i]?.[n]??n;
export function panelChanges(before,after,ids){
 let mask=0;
 if(before)for(let i=0;i<after.length;i++){
  if(before[i]!==after[i]&&imageId(ids,i,before[i])!==imageId(ids,i,after[i]))mask|=1<<i
 }
 return mask
}
export function imageKey(values,ids){return values.map((v,i)=>imageId(ids,i,v)).join('.')}
// Distribute only the pieces that really change, with a repeatable hand-set
// order and unequal gaps. The first and last changes hit the span boundaries.
function stagger(out,q,elapsed,order,changes){
 const len=q.span||32;
 if(elapsed>=len-1){out.splice(0,out.length,...q.values);return}
 const seed=shapeSeed(q),loose=strength(q)/50;
 const ids=order.filter(i=>changes&(1<<i));
 const rand=i=>hash(seed+Math.imul(1577,i+1))/4294967296;
 for(let i=ids.length-1;i>0;i--){
  const j=Math.floor(rand(i)*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 const times=[0];
 for(let i=1;i<ids.length;i++)times.push(times[i-1]+(.42+1.28*rand(i+11))**loose);
 let previous=-1;
 for(let i=0;i<ids.length;i++){
  const k=ids[i],t=Math.round((len-1)*times[i]/(times.at(-1)||1));
  const at=len>=ids.length?clamp(t,previous+1,len-ids.length+i):t;
  if(elapsed<at)break;
  previous=at;out[k]=q.values[k]
 }
}
export function poseAt(cues,frame,order,frames=Infinity,panelIds) {
  const {i:index,start,span}=strokeAt(cues,levelAt(cues,frame),frame,frames),cue=cues[index];
  if(!index||cue.cut!=='step'||frame-start>=span-1)return cue.values;
  const prior=cues[index-1].values,changes=panelChanges(prior,cue.values,panelIds);
  if(!changes)return cue.values;
  const out=prior.slice();
  stagger(out,{...cue,span},frame-start,order,changes);
 return out
}
export function insertAt(cues,frame,values,cut) {
  const i=levelAt(cues,frame), q={frame,values:values.slice(),cut:frame?cut:'cut'};
  if(cues[i].frame===frame)cues[i]=q;
  else cues.splice(i+1,0,q);
  return q;
}
export function moveTo(cues,i,frame,frames) {
  if(i<=0||!cues[i])return 0;
  cues[i].frame=clamp(Math.round(frame),cues[i-1].frame+1,(cues[i+1]?.frame??frames)-1);
  return cues[i].frame;
}
export function hash(x) {
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0;
}
export function filmTile(seed) {
  const c=canvas(384,384),ctx=c.getContext('2d'), pixels=ctx.createImageData(c.width,c.height);
  for(let i=0;i<pixels.data.length;i+=4){
    const u=hash(seed+i),a=((u&255)+((u>>>8)&255))>>1;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=a; pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);return c;
}
export function patternAt(ctx,tile,t,amount,blend,seed) {
  if(amount<=0)return;
  const k=hash(t+seed);ctx.save();
  ctx.translate(-(k%tile.width),-((k>>>16)%tile.height));
  ctx.globalAlpha=clamp(amount,0,1);ctx.globalCompositeOperation=blend;
  ctx.fillStyle=ctx.createPattern(tile,'repeat');
  ctx.fillRect(0,0,ctx.canvas.width+tile.width,ctx.canvas.height+tile.height);
  ctx.restore();
}
