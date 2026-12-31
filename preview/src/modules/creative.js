// Versioned, data-only editing operations. This module is shared by the
// running editor and offline .avs tools. Never evaluate code from a plan.
import {keepPins,refreshGaps} from './blocks.js';
import {album} from './project-defaults.js';
import {bloomId,bloomLooks,isBloom} from '../../albums/night-bloom/project.js'
import {driveRows} from './drive-controls.js';
import {presets,known} from '../engine/techniques.js';
import {isPaint,author} from '../engine/direction.js';
import {panelChanges,levelAt} from '../engine/scene.js';
import {visualChoices} from './analysis.js';
import {baseline,sequence} from './sequence.js';
import {ids,outputs,paired,localFrame,detach} from './outputs.js';

const has=(o,k)=>Object.hasOwn(o,k);
const fields=Object.fromEntries([...album.controls,...album.scales,...driveRows.sky,
 ['wiggleHz','Frequency',.1,24,.1,' Hz'],['size','Type size',18,102,1,' px'],
 ['spacing','Tracking',-4,32,.5,' px'],['lift','Baseline',-75,260,1,' px'],
 ['gain','Audio response',0,200,1,'%'],['marqueeSpeed','Marquee',10,420,1,' px/s'],
 ['marqueeGap','Gap',.25,6,.05,' em']].map(([key,label,min,max,step,unit])=>[key,{label,min,max,step,unit}]));
