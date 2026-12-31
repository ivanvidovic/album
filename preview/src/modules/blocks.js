// Interval view of the legacy cut list. Unassigned intervals are explicit
// holds so the renderer still samples a valid image at every source frame.
import {clamp,levelAt} from '../engine/scene.js';
export const intervals=(cues,n)=>cues.map((q,i)=>({a:q.frame,b:cues[i+1]?.frame??n,q,i}));
export function keepPins(before,after,n){
 const map=new Map(intervals(after,n).map(b=>[b.a,b]));
 return intervals(before,n).every(({q,a,b})=>{
  if(!q.pin)return true;
  const next=map.get(a);
  return !!next&&b===next.b&&JSON.stringify(q)===JSON.stringify(next.q)
 })
}
export const loose=q=>{const copy=structuredClone(q);delete copy.pin;delete copy.link;delete copy.gap;return copy};
const span=v=>v.b-v.a;
function range(list,a,b){
 return list.filter(x=>x.b>a&&x.a<b).map(x=>({...x,a:Math.max(x.a,a),b:Math.min(x.b,b)}))
}
// Never let a change to one side of an edit silently eat a locked neighbor.
export function packed(cues,n,rows,force=false){
 const sorted=rows.filter(x=>!x.q.gap&&x.b>x.a).sort((x,y)=>x.a-y.a),out=[];
 let cursor=0;
 function gap(){
  const prev=out.at(-1);
  out.push({frame:cursor,gap:true,cut:'cut',values:prev?prev.values.slice():cues[0].values.map(()=>0)})
 }
 for(const {a,b,q} of sorted){
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<cursor||b>n)return null;
  if(a>cursor)gap();
  out.push(q.frame===a?q:{...q,frame:a});
  cursor=b
 }
 if(cursor<n)gap();
 return (force||keepPins(cues,out,n))?out:null
}
export function refreshGaps(cues){
 for(let i=0;i<cues.length;i++)if(cues[i].gap){
  const q=cues[i],v=cues[i-1]?.values||q.values.map(()=>0);
  if(v.some((x,j)=>x!==q.values[j]))q.values=v.slice();
  q.cut='cut'
 }
}
export function spliceArea(cues,n,a,b,blocks){
 if(!(0<=a&&a<b&&b<=n))return null;
 const rows=intervals(cues,n);
 return packed(cues,n,[...range(rows,0,a),...blocks,...range(rows,b,n)])
}
function answer(out,a,b,name,frames=[a]){
 if(!out)return null;
 const ids=frames.map(f=>out.findIndex(q=>q.frame===f)).filter(i=>i>=0);
 const active=ids[0]??-1;
 return {out,a,b,name,pick:{track:'cues',ids,active,anchor:active}}
}
export function putBlock(cues,n,at,q,length,split=false){
 const i=levelAt(cues,at),old=cues[i],end=cues[i+1]?.frame??n;
 if(at<0||at>=n||old.pin)return null;
 if(!old.gap&&!split){
  const out=cues.slice();
  const next={...old,values:q.values.slice()};
  delete next.auto;delete next.lookName;
  if(q.lookName)next.lookName=q.lookName;
  out[i]=next;
  return answer(out,old.frame,end,'Replace')
 }
 if(!old.gap&&at===old.frame&&end-at<2)return null;
 const room=!old.gap&&at===old.frame?Math.ceil((end-at)/2):end-at;
 const a=at,b=at+Math.min(room,length);
 if(b<=a)return null;
 const rows=intervals(cues,n),out=[];
 for(const x of rows){
  if(x.i!==i){out.push(x);continue}
  if(x.a<a)out.push({...x,b:a});
  out.push({a,b,q:{...q,frame:a}});
  if(b<x.b)out.push({a:b,b:x.b,q:x.a===a?x.q:{...loose(x.q),cut:'cut'}})
 }
 return answer(packed(cues,n,out),a,b,old.gap?'Place':'Insert')
}
export function splitBlock(cues,n,at){
 const i=levelAt(cues,at),q=cues[i];
 if(!q||q.pin||q.gap||at<=q.frame||at>=n)return null;
 const out=cues.slice(),copy=loose(q);
 delete copy.auto;
 out.splice(i+1,0,{...copy,frame:at,cut:'cut'});
 return answer(out,at,cues[i+1]?.frame??n,'Split')
}
export function removeBlocks(cues,n,ids,ripple=false){
 const selected=new Set(ids),next=[];let offset=0;
 for(const x of intervals(cues,n)){
  if(x.q.pin)offset=0;
  if(!x.q.pin&&selected.has(x.i)){
   if(ripple)offset+=span(x);
   continue
  }
  if(!x.q.gap)next.push({...x,a:x.a-offset,b:x.b-offset})
 }
 return packed(cues,n,next)
}
export function trimBlock(cues,n,i,edge,at,free=false,ripple=false){
 const rows=intervals(cues,n),x=rows[i],left=edge==='left',other=rows[i+(left?-1:1)];
 if(!x||x.q.gap||x.q.pin)return null;
 if(!left&&ripple){
  const group=rows.slice(i+1),pin=group.find(y=>y.q.pin);
  const next=group.filter(y=>!y.q.gap&&y.a<(pin?.a??n));
  const d=clamp(at-x.b,1-span(x),(pin?.a??n)-(next.at(-1)?.b??x.b));
  x.b+=d;
  for(const y of next){y.a+=d;y.b+=d}
 }else{
  const roll=other&&!other.q.gap&&!free&&!other.q.pin;
  if(left){
   x.a=clamp(at,other?other.q.gap?other.a:roll?other.a+1:x.a:0,x.b-1);
   if(roll)other.b=x.a
  }else{
   x.b=clamp(at,x.a+1,other?other.q.gap?other.b:roll?other.b-1:x.b:n);
   if(roll)other.a=x.b
  }
 }
 const adj=left?x.a:x.b;
 if(adj===(left?cues[i].frame:cues[i+1]?.frame??n))return null;
 if(left&&x.q.link)x.q={...x.q,link:undefined};
 if(!left&&other&&!other.q.gap&&other.q.link&&other.a!==other.q.frame)other.q={...other.q,link:undefined};
 return answer(packed(cues,n,rows),x.a,x.b,'Trim')
}
export function clipboard(cues,n,ids){
 const selected=new Set(ids),rows=intervals(cues,n).filter(x=>selected.has(x.i)&&!x.q.gap);
 return rows.map(x=>({offset:x.a-rows[0].a,length:span(x),q:loose(x.q)}))
}
export function pasteBlocks(cues,n,items,at){
 const last=items.at(-1);
 if(!last||at<0||at+last.offset+last.length>n)return null;
 const rows=items.map(({offset,length,q})=>({a:at+offset,b:at+offset+length,q:loose(q)}));
 let out=cues;
 for(const x of rows){
  out=spliceArea(out,n,x.a,x.b,[x]);if(!out)return null
 }
 return answer(out,at,rows.at(-1).b,'Paste',rows.map(x=>x.a))
}
// A copy consumes empty time first. With a full track, bisect the last
// selected block instead of truncating the song or overwriting the next one.
export function duplicateBlocks(cues,n,ids){
 const items=clipboard(cues,n,ids),tail=items.at(-1);
 if(!tail)return null;
 const width=tail.offset+tail.length;
 const picked=intervals(cues,n).filter(x=>ids.includes(x.i)&&!x.q.gap),b=picked.at(-1).b;
 const gap=intervals(cues,n).find(x=>x.a>=b&&x.q.gap&&span(x)>=width);
 if(gap)return pasteBlocks(cues,n,items,gap.a);
 if(picked.some(x=>x.q.pin||span(x)<2)||picked.at(-1).i-picked[0].i+1!==picked.length)return null;
 let f=picked[0].a;const parts=[],frames=[];
 for(let pass=0;pass<2;pass++)for(const x of picked){
  const w=pass?Math.floor(span(x)/2):Math.ceil(span(x)/2);
  if(pass)frames.push(f);
  parts.push({a:f,b:f+w,q:pass?loose(x.q):x.q});f+=w
 }
 return answer(spliceArea(cues,n,picked[0].a,b,parts),frames[0],b,'Duplicate',frames)
}
export function moveBlocks(cues,n,ids,delta,over,copy=false,exact=false){
 const all=intervals(cues,n),set=new Set(ids);
 const picked=all.filter(x=>set.has(x.i)&&!x.q.gap);
 if(!picked.length||!copy&&picked.some(x=>x.q.pin))return null;
 const first=picked[0],last=picked.at(-1),a=first.a+delta,b=last.b+delta;
 const others=all.filter(x=>!x.q.gap&&(copy||!set.has(x.i)));
 const fits=a>=0&&b<=n&&picked.every(x=>!others.some(y=>x.a+delta<y.b&&x.b+delta>y.a));
 if(fits){
  const moved=picked.map(x=>({a:x.a+delta,b:x.b+delta,q:copy?loose(x.q):{...x.q,link:undefined}}));
  return answer(packed(cues,n,[...others,...moved]),a,b,copy?'Copy':'Move',moved.map(x=>x.a))
 }
 if(exact)return null;
 if(copy){
  const dest=all[levelAt(cues,clamp(over,0,n-1))];
  if(!dest||dest.q.pin||dest.q.gap||picked.length!==1||set.has(dest.i))return null;
  const cut=clamp(over,dest.a,dest.b-1);
  return putBlock(cues,n,cut,loose(first.q),span(first),true)
 }
 // A reorder is a stable permutation of fixed-duration intervals. Moving
 // across a pin would shift it and is rejected by packed().
 const hit=all[levelAt(cues,clamp(over,0,n-1))];
 if(!hit||hit.q.gap||set.has(hit.i))return null;
 const after=hit.i>last.i||hit.i>=first.i&&over>(hit.a+hit.b)/2;
 const remaining=all.filter(x=>!set.has(x.i)||x.q.gap);
 const to=remaining.indexOf(hit)+Number(after);
 remaining.splice(to,0,...picked);
 let f=0;const frames=[];
 const reordered=remaining.map(x=>{
  const a=f;f+=span(x);
  if(picked.includes(x))frames.push(a);
  return {a,b:f,q:x.a!==a&&x.q.link?{...x.q,link:undefined}:x.q}
 });
 return answer(packed(cues,n,reordered),frames[0],frames.at(-1)+span(last),'Reorder',frames)
}

