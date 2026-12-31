import {boundary} from '../engine/boundary.js'
import {clamp,hash,levelAt} from '../engine/scene.js';

export const emptyPick=(track='cues')=>({track,ids:[],active:-1,anchor:-1});
export const exclusive=(track,i)=>({track,ids:[i],active:i,anchor:i});
export function extend(pick,track,i,shift,toggle){
 const old=pick.track===track?pick:emptyPick(track);
 if(shift&&old.anchor>=0){
  const ids=new Set(toggle?old.ids:[]);
  for(let j=Math.min(i,old.anchor);j<=Math.max(i,old.anchor);j++)ids.add(j);
  return {track,ids:[...ids].sort((a,b)=>a-b),active:i,anchor:old.anchor}
 }
 if(!toggle)return exclusive(track,i);
 const ids=old.ids.includes(i)?old.ids.filter(n=>n!==i):[...old.ids,i].sort((a,b)=>a-b);
 const active=ids.includes(i)?i:ids.includes(old.active)?old.active:ids.at(-1)??-1;
 return {track,ids,active,anchor:active}
}
export const endAt=(list,i,n)=>list[i]?.end??list[i+1]?.frame??n;
export function bounds(state,pick,n){
 const list=state[pick.track],a=pick.ids[0],b=pick.ids.at(-1);
 return list[a]&&list[b]?[list[a].frame,endAt(list,b,n)]:null
}
// All changes are evaluated against the original list, never a previous drag sample.
// Looks are cut points. Lyrics are intervals with two independently editable edges.
export function plan(list,track,ids,n,edge='',ripple=false){
 const lyrics=track==='lines',picked=new Set(ids.filter(i=>list[i]&&!list[i].pin&&(lyrics||i>0)));
 const from=Math.min(...picked),moving=new Set(picked);
 if(ripple&&from<Infinity&&edge!=='left'){
  for(let i=from+1;i<list.length&&!list[i].pin;i++)moving.add(i)
 }
 let lo=-n,hi=n;
 const handles=[];
 for(const i of moving){
  const q=list[i],left=lyrics&&picked.has(i)&&edge==='left',right=lyrics&&picked.has(i)&&edge==='right';
  const prev=list[i-1],next=list[i+1];
  if(!right){
   if(!moving.has(i-1)||edge==='left')lo=Math.max(lo,(lyrics?(prev?.end??0):(prev?.frame??-1)+1)-q.frame);
   if(left)hi=Math.min(hi,q.end-1-q.frame);
   if(picked.has(i))handles.push(q.frame);
  }else lo=Math.max(lo,q.frame+1-q.end);
  if(!left){
   const end=lyrics?q.end:q.frame+1;
   if(!moving.has(i+1))hi=Math.min(hi,(next?.frame??n)-end);
   if(lyrics&&picked.has(i))handles.push(q.end);
  }
 }
 if(!moving.size)lo=hi=0;
 return {lo,hi,handles,moving,apply(delta){
  const d=clamp(Math.round(delta),lo,hi);if(!d)return list;
  const out=list.slice();
  for(const i of moving){
   const old=list[i],q=out[i]={...old},trim=picked.has(i)?edge:'';
   if(!lyrics||trim!=='right')q.frame+=d;
   if(lyrics){if(trim!=='left')q.end+=d;q.locked=true}
   else q.seed??=old.frame
  }
  return out
 }}
}
// Find a collision-free translation for every member together. Duplicating
// never overwrites an existing cut, splits a lyric or moves a protected clip.
export function copies(list,track,ids,n){
 const src=ids.map(i=>list[i]).filter(Boolean),lyrics=track==='lines';
 if(!src.length)return null;
 const w=q=>lyrics?q.end-q.frame:1;
 const min=(lyrics?0:1)-src[0].frame,max=n-src.at(-1).frame-w(src.at(-1));
 function find(offset,dir,guard=0){
  let d=Math.round(offset);
  while(d>=min&&d<=max-guard){
   let adjustment=0;
   for(const a of src){
    const x=a.frame+d,y=x+w(a),i=levelAt(list,x);
    for(let k=i;k<=i+1&&list[k];k++){
     const b=list[k];
     if(y>b.frame-guard&&x<b.frame+w(b)+guard){
      adjustment=dir>0?b.frame+w(b)+guard-x:b.frame-guard-y;break
     }
    }
    if(adjustment)break
   }
   if(!adjustment)return d;
   d+=adjustment
  }
  return null
 }
 const valid=d=>d!=null&&d>=min&&d<=max&&find(d,1)===d;
 function make(d){
  if(!valid(d))return null;
  const fresh=src.map(old=>{
   const q=structuredClone(old);q.frame+=d;delete q.pin;
   if(lyrics){q.end+=d;q.locked=true;delete q.id}
   else {q.seed??=old.frame;if(!old.frame)q.cut='step'}
   return q
  });
  const out=[...list,...fresh].sort((a,b)=>a.frame-b.frame),index=new Map(out.map((q,i)=>[q,i]));
  const next=fresh.map(q=>index.get(q));
  return {out,pick:{track,ids:next,active:next[0],anchor:next[0]}}
 }
 return {lo:min,hi:max,valid,handles:src.flatMap(q=>lyrics?[q.frame,q.end]:[q.frame]),make,after(){
  const d=endAt(list,ids.at(-1),n)-src[0].frame;
  // Leave breathing room around automatic duplicates. Exact Alt-drops
  // may still use a single frame when that's intentional.
  for(const g of lyrics?[0]:[23,11,5,0]){
   const step=lyrics?d:src.at(-1).frame-src[0].frame+g+1;
   const at=find(step,1,g)??find(-step,-1,g)??find(1,1,g)??find(-1,-1,g);
   if(at!=null)return make(at)
  }
  return null
 }}
}
export function reroll(state,ids){
 const r=state.recipe,salt=state.variation=(state.variation||0)+1;
 let edits=0;
 for(const i of ids){
  const q=state.cues[i];if(!q||q.pin)continue;
  let seed=hash((r.seed|0)+salt*1361+i*877+q.frame);
  const rand=()=>hash(++seed)/4294967296;
  const order=q.values.map((_,j)=>[rand(),j]).sort((a,b)=>a[0]-b[0]);
  const v=q.values.slice(),target=rand()*100,aim=target<r.cover?0:target<r.cover+r.cliffs?1:-1;
  let changed=0;
  for(const [,j] of order){
   if(changed>=r.changes)break;
   let best=-1,winner=-1;
   for(let b=0;b<r.weights.length;b++){
    if(v[j]===b||!r.weights[b])continue;
    const s=rand()**(1/r.weights[b])+(b===aim?1:0);
    if(s>best){winner=b;best=s}
   }
   if(winner>=0){v[j]=winner;changed++}
  }
  if(changed){q.values=v;edits++}
 }
 return edits
}
// Score a periodic pulse from actual local transients. Don't invent a grid for
// silence, speech or a passage without sufficient rhythmic agreement.
export function pulseGrid(attacks,n,fps){
 if(attacks.length<6)return [];
 const hits=attacks.slice(0,2400);
 let score=0,grid=[];
 for(let k=Math.round(.32*fps*4);k<=Math.round(.92*fps*4);k++){
  const period=k/4;
  let x=0,y=0;
  for(const f of hits){const a=2*Math.PI*f/period;x+=Math.cos(a);y+=Math.sin(a)}
  const value=Math.hypot(x,y)/hits.length;
  if(value<Math.max(score,.30))continue;
  score=value;
  const origin=(Math.atan2(y,x)/(2*Math.PI)+1)%1*period;
  grid=[];for(let f=origin;f<n;f+=period)grid.push(Math.round(f))
 }
 return grid
}
export function snapPoints(state,clock,track,moving,origin,edge,excludeRange=false,pick=null){
 const arr=[],add=(f,label,rank=1,lane,index)=>{if(Number.isFinite(f))arr.push({f,label,rank,lane,index})}
 add(0,'Start');add(clock.frames,'End');add(origin,'Playhead',0)
 const chosen=new Set(pick?.ids)
 for(const lane of ['cues','lines'])(state[lane]||[]).forEach((v,i)=>{
  const skip=lane===track&&moving.has(i),rank=lane===pick?.track&&chosen.has(i)?-1:lane===track?0:1
  if(!skip||edge==='right')add(v.frame,lane==='cues'?'Look':'Lyric',rank,lane,i)
  if(!skip||edge==='left')add(v.end,'Lyric End',rank,lane,i)
  if(lane==='cues'&&!skip&&i&&v.cut!=='cut'&&!v.gap){
   const z=boundary(state.cues,i,clock.frames)
   if(z.span){
    add(z.start,'Transition In',rank+1,lane,i)
    add(Math.round((z.start+z.end)/2),'Transition Center',rank+1,lane,i)
    add(z.end,'Transition Out',rank+1,lane,i)
   }
  }
 })
 if(!excludeRange)for(const f of state.range||[])add(f,'Work Area',0)
 for(const [i,q] of (state.sections||[]).entries()){
  add(q.from,'Section',0,'sections',i);add(q.to,'Section',0,'sections',i)
 }
 for(const [i,q] of (state.markers||[]).entries()){
  add(q.frame,q.kind==='note'?'Note':'Marker',-1,'markers',i);add(q.end,'Marker End',-1,'markers',i)
 }
 return arr.sort((a,b)=>a.f-b.f||a.rank-b.rank)
}
// Distance in CSS pixels keeps the capture radius consistent at any zoom.
// A fast pass goes straight through. On release the exact nearest edit wins.
export function magnet(points,handles,lo,hi,fps){
 let held=null,prior=null,last=0
 return (raw,scale,enabled,stamp,release=false)=>{
  const rounded=clamp(Math.round(raw),lo,hi)
  const speed=stamp!=null&&prior!=null&&stamp>last?Math.abs(raw-prior)*scale/(stamp-last):0
  prior=raw;last=stamp
  if(!enabled||!release&&speed>1.15){held=null;return {delta:rounded}}
  const radius=release?7:Math.max(3,8-speed*5)
  if(!release&&held&&Math.abs(raw-held.delta)*scale<radius+2.5)return held
  let best=Infinity;held=null
  const consider=(pt,base)=>{
   const delta=pt.f-base,d=Math.abs(raw-delta)*scale
   if(delta<lo||delta>hi||d>radius)return
   const cost=d+(release?pt.rank*.001:d<.35?-5:pt.rank*.86)
   if(cost<best){best=cost;held={delta,label:pt.label,frame:pt.f}}
  }
  for(const h of handles){
   const f=raw+h;let a=0,b=points.length
   while(a<b){const i=(a+b)>>1;if(points[i].f<f)a=i+1;else b=i}
   for(let i=a;i<points.length&&(points[i].f-f)*scale<=radius;i++)consider(points[i],h)
   for(let i=a-1;i>=0&&(f-points[i].f)*scale<=radius;i--)consider(points[i],h)
  }
  return held||{delta:rounded}
 }
}