const motions=['hold','scroll','crawl','step','karaoke','press'];
const booleans=['normalizeLyrics','independent','caption','lightInk','lyricMode'];
const cuts=Object.keys(presets);
const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&[null,Object.prototype].includes(Object.getPrototypeOf(o));
function check(ok,why){if(!ok)throw new TypeError(why)}
function keys(o,list){
 check(plain(o),'Expected a JSON object');
 for(const k of Object.keys(o))check(list.includes(k),'Unknown field '+k)
}
function num(x,min,max,key,step=1){
 check(Number.isFinite(x)&&x>=min&&x<=max&&(!step||Math.abs((x-min)/step-Math.round((x-min)/step))<1e-6),
  key+' must be '+min+'…'+max+(step?' in steps of '+step:''));return x
}
function vector(v){
 check(Array.isArray(v)&&v.length===album.slots.length&&Array.from(v).every(n=>Number.isInteger(n)&&n>=0&&n<album.choices),'Expected six image indices from 0 to 4');
 return v.slice()
}
export function catalog(){
 return structuredClone({version:1,album:album.id,rate:album.fps,slots:album.slots,looks:album.looks,
  controls:fields,booleans,motions,printFps:[6,8,12,24],visualizers:visualChoices,
  transitions:Object.fromEntries(Object.entries(presets).map(([id,[name,short,control,min,max,step,initial,unit]])=>
    [id,{name,control,min,max,step,initial,unit,directional:isPaint(id)}])),
  formats:ids.map(id=>({id,name:outputs[id].name,size:outputs[id].size})),
  operations:['look','transition','generate','settings','visual','frame','queue']})
}
export function checkState(s,frames){
 check(plain(s)&&plain(s.settings)&&Array.isArray(s.cues)&&s.cues[0]?.frame===0&&Array.isArray(s.lines),'Missing settings, cues at zero or lyric array');
 if(frames!=null)num(frames,1,Number.MAX_SAFE_INTEGER,'frames');
 let last=-1;
 for(const q of s.cues){
  num(q.frame,last+1,(frames??Number.MAX_SAFE_INTEGER)-1,'cue frame');last=q.frame;vector(q.values);
  if(q.cut!=null)check(known(q.cut),'Unknown transition '+q.cut)
 }
 return s
}
export function inspectState(s,frames){
 checkState(s,frames);
 const cards=s.cues.map((q,i)=>({id:q.id,frame:q.frame,values:q.values,cut:q.cut,span:q.span,placement:q.placement||'start',pin:!!q.pin,gap:!!q.gap,auto:!!q.auto,link:q.link,lookName:q.lookName,tags:q.tags,note:q.note,
  changes:panelChanges(s.cues[i-1]?.values,q.values,isBloom(s)?null:album.panelIds)}));
 return structuredClone({album:isBloom(s)?bloomId:album.id,lyricFlow:s.lyricFlow,rate:album.fps,frames:frames??null,cues:cards,lyricCount:s.lines.length,awaitingAudio:!!s.awaitingAudio,lineAnchors:s.lines.map(({id,frame,end,review})=>({id,frame,end,review})),
  sections:(s.sections||[]).map(({id,name,from,to,type,tags,mode})=>({id,name,from,to,type,tags,mode})),markers:s.markers||[],savedLooks:s.savedLooks||[],range:s.range,
  visual:s.settings.signal||0,cover:!!s.cover,queue:s.delivery?.queue||[],
  framesByOutput:s.delivery&&Object.fromEntries(ids.filter(id=>s.delivery.profiles?.[id]?.frame).map(id=>[id,
   Object.fromEntries(['Zoom','X','Y'].map(k=>[k,localFrame(s,id,k)]))])),
  controls:Object.fromEntries([...Object.keys(fields),...booleans,'printFps','lyricMotion'].map(k=>[k,s.settings[k]]))})
}
function tune(q,op,list,frames){
 if(has(op,'placement')){check(['start','center','end'].includes(op.placement),'Unknown placement');q.placement=op.placement}
 if(has(op,'cut')){check(cuts.includes(op.cut),'Unknown transition');q.cut=op.cut}
 if(has(op,'span'))q.span=num(op.span,2,Math.max(2,frames??Number.MAX_SAFE_INTEGER),'span');
 if(has(op,'seed'))q.seed=num(op.seed,0,4294967295,'seed');
 if(has(op,'strength')){
  const d=presets[q.cut];check(d?.[2],'This transition has no strength control');
  q.tuning={...q.tuning,[q.cut]:num(op.strength,d[3],d[4],d[2],d[5])}
 }
 if(has(op,'tearMix')){
  check(q.cut==='tear','tearMix needs tear');
  q.tuning={...q.tuning,tearMix:num(op.tearMix,0,100,'tearMix')}
 }
 if(has(op,'angle')||has(op,'spread')){
  check(isPaint(q.cut),'Stroke direction needs a brush or roller');
  if(has(op,'angle'))num(op.angle,0,359,'angle');
  if(has(op,'spread'))num(op.spread,0,180,'spread');
  author(list,[q],{action:'sample',angle:op.angle,spread:op.spread})
 }
}
function settings(s,values){
 keys(values,[...Object.keys(fields),...booleans,'printFps','lyricMotion']);
 for(const [k,v] of Object.entries(values)){
  if(booleans.includes(k))check(typeof v==='boolean','Expected boolean '+k);
  else if(k==='printFps')check([6,8,12,24].includes(v),'Invalid print rate');
  else if(k==='lyricMotion')check(motions.includes(v),'Invalid lyric motion');
  else{const {min,max,step}=fields[k];num(v,min,max,k,k==='wiggle'?0:step)}
  if(k==='wiggle'||k==='wiggleHz')delete s.wiggleFps;
  s[k]=v
 }
}
const parameters=['cut','placement','span','seed','strength','tearMix','angle','spread'];
function operate(s,op,frames,attacks){
 check(plain(op),'Expected an operation');
 const d=s.delivery;
 switch(op.op){
  case 'look':case 'transition':{
   const look=op.op==='look';
   keys(op,['op','frame',...parameters,...(look?['name','values','pin']:[])]);
   const f=num(op.frame,0,(frames??(s.cues.at(-1).frame+1))-1,'frame');
   const i=levelAt(s.cues,f);let q=s.cues[i];
   if(q.frame!==f){
    check(look,'Transition needs an existing cue');check(!q.pin,'Inside a pinned block');
    q={frame:f,seed:f,span:32,cut:'step',placement:s.recipe?.placement||'center'};s.cues.splice(i+1,0,q)
   }
   check(!q.pin,'Pinned cue at '+f);if(look){delete q.gap;delete q.auto;delete q.lookName}
   if(look){
    check(has(op,'name')!==has(op,'values'),'Give one look name or values vector');
    q.values=vector(has(op,'name')?(isBloom(s)?bloomLooks:album.looks).find(item=>item.name.toLowerCase()===String(op.name).toLowerCase())?.values:op.values)
   }
   if(!f)check(look&&(!has(op,'cut')||op.cut==='cut')&&!['strength','tearMix','angle','spread','span'].some(k=>has(op,k)),'Frame zero has no incoming transition');
   tune(q,op,s.cues,frames);
   if(has(op,'pin')){check(typeof op.pin==='boolean','Expected pin boolean');q.pin=op.pin}
   break
  }
  case 'generate':{
   keys(op,['op','from','to','seed','pace','changes','cut','span']);
   const from=num(op.from,0,(frames??s.cues.at(-1).frame+1)-1,'from');
   const to=num(op.to,from+1,frames??s.cues.at(-1).frame+1,'to');
   check(to-from<=24*3600,'Generate at most one hour per operation');
   const recipe={...baseline,...s.recipe,seed:num(op.seed,0,4294967295,'seed')};
   if(has(op,'pace'))recipe.pace=num(op.pace,.5,60,'pace',.1);
   if(has(op,'changes'))recipe.changes=num(op.changes,1,album.slots.length,'changes');
   tune(recipe,op,[],frames);
   const safe=r=>Number.isFinite(r?.pace)&&r.pace>0&&Array.isArray(r?.weights)&&r.weights.length>=album.choices;
   check(safe(recipe)&&(s.sections||[]).every(x=>!x.settings||safe(x.settings)),'Invalid saved generator settings');
   s.cues=sequence({...s,recipe,lookNames:[...(isBloom(s)?bloomLooks:album.looks),...s.savedLooks||[]]},{attacks,frames},from,to);
   break
  }
  case 'settings':keys(op,['op','values']);settings(s.settings,op.values);break;
  case 'visual':{
   keys(op,['op','id']);check(visualChoices.some(v=>v.id===op.id),'Unavailable visualizer');
   s.settings.signal=op.id;s.cover=false;break
  }
  case 'frame':{
   keys(op,['op','id','scale','x','y']);check(ids.includes(op.id)&&d?.profiles?.[op.id]?.frame,'Unknown or missing output');
   detach(s,op.id);const f=d.profiles[op.id].frame;
   for(const [k,axis] of [['scale','Zoom'],['x','X'],['y','Y']])if(has(op,k))f[axis]=num(op[k],k==='scale'?100:-100,k==='scale'?240:100,k);
   for(const k of ['wide','tall'])if(op.id===(k==='wide'?'youtube':'canvas')){
    for(const axis of ['Zoom','X','Y'])s.settings[k+axis]=localFrame(s,op.id,axis)
   }
   break
  }
  case 'queue':{
   keys(op,['op','ids']);check(d&&Array.isArray(op.ids)&&op.ids.every(id=>ids.includes(id)),'Unknown output in queue');
   d.queue=paired(op.ids);break
  }
  default:throw new TypeError('Unknown operation '+op.op)
 }
}
export function applyPlan(source,plan,{frames,attacks=[]}={}){
 keys(plan,['version','album','ops']);
 check(plan.version===1&&(plan.album===album.id||isBloom(source)&&plan.album===bloomId),'Plan version or album mismatch');
 check(Array.isArray(plan.ops)&&plan.ops.length>0&&plan.ops.length<=256,'Expected 1…256 operations');
 checkState(source,frames);
 const state=structuredClone(source);
 for(const [i,op] of plan.ops.entries()){
  try{operate(state,op,frames,attacks)}catch(e){throw new TypeError('Operation '+(i+1)+': '+e.message)}
 }
 checkState(state,frames);
 refreshGaps(state.cues);check(keepPins(source.cues,state.cues,frames??1e12),'Pinned interval changed');
 const map=s=>new Map(s.cues.map(q=>[q.frame,JSON.stringify(q)])),a=map(source),b=map(state);
 for(const q of source.cues)if(q.pin)check(a.get(q.frame)===b.get(q.frame),'Pinned cue changed');
 const changedFrames=[...new Set([...a.keys(),...b.keys()])].filter(f=>a.get(f)!==b.get(f)).sort((x,y)=>x-y);
 return {state,report:{changed:JSON.stringify(source)!==JSON.stringify(state),changedFrames,
  pinned:state.cues.filter(q=>q.pin).map(q=>q.frame),result:inspectState(state,frames)}}
}
