import {joinCues} from './continuity.js'
import {levelAt} from '../engine/scene.js';

// Position a continuous strip in artwork coordinates. Each phrase crosses
// the middle at its cue midpoint. A single translation is shared by all
// visible phrases, so even a pair of very long lines cannot overtake.
export function marqueeRuns(lines,f,gate,pace,gap,measure,clearCenter=false,window=null){
 if(!lines?.length)return [];
 // A delivery window is half-open. Ignore phrases completely outside it,
 // and time a cut-through phrase to its remaining vocal, without editing cues.
 const [lo,hi]=window||[-Infinity,Infinity],end=hi-1;
 if(f<lo||f>end||end-lo<2)return [];
 let first=levelAt(lines,lo),last=levelAt(lines,end);
 if(lines[first].end<=lo)first++;
 if(first>last||lines[first].frame>=hi)return [];
 const middle=j=>(Math.max(lo,lines[j].frame)+Math.min(hi,lines[j].end)-1)*.5;
 // Tiny tails of a cue at a cut may have only one frame left. Borrow a
 // little room toward the next midpoint, keeping all interior beats intact.
 const enter=Math.max(middle(first),lo+Math.min(24,first===last?(end-lo)/2:.4*(middle(first+1)-lo)));
 const exit=Math.min(middle(last),end-Math.min(24,first===last?(end-lo)/2:.4*(end-middle(last-1))));
 const solo=Math.min(enter,end-Math.min(24,(end-lo)/2));
 const center=j=>first===last?solo:j===first?enter:j===last?exit:middle(j);
 let i=Math.max(first,Math.min(last,levelAt(lines,f)));
 if(f>=center(last))i=last;
 else if(i>first&&center(i)>f)i--;
 const speed=Math.max(.001,pace/24);
 const measured=new Map(),deltas=new Map(),rates=new Map();
 const head=q=>q.leading??q.width/2,tail=q=>q.trailing??q.width/2;
 function row(i){
  if(!measured.has(i))measured.set(i,measure(i));
  return measured.get(i)
 }
 function distance(j){
  if(!deltas.has(j)){
   const outgoing=tail(row(j)),incoming=head(row(j+1)),room=outgoing+incoming+gap;
   // Soft minimum. Sparse lyrics cruise at the requested speed. Dense ones
   // accelerate only enough to preserve the separation between phrases.
   const span=Math.max(1,center(j+1)-center(j));
   const travel=Math.cbrt(room**3+(span*speed)**3);
   // A centered line needs room on both sides. Keep its neighbors below
   // the skyline for a few frames around the midpoint, even between ticks.
   // The same strip moves continuously. No visibility toggle or fade.
   const beyond=clearCenter?(gate+Math.max(outgoing,incoming))*1.045+3:0;
   const delta=Math.max(travel,beyond)
   deltas.set(j,joinCues(lines[j],lines[j+1])?Math.min(delta,outgoing+incoming+1.45*gate):delta);
   // Keep the requested reading speed at the apex. Ease the additional
   // distance into the handoff instead of racing through the words.
   rates.set(j,travel/span)
  }
  return deltas.get(j)
 }
 function slope(j){
  if(j<first||j>=last)return speed;
  distance(j);return rates.get(j)
 }
 const tangent=j=>{
  const a=slope(j-1),b=slope(j);
  return 2*a*b/(a+b)
 };
 // Extend only the lead-in and tail, by the physical ink overhang.
 // Extra travel eases to zero at the midpoint with a matching derivative.
 // The letters move behind the actual ridge at both ends, with no fade.
 function approach(dt,span,reach){
  const rate=tangent(i),linear=dt*rate;
  if(!Number.isFinite(span))return linear;
  const extra=Math.max(0,gate+reach+4-span*rate);
  const t=dt/span;
  return linear+extra*t*t*(2-t)
 }
 let x;
 if(f<center(first))x=approach(center(first)-f,center(first)-lo,head(row(first)));
 else if(i===last)x=-approach(f-center(last),end-center(last),tail(row(last)));
 else{
  const span=Math.max(1,center(i+1)-center(i)),u=(f-center(i))/span;
  // A monotone cubic preserves the speed through each lyric midpoint.
  x=-(u*u*(3-2*u)*distance(i)+u*(1-u)*span*((1-u)*tangent(i)-u*tangent(i+1)))
 }
 const runs=[];
 function append(j,pos){
  const q=row(j);
  if(pos+tail(q)>-gate&&pos-head(q)<gate)runs.push({index:j,q,x:pos})
 }
 append(i,x);
 let pos=x;
 for(let j=i-1;j>=first&&pos-head(row(j+1))>-gate;j--){
  pos-=distance(j);append(j,pos)
 }
 pos=x;
 for(let j=i+1;j<=last&&pos+tail(row(j-1))<gate;j++){
  pos+=distance(j-1);append(j,pos)
 }
 return runs
}
