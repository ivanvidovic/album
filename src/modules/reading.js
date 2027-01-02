import {joinCues} from './continuity.js'
import {planFlow} from './flow.js'
import {wordStarts} from './lyrics.js';
import {levelAt,clamp} from '../engine/scene.js';
const fps=24;
const ease=u=>u*u*(3-2*u);
// A review covers one text and timing revision. Locks also protect alignment.
const readingKey=l=>JSON.stringify([l.text,l.frame,l.end,l.starts??null]);
export function confirmReading(l){
 l.locked=true;l.review=false;l.readingApproval=readingKey(l)
}
export function rememberReading(l){
 if(l.locked&&!l.review&&l.readingApproval==null)l.readingApproval=readingKey(l)
}
export function tightCue(l){
 if(!l||l.sample||!l.review&&(l.readingApproval!=null?l.readingApproval===readingKey(l):l.locked))return false;
 const sec=(l.end-l.frame)/fps;
 const words=l.text.trim().split(/\s+/).length;
 return sec<.58||words>sec*4.3||l.text.trim().length>sec*19
}
export const needsReview=l=>!!l.review||tightCue(l);
// Hold short lines a little longer in empty space. Never cross the start of a
// new vocal, and leave the middle of an instrumental clear. No source edits.
export function readingCue(lines,f,window){
 if(!lines?.length||window&&(f<window[0]||f>=window[1]))return null;
 const i=levelAt(lines,f),l=lines[i],next=lines[i+1];
 if(f<l.frame||window&&l.end<=window[0])return null;
 const tail=clamp(Math.round(8+l.text.trim().length*1.45)-(l.end-l.frame),3,14);
 return f<Math.min(next?.frame??Infinity,l.end+(l.locked?0:tail))||joinCues(l,next,tail)?l:null
}
export function scrollPose(lines,f,travel,window,pacing=null){
 const l=pacing?pacing.line:readingCue(lines,f,window);
 if(!l)return null;
 const i=levelAt(lines,f),prev=lines[i-1],next=lines[i+1];
 const inSpan=prev&&joinCues(prev,l)?Math.min(9/travel,.31*(l.frame-prev.frame),.31*(l.end-l.frame)):0;
 const outSpan=next&&joinCues(l,next)?Math.min(9/travel,.31*(next.frame-l.frame),.31*(next.end-next.frame)):0;
 // Adjacent lines exchange emphasis halfway between source frames.
 let shift=0;
 if(inSpan&&f+.5<l.frame+inSpan)shift=ease(.5+(f+.5-l.frame)/(2*inSpan))-1;
 if(outSpan&&f+.5>next.frame-outSpan)shift=ease(.5+(f+.5-next.frame)/(2*outSpan));
 return {i,shift}
}
export function wordAt(line,f){
 const start=wordStarts(line),span=Math.max(1,line.end-line.frame),t=(f-line.frame)/span;
 let k=start.length-1;while(k>0&&start[k]>t+1e-8)k--;
 const left=line.frame+start[k]*span,right=line.frame+(start[k+1]??1)*span;
 return {k,left,right,phase:clamp((f-left)/Math.max(.001,right-left),0,1)}
}
// The path is free to move inside each word's reading zone. Start a new
// segment only when a constant velocity can no longer hit every zone.
// A narrow band at the top of the arc is enough to keep the vocal legible.
// This keeps short cues from forcing an entire trip around the sun.
export function readingPath(points){
 const knots=[points[0]];
 let i=0;
 while(i<points.length-1){
  const p=knots.at(-1);
  let low=0,high=Infinity,li=i,hi=i;
  for(let j=i+1;j<points.length;j++){
   const q=points[j],dt=q.f-p.f;
   const floor=(q.x-q.room-p.x)/dt,ceil=(q.x+q.room-p.x)/dt;
   if(floor>high||ceil<low){
    const next=floor>high?hi:li;
    if(next<=i){knots.push(q);i=j;break}
    knots.push({f:points[next].f,x:p.x+(points[next].f-p.f)*(floor>high?high:low)});
    i=next;break
   }
   if(floor>low){low=floor;li=j}
   if(ceil<high){high=ceil;hi=j}
   if(j===points.length-1){knots.push(q);i=j;break}
  }
 }
 // Smooth the changes of speed by integrating each join over adjacent
 // frames. Nonoverlapping ramps preserve monotonicity and the exact ends.
 for(let j=1;j<knots.length;j++){
  const a=knots[j-1],b=knots[j];
  a.v=(b.x-a.x)/(b.f-a.f);
  if(j>1){
   const prior=knots[j-2];
   a.radius=Math.min(22,(a.f-prior.f)*.5,(b.f-a.f)*.5,Math.max(2,190/Math.max(1,Math.abs(a.v-prior.v))))
  }
 }
 const at=f=>{
  if(f<=knots[0].f)return knots[0].x;
  if(f>=knots.at(-1).f)return knots.at(-1).x;
  let left=0,right=knots.length-1;
  while(right-left>1){const m=(left+right)>>1;if(knots[m].f<=f)left=m;else right=m}
  const k=knots[left],next=knots[right];
  const turn=k.radius&&f<k.f+k.radius?left:next.radius&&f>next.f-next.radius?right:0;
  if(!turn)return k.x+k.v*(f-k.f);
  const join=knots[turn],v=knots[turn-1].v,dt=f-join.f,h=join.radius;
  return join.x+v*dt+(join.v-v)*(dt+h)**2/(4*h)
 };
 return {at,knots}
}
function resize(q,r){
 q.width*=r;q.leading*=r;q.trailing*=r;q.scale*=r;
 for(const c of q.chars){c.x*=r;c.enter*=r;c.leave*=r}
 q.at=q.at.map(x=>x*r)
}
// Build once per typography/range change. The exact same planner is used on
// paused seeks, realtime frames, every output and every encoder.
export function readingStrip(lines,gate,pace,gap,measure,window){
 const lo=window?.[0]??0,end=(window?.[1]??lines.at(-1)?.end??0)-1;
 const rows=[];
 if(end-lo<2)return null;
 for(let i=Math.max(0,levelAt(lines,lo));i<lines.length&&lines[i].frame<=end;i++){
  const l=lines[i];if(l.end<=lo)continue;
  const q=measure(i),times=wordStarts(l),span=l.end-l.frame;
  let first=0,after=times.length;
  // A delivery can begin inside a line. Only the words that can actually
  // be heard in this range need room on the strip. Keep their full glyphs.
  while(first+1<after&&l.frame+times[first+1]*span<=lo+1e-7)first++;
  while(after>first&&l.frame+times[after-1]*span>=end+1-1e-7)after--;
  if(after<=first)continue;
  if(first||after<times.length){
   const chars=q.chars.filter(c=>c.k>=first&&c.k<after);
   if(!chars.length)continue;
   const a=chars[0],b=chars.at(-1),x0=a.x-.5*a.width*q.scale,x1=b.x+.5*b.width*q.scale;
   const mid=.5*(x0+x1);
   q.width=x1-x0;q.leading=q.trailing=q.width/2;
   q.at=q.at.slice(first,after).map(x=>x-mid);q.chars=chars;
   for(const c of chars){
    c.x-=mid;
    q.leading=Math.max(q.leading,c.enter-c.x);
    q.trailing=Math.max(q.trailing,c.leave+c.x)
   }
  }
  if(q.at.length)rows.push({index:i,q,l,first,times,start:Math.max(l.frame,lo),end:Math.min(l.end,end+1)})
 }
 if(!rows.length)return null;
 const speed=clamp(pace,10,420)/fps;
 const density=rows.map((r,j)=>{
  const a=Math.max(0,j-1),b=Math.min(rows.length-1,j+1);
  let width=0;for(let k=a;k<=b;k++)width+=rows[k].q.width;
  return width/Math.max(24,rows[b].end-rows[a].start)
 }).sort((a,b)=>a-b);
 // One modest fit for the whole song, never a size pulse on each cue.
 const fit=clamp(speed*1.28/Math.max(.001,density[Math.floor(density.length*.7)]),.8,1);
 const anchors=[];
 let previous;
 for(const row of rows){
  const {q,l}=row;
  resize(q,fit);
  const duration=row.end-row.start;
  const centers=row.times;
  const silence=previous?Math.max(0,row.start-previous.end):0;
  const room=Math.max(0,speed*duration-q.width);
  const spacing=gap*(.52+.48*clamp(room/Math.max(1,gap),0,1));
  const blank=Math.max(spacing,speed*silence+Math.min(gate*.55,room*.65))
  row.x=previous?previous.x+previous.q.trailing+q.leading+(joinCues(previous.l,l)?Math.min(blank,gate*1.25):blank):0;
  const span=l.end-l.frame;
  for(let k=0;k<q.at.length;k++){
   const word=k+row.first,t0=l.frame+span*centers[word],t1=l.frame+span*(centers[word+1]??1);
   if(t1<=lo||t0>=end+1)continue;
   const f=clamp(t0+.5*Math.min(15,t1-t0),lo+.5,end-.5);
   if(anchors.length&&f<=anchors.at(-1).f)continue;
   anchors.push({f,x:row.x+q.at[k],room:gate*.39,index:row.index,word})
  }
  previous=row
 }
 if(!anchors.length)return null;
 const head=rows[0],tail=rows.at(-1),first=anchors[0],last=anchors.at(-1);
 const x0=head.x-head.q.leading-gate-4,x1=tail.x+tail.q.trailing+gate+4;
 const begin=Math.max(lo,first.f-(first.x-x0)/speed);
 const finish=Math.min(end,last.f+(x1-last.x)/speed);
 // A delivery cut through a phrase may leave only a handful of frames.
 // Keep the physical gates, give fast starts and tails some runway.
 const release=Math.min(34,(finish-begin)*.27);
 const points=[{f:begin,x:x0,room:0}];
 for(const anchor of anchors){
  const t=anchor.f;
  const edge=Math.max(0,release-Math.min(t-begin,finish-t));
  const f=clamp(t+(t<(begin+finish)*.5?1:-1)*edge*.83,begin+.01,finish-.01);
  if(f>points.at(-1).f)points.push({...anchor,f})
 }
 points.push({f:finish,x:x1,room:0});
 const path=readingPath(points);
 return {rows,anchors,fit,begin,finish,path}
}
const cache=new WeakMap();
export function balancedRuns(lines,f,gate,pace,gap,measure,window,stamp,spec=null,report=null){
 if(!lines?.length||!report&&window&&(f<=window[0]||f>=window[1]-1))return [];
 const key=[stamp,gate,pace,gap,spec?JSON.stringify(spec):"",...(window||[])].join('/');
 let bank=cache.get(lines);
 if(!bank){bank=new Map();cache.set(lines,bank)}
 let item=bank.get(key);
 if(!item||item.keys.length!==lines.length||item.keys.some((a,i)=>{
  const l=lines[i];return l!==a[0]||l.text!==a[1]||l.frame!==a[2]||l.end!==a[3]||l.starts!==a[4]
 })){
  const strip=planFlow(readingStrip(lines,gate,pace,gap,measure,window),gate,spec);
  item={strip,keys:lines.map(l=>[l,l.text,l.frame,l.end,l.starts])};
  if(bank.size>=6)bank.delete(bank.keys().next().value);
  bank.set(key,item)
 }
 const strip=item.strip;
 if(report&&strip)report(strip,gate);
 if(!strip||f<=strip.begin||f>=strip.finish)return [];
 const x=strip.path.at(f),out=[];
 let a=0,b=strip.rows.length;
 while(a<b){const m=(a+b)>>1,r=strip.rows[m];if(r.x+r.q.trailing<=x-gate)a=m+1;else b=m}
 for(let i=a;i<strip.rows.length;i++){
  const r=strip.rows[i];if(r.x-r.q.leading>=x+gate)break;
  out.push({index:r.index,q:r.q,x:r.x-x})
 }
 return out
}
