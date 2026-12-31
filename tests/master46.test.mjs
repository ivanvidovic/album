import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {album} from '../albums/american-fable/project.js'
import {master,recordedFrames} from '../albums/american-fable/master.js'
import {prepare,job,resolved,ids} from '../src/modules/outputs.js'
import {fit,plateKey} from '../src/modules/fills.js'
import {followLinks} from '../src/modules/structure.js'
import {baseline} from '../src/modules/sequence.js'
import {suggest} from '../src/modules/suggestions.js'
const song=()=>master({settings:structuredClone(album.settings),recipe:structuredClone(baseline),markers:[]})
test('The uploaded take, lyric sheet, occurrence map and exact frame bounds agree',async()=>{
 const s=song(),sheet=(await readFile('albums/american-fable/lyrics.txt','utf8')).split(/[\n\r]+/).map(l=>l.trim()).filter(Boolean)
 const wav=await readFile('albums/american-fable/master.wav')
 assert.equal(createHash('sha256').update(wav).digest('hex'),'8203502663ab486e55d0f0b41ac5248b9645c54e8bee4db644b6b3b527e6d1f9')
 assert.equal(recordedFrames,5590);assert.equal(sheet.length,36)
 assert.equal(s.lines.length,45);assert.equal(s.words.length,296)
 assert.equal(new Set(s.lines.map(l=>l.id)).size,45)
 for(const [i,l] of s.lines.entries()){
  assert.equal(l.text,l.sourceRow?sheet[l.sourceRow-1]:sheet[12].split(',')[0])
  assert(l.frame>=(s.lines[i-1]?.end??0)&&l.frame<l.end&&l.end<=recordedFrames)
  assert.equal(l.starts.length,l.text.split(/\s+/).length)
  assert(l.starts.every((t,j)=>t>=0&&t<1&&t>(l.starts[j-1]??-1)))
 }
 assert.equal(s.cues[0].frame,0);assert.equal(s.sections.at(-1).to,recordedFrames)
 assert.equal(s.sections.filter(p=>p.type==='Chorus').length,3)
 assert(s.sections.every((p,i)=>s.cues.some(c=>c.frame===p.from&&c.link?.id===p.id)&&p.to===(s.sections[i+1]?.from??recordedFrames)))
 assert.equal(followLinks(s,recordedFrames),0)
})
test('All output ranges stay on the same recording and Canvas stays silent',()=>{
 const s=song()
 prepare(s,recordedFrames)
 for(const id of ids){
  const j=job(s,id,recordedFrames,'American Fable')
  assert(j.count>0&&j.start>=0&&j.count+j.start<=recordedFrames)
  const p=resolved(s,id,recordedFrames).settings
  if(id==='canvas'){assert(!j.audio&&!p.caption);assert.equal(j.count,192)}
  if(id==='youtube'){assert(j.audio&&p.caption);assert.equal(j.count,recordedFrames)}
 }
 const hook=suggest('Hook',s,{frame:0,frames:recordedFrames})
 assert(hook.a>=s.sections[2].from&&hook.b<=s.sections[2].to)
})
test('All 22 photos match the linked assets and preserve mask coverage under rotation',async()=>{
 const dir='albums/american-fable/library/'
 const all=JSON.parse(await readFile(dir+'catalog.json')),linked=JSON.parse(await readFile(dir+'linked.json'))
 assert.equal(new Set(all.map(a=>a.sha256)).size,22)
 assert.equal(linked.length,36);assert.equal(linked.filter(a=>a.fill!=null).length,24)
 for(const file of all){
  assert.equal(createHash('sha256').update(await readFile(dir+file.file)).digest('hex'),file.sha256)
  assert(linked.some(p=>p.fill===file.id&&p.sha256===file.sha256))
  for(let angle=-180;angle<=180;angle+=13)for(const scale of [100,499]){
   const w=746,h=173,q=fit(w,h,file.width,file.height,{angle,scale,x:-100,y:100})
   const u=Math.abs(Math.cos(q.a)),v=Math.abs(Math.sin(q.a))
   assert(file.width*q.z-2*Math.abs(q.x)>w*u+h*v)
   assert(file.height*q.z-2*Math.abs(q.y)>w*v+h*u)
  }
 }
 assert.equal(plateKey(0,1),plateKey(0,0));assert.notEqual(plateKey(1,1),plateKey(1,0))
})
