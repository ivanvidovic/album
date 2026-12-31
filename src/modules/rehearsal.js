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
export {conform,flowMap} from './arrangement.js'
