import {strokeAt} from './boundary.js'
import {strength,shapeSeed,tearMix} from './techniques.js';
import {heading} from './direction.js';
import {clamp,levelAt,poseAt,panelChanges} from './scene.js';
import {spanDefault,transfer,warmTransition} from './transfer.js';

// A loop samples frames [start, start + count). There is no extra copy of
// frame zero in the file. Only delivery boards that follow cuts need a join.
export function closing(cues,start,count,phase,frames){
 const end=start+count;
 const last=cues[levelAt(cues,Math.min(end,frames)-1)];
 // Give the outgoing transition its normal duration where possible. When
 // the last cue lands late, share the time between arrival and return.
 const room=Math.max(10,Math.floor((end-last.frame)/2));
 const span=Math.min(Math.floor(count/3),room,clamp(last.span||spanDefault,10,48));
 const t=clamp((phase-(count-span)+1)/span,0,1);
 const kind=['cut','step',undefined].includes(last.cut)?'ink':last.cut;
 return {mix:t*t*(3-2*t),kind,stroke:last.stroke,tuning:last.tuning,seed:(shapeSeed(last)^0x28157)>>>0,span}
}

export function sample(cues,at,frames,album,override,lead=0){
 const index=levelAt(cues,at)
 const timing=strokeAt(cues,index,at,frames)
 const idx=override?index:timing.i,cue=cues[idx],span=Math.max(1,timing.span)
 const values=override||poseAt(cues,at,album.order,frames,album.panelIds);
 // If the selection opens mid-stroke, the closing mask reveals the
 // corresponding lead-in. The last sample precedes the opening by one
 // frame, so the stroke never freezes for a beat at the join.
 const elapsed=at-timing.start+1;
 const progress=Math.max(0,elapsed-(elapsed<=span?lead:0))/span;
 const before=idx>0&&timing.span>0&&!override&&cue.cut!=='step'&&cue.cut!=='cut'&&progress<1?cues[idx-1].values:null;
 return {idx,cue,values,before,progress,mask:panelChanges(before,values,album.panelIds)}
}

// Use the same paper masks on the return pass. A trim can start or end
// inside another stroke. Keep those two in-progress impressions separate
// from the return buffers, including when rendering out of order.
export function impressions(scene,sy=1){
 let forward,opening,join,savedKey='',saved;
 function apply(pass,s,live=false){
  return pass(s.before,s.values,s.cue.cut,shapeSeed(s.cue),s.progress,s.mask,null,null,heading(s.cue),live,strength(s.cue),tearMix(s.cue))
 }
 return function paint(now,head,tail,warm){
  const a=now.mask?apply(forward??=transfer(scene,sy),now,warm):null;
  if(!head)return a;
  const changes=panelChanges(now.values,head.values,scene.panelIds)|now.mask|head.mask;
  if(!changes)return a;
  const {mix,kind,seed,stroke,tuning}=tail;
  if(!mix){
   if(warm)warmTransition(scene,now,{values:head.values,cut:kind,seed,stroke,tuning},changes,sy);
   return a
  }
  let b=null;
  if(head.mask){
   const key=[scene.photos?.revision,head.before,head.values,head.cue.cut,shapeSeed(head.cue),strength(head.cue),tearMix(head.cue),heading(head.cue),head.progress].join('/');
   if(savedKey!==key){saved=apply(opening??=transfer(scene,sy),head);savedKey=key}
   b=saved
  }
  if(mix===1)return b;
  join??=transfer(scene,sy);
  return join(now.values,head.values,kind,seed,mix,changes,a,b,heading({cut:kind,stroke}),false,strength({cut:kind,tuning}),tearMix({tuning}))
 }
}
