import {lowdragIndex} from '../../assets/fonts/library.js'
import {newPart,identify} from './structure.js'
import groups from '../../albums/american-fable/official.js'
export function rehearse(s){
 s.name='American Fable · Rehearsal';s.awaitingAudio=true
 let i=0
 for(const [k,g] of groups.entries()){
  const start=i*140
  for(const text of g)s.lines.push({text,id:'af-line-'+(++i),frame:(i-1)*140+12,end:i*140-6,review:true})
  const type=k===2?"Chorus":k===5?"Bridge":"Verse"
  s.sections.push({...newPart(s,['Verse 1A','Verse 1B','Chorus','Verse 2A','Verse 2B','Bridge / Outro'][k],start,i*140),id:'af-part-'+k,type,settings:newPart(s,type,start,i*140).settings,review:true})
 }
 Object.assign(s.settings,{caption:true,lyricMode:true,face:lowdragIndex})
 identify(s);return s
}
export function conform(source,n,m){
 const s=structuredClone(source),at=f=>Math.min(m-1,Math.round(f*m/n))
 if(s.coverFrame!=null)s.coverFrame=at(s.coverFrame)
 for(const [items,a,b] of [[s.lines,'frame','end'],[s.sections,'from','to'],[s.markers,'frame'],[s.cues,'frame']]){
  let last=-1
  for(const x of items||[]){
   x[a]=at(x[a])
   if(b)x[b]=Math.round(x[b]*m/n)
   if(source.awaitingAudio&&items===s.lines){delete x.locked;delete x.timed;delete x.starts}
   if(items===s.markers&&x.end!=null)x.end=Math.round(x.end*m/n)
   if(x.link?.at!=null)x.link.at=at(x.link.at)
   if(b&&x[b]<=x[a]||items===s.cues&&last>=x[a])throw Error('Recording too short to retain the arrangement.')
   last=x[a];if(b)x.review=true
  }
 }
 s.words=[];s.awaitingAudio=false;s.name=s.name?.replace(' · Rehearsal','')||'New recording'
 if(s.range)s.range=[at(s.range[0]),Math.round(s.range[1]*m/n)]
 for(const p of Object.values(s.delivery?.profiles||{}))p.start=at(p.start)
 flowMap(s,m);return s
}

// Rebuild only the spans owned by the song map. Manual edits take priority.
export function flowMap(s,n){
 const spans=s.cues.map((q,i)=>({q,a:q.frame,b:s.cues[i+1]?.frame??n}))
 const moving=spans.filter(({q})=>q.mapBound&&q.link&&!q.pin&&!q.gap)
 if(!moving.length)return
 const fixed=spans.filter(x=>x.q.pin||!moving.includes(x)&&!x.q.gap&&(!x.q.auto||x.q.link))
 const occupied=[...fixed],free=[]
 for(const x of moving){
  const {kind,id}=x.q.link
  const item=(kind==='section'?s.sections:s.lines).find(l=>l.id===id)
  if(!item||!['section','line'].includes(kind))return
  const a=item.from??item.frame,b=item.to??item.end
  if(!(a>=0&&b>a&&b<=n)||fixed.some(t=>t.a<b&&t.b>a))return
  free.push({q:{...x.q,frame:a},a,b})
 }
 free.sort((x,y)=>x.a-y.a)
 if(free.some((x,i)=>i&&x.a===free[i-1].a))return
 for(const [i,x] of free.entries()){
  x.b=Math.min(x.b,free[i+1]?.a??n)
  occupied.push(x)
 }
 for(const t of spans.filter(t=>t.q.auto&&!t.q.pin&&!t.q.gap&&!t.q.link)){
  let a=t.a
  for(const x of free){
   if(x.b<=a||x.a>=t.b)continue
   if(x.a>a)occupied.push({...t,a,b:x.a,q:{...t.q,frame:a}})
   a=x.b
  }
  if(a<t.b)occupied.push({...t,a,q:{...t.q,frame:a}})
 }
 const out=packed(s.cues,n,occupied)
 if(out)s.cues=out
}
import {packed} from './blocks.js'
