// Decide on a handoff for each pair, independent of render order or frame rate.
import {levelAt,clamp} from '../engine/scene.js'
import {wordStarts} from './lyrics.js'
export function joinCues(a,b,tail=0){
 if(!a||!b||a.locked||b.locked||a.end>b.frame||!a.text?.trim()||!b.text?.trim())return false
 const gap=b.frame-a.end
 if(gap===0)return true
 const span=a.end-a.frame,next=b.end-b.frame
 const syllable=l=>(l.end-l.frame)/Math.max(1,l.text.trim().split(/\s+/).length)
 const cadence=Math.min(syllable(a),syllable(b))
 const pressure=clamp((a.text.length*24/Math.max(1,span)-8)/14,0,1)
 const punctuation=/[.!?…]["'”’]*$/.test(a.text.trim())
 const breath=clamp(.46*cadence+2.4*pressure+(punctuation?-1:1),3,Math.min(12,Math.max(4,Math.min(span,next)*.42)))
 // A short residual blink after an adaptive reading hold is also a cut.
 return gap<=breath||gap<=tail+Math.min(4,Math.ceil(breath*.45))
}
export function handoff(state,t,style,range,tail){
 const lines=state.lines
 if(!lines?.length||range&&(t<range[0]||t>=range[1]))return null
 let i=levelAt(lines,t),a=lines[i]
 if(t<a.frame)return null
 if(t<a.end){
  if(!['press','step'].includes(style)||t>=a.frame+wordStarts(a)[0]*(a.end-a.frame))return null
  a=lines[--i]
 }
 const b=lines[i+1]
 if(!a||!b||range&&(a.end<=range[0]||b.frame>=range[1]))return null
 if(state.sections?.some(s=>s.from>=a.end&&s.from<=b.frame&&s.tags?.some(v=>v.toLowerCase()==='no lyrics')))return null
 if(!joinCues(a,b,tail))return null
 const onset=b.frame+wordStarts(b)[0]*(b.end-b.frame)
 if(t>=b.frame&&onset-b.frame>Math.min(8,(b.end-b.frame)*.3))return null
 return a
}
