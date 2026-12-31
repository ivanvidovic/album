import {performanceLines} from './performance.js'
import {album} from './project.js'
import {newPart,sheetText} from '../../src/modules/structure.js'
import {lowdragIndex} from '../../assets/fonts/library.js'

export const masterId='american-fable-take-6b'
export const recordedFrames=Math.ceil(11179736*24/48000)
const frame=s=>Math.round(s*24)
const map=[
 ['Intro',0,0,'cut'],['Verse 1',22.44,1,'tear'],['Chorus 1',52.69,4,'ink'],
 ['Verse 2',87.39,2,'tear'],['Chorus 2',117.99,4,'ink'],
 ['Bridge',148.9,3,'brush'],['Chorus 3',179.39,4,'ink'],['Outro',210.11,0,'tear']
]
export function master(s){
 Object.assign(s,{lyricFlow:{master:{id:'adaptive'}},name:album.title,artist:album.artist,albumCover:'youtube',coverFrame:0,awaitingAudio:false})
 Object.assign(s.settings,{face:lowdragIndex,lyricMode:true,caption:true,canvasStart:frame(52.78)})
 s.lines=performanceLines.map(({text,times,stop,row},k)=>{
  const first=frame(times[0]),end=frame(stop)
  return {text,frame:first,end,id:'take6b-'+k,sourceRow:row,timed:true,starts:times.map(t=>(frame(t)-first)/(end-first))}
 })
 s.words=performanceLines.flatMap(({text,times,stop})=>text.split(/\s+/).map((w,i)=>({w,s:times[i],e:times[i+1]??stop})))
 s.sections=map.map(([name,t],k)=>({...newPart(s,name,frame(t),k===map.length-1?recordedFrames:frame(map[k+1][1])),id:'take6b-section-'+(k<3?k:k+1)}))
 s.cues=map.map(([,t,index,cut],k)=>({id:'take6b-cut-'+(k<3?k:k+1),frame:frame(t),values:album.looks[index].values.slice(),cut,placement:'center',span:32,seed:(k<3?46:47)+k,link:{kind:'section',id:s.sections[k].id,align:'start'},mapBound:true}))
 s.sourceText=sheetText(s)
 return s
}

// Match only the bundled take's obsolete edit. Other corrections to the
// lyric sheet, transitions and unrelated sections do not disqualify it.
export function upgradeFactoryMap(s,history){
 if(!s?.sections?.length||!s.cues?.length)return false
 const id='take6b-section-3',at=frame(83.84),until=frame(87.39)
 const j=s.sections.findIndex(p=>p.id==='take6b-section-2')
 const prev=s.sections[j],h=s.sections[j+1],old=h?.id===id
 const next=s.sections[j+(old?2:1)]
 if(!prev||next?.id!=='take6b-section-4'||next.from!==until||prev.to!==(old?at:until))return false
 const i=s.cues.findIndex(c=>c.id==='take6b-cut-3'),q=s.cues[i]
 if(old){
  if(h.name!=='Instrumental'||h.type!=='Instrumental'||h.manual||h.tags?.length||
   h.from!==at||h.to!==until||s.lyricFlow?.sections?.[id]||
   s.cues.some(c=>c!==q&&c.link?.id===id))return false
  prev.to=h.to
  s.sections.splice(j+1,1)
 }
 if(q?.link?.id===id){delete q.link;delete q.mapBound}
 const discard=i>0&&q.frame===at&&!q.pin&&!q.link&&!q.gap&&!q.manual&&q.seed===49&&
  q.values?.join()===album.looks[5].values.join()&&s.cues[i-1].id==='take6b-cut-2'&&
  s.cues[i+1]?.id==='take6b-cut-4'
 if(!old&&!discard)return false
 if(discard){
  s.cues.splice(i,1)
  // Preserve active selection by identity when restoring pre-upgrade history.
  const shift=n=>n>=i?n-1:n
  if(history){
   history.selected=shift(history.selected)
   const p=history.picked
   if(p?.track==='cues'){
    p.ids=[...new Set(p.ids.map(shift))]
    p.active=shift(p.active);p.anchor=shift(p.anchor)
   }
  }
 }
 for(const k of ['sourceText','sheetDraft'])if(typeof s[k]==='string')
  s[k]=s[k].replace(/^\[Instrumental\][ \t]*\r?\n(?=\s*\[Verse 2(?:\s*\||\]))/m,'')
 return true
}

// Match known test titles across file-name IDs, project UUIDs and old punctuation.
// Do not use artwork, recency, length or a generic "Demo" suffix alone.
export function legacyTest(x){
 if(x.template||[masterId,'demo','starter','american-fable-02-210'].includes(x.id)||x.id.startsWith('edition-'))return false
 const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/\.(wav|mp3|flac|aiff?|m4a|avs)$/,'').replace(/[^a-z0-9]+/g,' ').trim()
 const name=norm(x.name||x.source)
 if(/^(?:02 |2 )?high scalers$/.test(name))return true
 if(/^(?:american fable|the open road) (?:demo|rehearsal|untimed|test)(?: (?:copy )?\d+| copy)?$/.test(name))return true
 if(name==='american fable')return [1056,5040].includes(x.frames)||x.hasAudio===false||/^(02 high scalers|american fable untimed|the open road|road test)$/.test(norm(x.source))
 return name==='the open road'&&x.frames===1056
}
