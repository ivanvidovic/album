import {pair} from './alignment.js';
import {clamp} from '../engine/scene.js';
import {baseline,behavior} from './sequence.js';
import {wordStarts,parseSheet} from './lyrics.js';
import {packed,intervals,loose,spliceArea} from './blocks.js';

export const types=['Intro','Verse','Pre-chorus','Chorus','Bridge','Instrumental','Outro','Custom'];
export const partType=s=>types.find(t=>s.toLowerCase().replace(/[\s-]/g,'').replace(/\d+$/,'')===t.toLowerCase().replace(/-/g,''))||'Custom';
export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export const tags=s=>[...new Set(s.split(/[,|]/).map(x=>x.replace(/[[\]#\n]/g,'').trim()).filter(Boolean))];
export function identify(s){
 s.sections??=[];s.markers??=[];s.savedLooks??=[];
 const used=new Set();
 for(const x of [...s.lines,...s.sections,...s.markers,...(s.cues||[])]){
  if(!x.id||used.has(x.id))x.id=uid();
  used.add(x.id)
 }
 for(const p of s.sections){
  p.type??=partType(p.name);p.tags??=[];p.mode??=p.type==='Chorus'?'variation':'independent';
  p.settings??=behavior(p.type,s.recipe||baseline)
 }
}
export function wordFrame(l,j){
 return l.frame+Math.round((l.end-l.frame)*(wordStarts(l)[j]??0))
}
export function newPart(s,name,from,to){
 const type=partType(name);
 return {id:uid(),name,type,from,to,tags:[],mode:type==='Chorus'?'variation':'independent',settings:structuredClone(behavior(type,s.recipe||baseline))}
}
export function setPart(s,part){
 const {from:a,to:b}=part;
 const other=[];
 for(const x of s.sections){
  if(x.id===part.id)continue;
  if(x.to<=a||x.from>=b){other.push(x);continue}
  if(x.from<a)other.push({...x,to:a});
  if(x.to>b)other.push({...x,from:b,id:x.from<a?uid():x.id})
 }
 s.sections=[...other,part].sort((x,y)=>x.from-y.from)
}
export function mergePart(s,p){
 const i=s.sections.indexOf(p);if(i<0)return;
 const prev=s.sections[i-1],next=s.sections[i+1];
 if(prev)prev.to=p.to;else if(next)next.from=p.from;
 s.sections.splice(i,1)
}
export function shiftBoundary(parts,i,side,f,n){
 const current=parts[i],before=parts[i-1],after=parts[i+1];
 if(side==='left'){
  const shared=before?.to===current.from;
  current.from=clamp(f,shared?before.from+1:before?.to??0,current.to-1);
  if(shared)before.to=current.from
 }else{
  const shared=after?.from===current.to;
  current.to=clamp(f,current.from+1,shared?after.to-1:after?.from??n);
  if(shared)after.from=current.to
 }
 current.review=false
}
export function sheetText(s){
 const headings=s.sections.slice().sort((a,b)=>a.from-b.from),out=[];
 let j=0;
 const heading=p=>out.push('['+p.name+(p.tags?.length?' | '+p.tags.join(', '):'')+']');
 for(const l of s.lines){
  while(j<headings.length&&headings[j].from<=l.frame)heading(headings[j++]);
  out.push(l.text)
 }
 while(j<headings.length)heading(headings[j++]);
 return out.join('\n')
}
export function headings(raw,n){
 const list=[];let i=0,chunk=[];
 for(const t of raw.replace(/\r/g,'').split('\n')){
  const h=t.trim().match(/^\[([^\]]+)\]$/);
  if(!h||/^\d+:|\b(?:ar|ti|length|offset|al|by|re|ve):/i.test(h[1])){chunk.push(t);continue}
  i+=parseSheet(chunk.join('\n'),n).length;chunk=[];
  const [name,...labels]=h[1].split('|');
  if(name.trim())list.push({name:name.trim(),tags:tags(labels.join(',')),i})
 }
 return list
}
export function structureFromSheet(s,raw,n,replace=false){
 const hs=headings(raw,n),old=s.sections,lines=s.lines;
 if(!hs.length){if(replace)s.sections=[];return}
 if(hs.length>n||hs.length>2000)throw Error('Too many section headings.');
 let last=-1;const used=new Set(),sections=[];
 for(const [j,h] of hs.entries()){
  const line=lines[h.i],before=lines[h.i-1],tail=line?.frame??n;
  const lo=before?before.end:0;
  let f=tail,review=false;
  // Several consecutive headings can describe a wordless passage.
  let next=j+1;while(hs[next]?.i===h.i)next++;
  const silent=next>j+1||!line||['Intro','Instrumental','Outro'].includes(partType(h.name))&&tail>lo;
  if(silent){
   f=lo>last?lo:last+Math.max(1,Math.floor((tail-last)/(next-j+(!line?1:0))));
   review=true
  }
  if(!lines.length)f=Math.round(j*n/hs.length);
  const existing=old.find(p=>!used.has(p.id)&&p.name===h.name)||
   (old.length===hs.length&&!used.has(old[j]?.id)?old[j]:null);
  if(existing){
   used.add(existing.id);
   const index=lines.findIndex(l=>l.frame>=existing.from);
   if(!s.awaitingAudio&&!s.conforming&&(index<0?lines.length:index)===h.i||existing.manual&&!replace){f=existing.from;review=existing.review}
  }
  if(!j&&h.i===0&&!existing&&partType(h.name)==='Intro')f=0;
  f=clamp(f,last+1,n-hs.length+j);
  const p=existing?{...existing,name:h.name,from:f,type:existing.name===h.name?existing.type:partType(h.name)}:newPart(s,h.name,f,n);
  if(existing&&existing.type!==p.type){delete p.inherit;Object.assign(p,{settings:behavior(p.type,s.recipe),mode:p.type==='Chorus'?'variation':'independent'})}
  Object.assign(p,{tags:h.tags,review:!!review,explicit:true});
  const prev=sections.at(-1),was=prev&&old.find(x=>x.id===prev.id);
  if(j)prev.to=existing&&was&&was.to<existing.from&&was.to<=f&&was.to>prev.from?was.to:f;
  p.to=existing&&old.at(-1)?.id===existing.id&&existing.to>f?existing.to:n;sections.push(p);last=f
 }
 s.sections=sections
}
// Retain the recorded word starts through a split or join of the sheet.
// A correction with the same line structure is a text edit, never a rescan.
export function retimeText(prior,parsed,frames){
 if(!parsed.length||!prior.length||parsed.some(l=>l.timed))return null;
 const norm=t=>t.trim().replace(/\s+/g,' ').toLowerCase();
 const eq=norm(prior.map(l=>l.text).join(' '))===norm(parsed.map(l=>l.text).join(' '));
 if(eq&&prior.length===parsed.length&&parsed.every((l,i)=>norm(l.text)===norm(prior[i].text)))return prior.map((l,i)=>({...l,text:parsed[i].text}));
 if(eq){
  const marks=prior.flatMap(l=>wordStarts(l).map((_,j)=>({at:wordFrame(l,j),line:l,j})));
  let k=0;const out=[];
  for(const l of parsed){
   const count=l.text.trim().split(/\s+/).length,part=marks.slice(k,k+count);
   const a=part[0],b=part.at(-1);k+=count;
   const frame=a.j?a.at:a.line.frame,end=marks[k]?.line===b.line?marks[k].at:b.line.end;
   if(end<=frame||out.at(-1)?.end>frame)return null;
   const q={...a.line,text:l.text,frame,end,starts:part.map(t=>(t.at-frame)/(end-frame))};
   if(a.j)q.id=uid();
   if(frame!==a.line.frame||end!==a.line.end){q.locked=true;q.review=false}
   out.push(q)
  }
  return out
 }
 if(prior.length!==parsed.length){
  if(!frames)return null;
  const pairs=pair(parsed.map(l=>norm(l.text)),prior.map(l=>norm(l.text)));
  if(!pairs.size)return null;
  const out=[];let a=0,b=0;
  for(const [i,j] of [...pairs.entries(),[parsed.length,prior.length]].sort((x,y)=>x[0]-y[0])){
   if(i>a){
    const before=out.at(-1),after=prior[j];
    const first=b<j?prior[b].frame:before?.end??0;
    const end=b<j?prior[j-1].end:after?.frame??frames;
    if(end-first<i-a)return null;
    for(let k=a;k<i;k++)out.push({...parsed[k],frame:first+Math.floor((end-first)*(k-a)/(i-a)),end:first+Math.floor((end-first)*(k-a+1)/(i-a)),review:true,estimated:true})
   }
   if(prior[j])out.push({...prior[j],text:parsed[i].text});
   a=i+1;b=j+1
  }
  return out
 }
 return prior.map((l,i)=>{
  const text=parsed[i].text;
  if(text===l.text)return {...l};
  const q={...l,text,locked:true,review:false};
  if(wordStarts(l).length!==text.split(/\s+/).length){delete q.starts;q.estimated=true;q.review=true}
  return q
 })
}
export function targetFrame(s,link){
 if(!link)return null;
 const {kind,id,word}=link;
 if(kind==='section')return s.sections.find(x=>x.id===id)?.from;
 if(kind==='marker')return s.markers.find(x=>x.id===id)?.frame;
 if(kind==='beat'||kind==='time')return link.at;
 const l=s.lines.find(x=>x.id===id);
 if(!l)return null;
 if(kind==='word')return wordStarts(l).length>word?wordFrame(l,word):null;
 return l.frame
}
export function advance(q,align){
 const amount=q.cut==='cut'?0:Math.max(0,(q.span||32)-1);
 return align==='end'?amount:align==='center'?Math.round(amount/2):0
}
export function followLinks(s,n){
 const rows=intervals(s.cues,n);
 let issues=0,changed=false;
 for(const [i,x] of rows.entries()){
  const {q}=x;if(!q.link||q.pin||q.gap)continue;
  const at=targetFrame(s,q.link),start=at-advance(q,q.link.align);
  const left=rows[i-1],right=rows[i+1];
  const free=(!left||left.q.gap)&&(!right||right.q.gap);
  const limit=free?(right?.b??n):x.b;
  const end=free?Math.min(limit,start+spanOf(x)):x.b;
  if(at==null||!Number.isInteger(start)||start<0||at>=end||start>=end||start!==x.a&&
     (left?.q.pin||left&&!left.q.gap&&start<=left.a||left?.q.gap&&start<left.a)){
    q.link.issue=true;issues++;continue
  }
  delete q.link.issue;
  if(start===x.a)continue;
  // Roll the boundary between adjacent looks. A gap provides room for
  // moving the entire linked clip when its duration can be retained.
  if(free){
   x.b=end;if(right)right.a=x.b
  }
  x.a=start;if(left)left.b=start;
  changed=true
 }
 if(changed)s.cues=packed(s.cues,n,rows)||s.cues;
 return issues
}
const spanOf=x=>x.b-x.a;
export function copySection(s,n,src,dst,withWords=false){
 const scale=(dst.to-dst.from)/(src.to-src.from);
 const at=f=>Math.round(dst.from+(f-src.from)*scale);
 let merged;
 if(withWords){
  const from=s.lines.filter(l=>l.frame>=src.from&&l.frame<src.to);
  const lines=from.map(l=>({...l,id:uid(),frame:at(l.frame),end:at(Math.min(src.to,l.end)),review:true,locked:false}));
  if(lines.some((l,i)=>l.frame>=l.end||l.end>dst.to||i&&lines[i-1].end>l.frame)||
    s.lines.some(l=>l.frame<dst.to&&l.end>dst.from))return false;
  merged=[...s.lines,...lines].sort((a,b)=>a.frame-b.frame)
 }
 const rows=intervals(s.cues,n),chunks=[];
 for(const x of rows){
  if(x.b<=src.from||x.a>=src.to||x.q.gap)continue;
  const a=at(Math.max(x.a,src.from)),b=at(Math.min(x.b,src.to));
  if(a<b)chunks.push({a,b,q:loose(x.q)})
 }
 const out=spliceArea(s.cues,n,dst.from,dst.to,chunks);
 if(!out)return false;
 if(merged)s.lines=merged;
 s.cues=out;return true
}


// Repair a single omission only when the original copy and timings match.
// Read all cue identities and anchors from the current reference sheet.
export function restoreMissingWord(s,reference,index,word){
 const row=reference.lines[index],parts=row?.text.split(/\s+/)
 if(!parts?.[word]||!word||word>=parts.length-1)return false
 const old=parts.filter((_,j)=>j!==word).join(' ')
 const l=s?.lines?.find(x=>x.id===row.id)
 if(!l||l.locked||!l.timed||l.text!==old||l.frame!==row.frame||l.end!==row.end||l.sourceRow!==row.sourceRow)return false
 const prior=row.starts.filter((_,j)=>j!==word)
 if(!l.starts||l.starts.length!==prior.length||prior.some((x,i)=>Math.abs(l.starts[i]-x)>1e-6))return false
 l.text=row.text;l.starts=row.starts.slice()
 if(typeof s.sourceText==='string')s.sourceText=s.sourceText.replace(old,()=>row.text)
 const offset=reference.lines.slice(0,index).reduce((n,x)=>n+x.starts.length,0)
 const [before,added,after]=reference.words.slice(offset+word-1,offset+word+2)
 const i=s.words?.findIndex(w=>w.s===after.s&&w.w===after.w)??-1,prev=s.words?.[i-1]
 if(i>0&&prev?.w===before.w&&prev.s===before.s&&prev.e===after.s){
  prev.e=added.s
  s.words.splice(i,0,{...added})
 }
 return true
}
