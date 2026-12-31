import assert from 'node:assert/strict'
import test from 'node:test'
import {flows,recipe,flowSpec,planFlow,difficult} from '../src/modules/flow.js'
import {readingStrip} from '../src/modules/reading.js'
import {boundary,portions} from '../src/engine/boundary.js'
import {sample} from '../src/engine/cycle.js'
import {master,recordedFrames} from '../albums/american-fable/master.js'
import {album} from '../albums/american-fable/project.js'
import {baseline} from '../src/modules/sequence.js'
const song=()=>master({settings:structuredClone(album.settings),recipe:structuredClone(baseline),markers:[]})
const gate=351.5*Math.PI/2
// Synthetic glyph measurements exercise the real timing map without a DOM.
function strip(lines){
 return readingStrip(lines,gate,140,65,i=>{
  const text=lines[i].text,width=text.length*18,chars=[],at=[]
  let k=0,p=-width/2
  for(const c of text){
   if(c===' ')k++
   else chars.push({k,x:p+9,enter:10,leave:10,width:18})
   p+=18
  }
  for(let j=0;j<=k;j++){
   const word=chars.filter(c=>c.k===j)
   at.push((word.at(-1).x+word[0].x)/2)
  }
  return {width,leading:width/2,trailing:width/2,at,chars,scale:1}
 },[0,recordedFrames])
}
test('Six forward-only, variable speed curves keep the entire take inside their vocal windows',()=>{
 const s=song(),copy=structuredClone(s),paths=new Set()
 assert.equal(s.lyricFlow.master.id,'adaptive')
 assert.deepEqual(flows.map(v=>v.id),['adaptive','relaxed','precise','steady','anticipation','hold'])
 for(const p of flows){
  const base=strip(s.lines),width=base.rows.map(r=>r.q.width)
  const {path,anchors,rows}=planFlow(base,gate,{base:p,sections:[],take:true})
  assert.equal(anchors.length,296)
  assert.deepEqual(rows.map(r=>r.q.width),width)
  const speeds=new Set()
  for(let f=0;f<recordedFrames;f++){
   const step=path.at(f+1)-path.at(f)
   assert(Number.isFinite(step)&&step>=0)
   speeds.add(step.toFixed(3))
  }
  assert(speeds.size>100)
  for(const a of anchors)assert(Math.abs(path.at(a.f)-a.x)<=gate*p.zone/90+.0001,p.id+' word '+a.index)
  paths.add(JSON.stringify(path.x.slice(1100,1180)))
  assert(difficult(s.lines,base,gate).some(v=>v.why.includes('Dense phrasing')))
 }
 assert.equal(paths.size,6);assert.deepEqual(s,copy)
})
test('Format inheritance, local hold and type relief stay deterministic across seeks',()=>{
 const s=song(),part=s.sections[1],original=structuredClone(s.lines)
 s.lyricFlow.formats={reels:{id:'precise'}}
 s.lyricFlow.sections={[part.id]:{id:'hold',tracking:1.3,scale:96}}
 const spec=flowSpec(s,'reels')
 assert.equal(spec.base.id,'precise');assert.equal(flowSpec(s,'youtube').base.id,'adaptive')
 assert.equal(spec.sections[0][0],part.from)
 const a=planFlow(strip(s.lines),gate,spec),b=planFlow(strip(s.lines),gate,spec)
 for(const f of [2380,547,50,100,1,2525,4200,300,2190])assert.equal(a.path.at(f),b.path.at(f))
 assert(a.path.x.every((v,i,x)=>Number.isFinite(v)&&(!i||x[i-1]<=v)))
 assert.deepEqual(original,s.lines)
 assert.equal(recipe({id:'invalid',zone:-9}).zone,12)
 delete s.lyricFlow
 assert.equal(flowSpec(s,'youtube'),null)
})
test('The transition spans both clips and never shifts the song map',()=>{
 const s=song(),q=s.cues[1],cut=q.frame
 const draw=f=>sample(s.cues,f,recordedFrames,album)
 assert.deepEqual(portions(q),[16,16])
 assert.equal(draw(cut-17).idx,0)
 assert.equal(draw(cut-16).before,s.cues[0].values)
 assert.equal(draw(cut-1).progress,.5)
 assert.equal(draw(cut+15).before,null)
 q.placement='end'
 assert.equal(draw(cut-1).progress,1)
 assert.equal(draw(cut).before,null)
 delete q.placement
 assert.equal(draw(cut-1).idx,0);assert.equal(draw(cut).progress,1/32)
 assert.equal(q.frame,cut);assert.deepEqual(portions({...q,cut:'cut'}),[0,0])
})
test('Adjacent effects share every short block without overlapping or overrunning the end',()=>{
 for(const a of ['start','center','end'])for(const b of ['start','center','end'])for(let n=1;n<60;n++){
  const cues=[{frame:0},{frame:8,cut:'ink',placement:a,span:33},{frame:8+n,cut:'tear',placement:b,span:18}]
  const first=boundary(cues,1,11+n),last=boundary(cues,2,11+n)
  assert(first.start>=0&&first.end<=last.start&&last.end<=11+n)
  assert(first.left<=8&&last.right<=3)
 }
})
