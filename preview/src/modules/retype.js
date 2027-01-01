import {pair} from './alignment.js'
import {wordStarts} from './lyrics.js'
const tokens=text=>text.trim().split(/\s+/u).filter(Boolean).map(w=>w.normalize('NFC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,'')||w)
// Keep matched starts fixed. Equal-length substitutions inherit their slots.
// Fill only the holes between preserved anchors, including leading insertions.
export function retype(line,text,emphasis){
 const a=tokens(line.text),b=tokens(text),starts=wordStarts(line)
 const matches=pair(b,a),indices=new Map()
 let x=0,y=0
 for(const [i,j] of [...matches].sort(([i],[j])=>i-j).concat([[b.length,a.length]])){
  if(i-x===j-y)for(let n=x;n<i;n++)indices.set(n,y+n-x)
  if(i<b.length)indices.set(i,j)
  x=i+1;y=j+1
 }
 const times=b.map((_,i)=>starts[indices.get(i)])
 if(times[0]==null){
  const first=times.findIndex(v=>v!=null)
  if(first>0&&times[first]===0)times[first]=undefined
 }
 const weights=wordStarts({text}).concat(1)
 for(let i=0;i<times.length;){
  if(times[i]!=null){i++;continue}
  let next=i+1
  while(next<times.length&&times[next]==null)next++
  const left=Math.max(i-1,0),from=times[left]??0,to=times[next]??1
  for(;i<next;i++)times[i]=from+(to-from)*(weights[i]-weights[left])/(weights[next]-weights[left])
 }
 const result={...line,text,locked:true,review:false,sample:false}
 if(a.length!==b.length||line.starts){
  result.starts=times
  if(indices.size<b.length)result.estimated=true
 }
 let styles=emphasis
 if(emphasis){
  const prefix=line.frame+'/'
  styles=Object.fromEntries(Object.entries(emphasis).filter(([k])=>!k.startsWith(prefix)))
  for(const [i,j] of indices)if(emphasis[prefix+j])styles[prefix+i]=emphasis[prefix+j]
 }
 return {line:result,emphasis:styles}
}
