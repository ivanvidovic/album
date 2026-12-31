// Suggestions only propose intervals. They never change the song map or source timings.
export function fitRange(a,b,n,format){
 const count=Math.max(format.min||1,Math.min(format.max||n,n,Math.round(b-a)))
 return [Math.max(0,Math.min(Math.round(a),n-count)),count]
}
export function suggest(kind,s,clock){
 const n=clock.frames,span=Math.min(n,360),parts=s.sections,lines=s.lines
 const nearby=pattern=>parts.find(p=>pattern(p)&&p.from<=clock.frame&&clock.frame<p.to)||parts.find(pattern)
 const chorus=nearby(p=>p.type==='Chorus'||/^chorus/i.test(p.name))
 const region=p=>({a:p.from,b:p.to,reason:p.name})
 const clip=(from,reason)=>{
  const a=Math.max(0,Math.min(n-span,from))
  return {a,b:a+span,reason}
 }
 if(kind==='Chorus')return chorus?region(chorus):clip(0,'Opening')
 if(kind==='Hook'){
  const marked=nearby(p=>/\bhook\b/i.test(p.name)||p.tags?.some(x=>/^hook$/i.test(x)))
  if(marked)return clip(marked.from,'Marked hook')
  const frequencies=new Map()
  const phrases=lines.map(l=>{
   const words=l.text.toLowerCase().match(/[\p{L}\d]+/gu)||[]
   const keys=new Set()
   if(words.length>=2)keys.add(words.join(' '))
   for(let i=0;i+3<=words.length;i++)keys.add(words.slice(i,i+3).join(' '))
   for(const key of keys)frequencies.set(key,(frequencies.get(key)||0)+1)
   return keys
  })
  let best=0,from
  phrases.forEach((keys,i)=>{
   for(const key of keys){
    const count=frequencies.get(key),at=lines[i].frame
    if(count<2)continue
    const score=Math.min(4,count)*Math.min(8,key.split(' ').length)+(chorus&&at>=chorus.from&&at<chorus.to?4:0)
    if(score>best){best=score;from=at}
   }
  })
  if(best)return clip(from,'Repeated lyric')
  if(chorus)return clip(chorus.from,'Chorus opening')
  if(lines.length)return clip(lines[0].frame,'First lyric')
 }
 // Compare windows on a half-second grid. Silent rehearsals only use visual cues.
 const peaks=s.awaitingAudio?null:clock.peaks
 const changes=s.cues.filter(c=>!c.gap).map(c=>c.frame)
 let winner=0,best=-1
 for(let a=0;a+span<=n;a+=12){
  let power=0
  if(peaks?.length)for(let i=0;i<96;i++)power+=peaks[Math.floor((a+span*i/96)*peaks.length/n)]**2/96
  const score=power+Math.min(5,changes.filter(t=>t>=a&&t<a+span).length)*.035
  if(score>best){winner=a;best=score}
 }
 return clip(winner,best<=0?'Opening':peaks?'Energy and Look changes':'Look changes')
}
