import {intervals,packed,loose} from './blocks.js';
import {copyTuning} from '../engine/techniques.js';
import {initialize} from '../engine/direction.js';
import {levelAt,hash,clamp} from '../engine/scene.js';
export const modes={
 Instrumental:[3,2,20,8,'ink',108],'Pre-chorus':[3,2,22,7,'step',104],Intro:[8,1,65,25,'cut',70],Verse:[5,1,35,12,'cut',90],Chorus:[2.5,3,12,10,'step',112],Bridge:[3.5,2,5,4,'ink',122],Outro:[7,1,45,45,'cut',80]
};
export const baseline={placement:'center',seed:17,pace:4.5,changes:2,cliffs:30,cover:12,cool:6,weights:[1,1,1,1,1],cut:'step',span:32,mix:100};
export function behavior(name,o=baseline){
 const row=modes[name];if(!row)return {...o};
 const [pace,changes,cliffs,cover,cut,mix]=row;return {...o,pace,changes,cliffs,cover,cut,mix}
}
export function sectionAt(state,frame){return (state.sections||[]).find(x=>x.from<=frame&&frame<x.to)}
export function chooseSection(state,from,to,name){
 const sections=(state.sections||[]).flatMap(q=>q.to<=from||q.from>=to?[q]:[...(q.from<from?[{...q,to:from}]:[]),...(q.to>to?[{...q,from:to}]:[])]);
 if(name!=='Remove')sections.push({from,to,name,settings:{...state.recipe,weights:[...state.recipe.weights]}});
 state.sections=sections.sort((a,b)=>a.from-b.from);
}
// Partition the requested range into genuinely writable intervals first.
// Manual or linked work outside the operation always keeps both boundaries.
export function sequence(state,clock,start,end,mode='regenerate'){
 const cfg={...baseline,...state.recipe},source=state.cues;
 const n=clock.frames??Math.max(end,source.at(-1).frame+1);
 let seed=cfg.seed|0;
 const rand=()=>hash(++seed)/4294967296;
 const base=intervals(source,n),retained=[],open=[],created=[];
 for(const x of base){
  const {q,a,b}=x;
  if(q.pin||q.link||state.only&&!state.only.has(x.i)||mode==='fill'&&!q.gap||a>=end||b<=start){retained.push(x);continue}
  if(a<start)retained.push({...x,b:start});
  if(b>end)retained.push({...x,a:end,q:{...q,cut:'cut'}});
  const l=Math.max(a,start),r=Math.min(end,b);
  if(open.at(-1)?.b===l)open.at(-1).b=r;else open.push({a:l,b:r})
 }
 if(!open.length)return source;
 const sections=state.sections||[],rows=retained.slice();
 const labels=Array.isArray(state.lookNames)?state.lookNames:[];
 // Only filter inferred boundaries. A deliberately short solo, a marked
 // lyric heading or a protected look must remain available to the editor.
 const beat=clamp((clock.beats?.[1]-clock.beats?.[0])||12,6,22)
 const uncertain=new Set(sections.filter(p=>p.review&&!p.manual&&!p.explicit&&!p.tags?.length&&
  p.type==='Instrumental'&&p.to-p.from<beat*4).map(p=>p.from))
 const cuts=[...new Set(sections.flatMap(p=>[p.from,p.to]))].filter(t=>!uncertain.has(t)).sort((a,b)=>a-b);
 const used=source[0].values.map(()=>[]);
 let values=source[levelAt(source,start)].values.slice(),last=-1;
 for(const gap of open){
  if(gap.a!==last)values=source[levelAt(source,Math.max(0,gap.a-1))].values.slice();
  last=gap.b;
  const edges=[gap.a,...cuts.filter(t=>t>gap.a&&t<gap.b),gap.b];
  for(let i=0;i+1<edges.length;i++){
   const a=edges[i],b=edges[i+1],p=sectionAt(state,a);
   const master=p?.type==='Chorus'&&p.mode!=='independent'?sections.find(v=>v.type==='Chorus'&&v.from<p.from):null;
   if(master&&p.mode==='repeat'&&rows.some(x=>!x.q.gap&&x.a<master.to&&x.b>master.from)){
    const scale=(p.to-p.from)/(master.to-master.from);
    const map=f=>Math.round(p.from+(f-master.from)*scale);
    for(const x of rows.slice()){
     if(x.a>=master.to||x.b<=master.from||x.q.gap)continue;
     const u=Math.max(a,map(x.a)),v=Math.min(b,map(x.b));
     if(u<v){
      const q={...loose(x.q),auto:true,frame:u};
      rows.push({a:u,b:v,q});values=q.values.slice()
     }
    }
    continue
   }
   const rule=master&&p.mode==='variation'?master:p;
   const s={...cfg,...(state.override||rule?.inherit?{}:rule?.settings)},names=p?.tags?.map(t=>t.toLowerCase())||[];
   const forced=labels.find(l=>names.includes(l.name.toLowerCase()));
   if(names.includes('slow'))s.pace*=1.65;
   if(names.includes('fast'))s.pace*=.58;
   if(names.includes('sparse'))s.changes=1;
   const countPanels=values.length;
   for(let f=a;f<b;){
    const prev=values.slice(),order=values.map((_,i)=>i);
    for(let j=countPanels-1;j>0;j--){const k=Math.floor(rand()*(j+1));[order[j],order[k]]=[order[k],order[j]]}
    const odds=rand()*100,aim=odds<s.cover?0:odds<s.cover+s.cliffs?1:-1;
    let count=0;
    if(forced)values=forced.values.slice();
    else if(f||source[0].gap)for(const slot of order){
     if(count>=s.changes)break;
     let top=0,pick=-1;
     for(let j=0;j<s.weights.length;j++){
      if(values[slot]===j||f-(used[slot][j]??-1e8)<s.cool*24||!s.weights[j])continue;
      const score=rand()**(1/s.weights[j])+(j===aim?1:0);
      if(score>top){top=score;pick=j}
     }
     if(pick>=0){used[slot][prev[slot]]=f;values[slot]=pick;count++}
    }
    const near=f+Math.max(4,Math.round(24*s.pace*(.77+.46*rand())));
    let next=near,best=6;
    for(const k of clock.attacks||[])if(k>f+3&&Math.abs(k-near)<best){best=Math.abs(k-near);next=k}
    if(!Number.isFinite(next)||next<=f||forced||b-next<Math.max(4,Math.min(beat,Math.round(24*s.pace/3))))next=b;
    const q={frame:f,values:values.slice(),cut:f?s.cut:'cut',span:s.span,placement:cfg.placement||'center',auto:true,seed:hash(seed+f)};
    if(forced)q.lookName=forced.name;
    copyTuning(q,s);rows.push({a:f,b:next,q});created.push([q,s]);f=next
   }
  }
 }
 const result=packed(source,n,rows);
 if(!result)return source;
 initialize(result,created);return result
}
