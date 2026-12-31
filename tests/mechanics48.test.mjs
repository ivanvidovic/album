import test from 'node:test'
import assert from 'node:assert/strict'
import {master,recordedFrames,upgradeFactoryMap} from '../albums/american-fable/master.js'
import {album} from '../albums/american-fable/project.js'
import {baseline} from '../src/modules/sequence.js'
import {newPart,sheetText,structureFromSheet} from '../src/modules/structure.js'
import {applyPlan} from '../src/modules/creative.js'
import {prepare,resolved} from '../src/modules/outputs.js'
import {maximumSpan,boundary} from '../src/engine/boundary.js'
const song=()=>master({settings:structuredClone(album.settings),recipe:structuredClone(baseline),markers:[]})
test('Two maximum centered strokes each own half the middle clip',()=>{
 const q=[{frame:0},{frame:501,placement:'center',cut:'ink'},{frame:901,placement:'center',cut:'tear'}]
 const span=maximumSpan(q,[1,2],1401)
 assert.equal(span,400)
 q[1].span=span;q[2].span=span
 assert.deepEqual([boundary(q,1,1401).end,boundary(q,2,1401).start],[701,701])
 q[1].span=900;q[2].span=1100
 assert.equal(boundary(q,1,1401).right,200)
 assert.equal(boundary(q,2,1401).left,200)
 q[1].span=62
 assert.equal(boundary(q,2,1401).left,369)
})
test('Long transitions survive a plan and leave song and cut frames unchanged',()=>{
 const s=song();prepare(s,recordedFrames)
 const {state}=applyPlan(s,{version:1,album:album.id,ops:[{op:'transition',frame:s.cues[1].frame,span:550}]},{frames:recordedFrames})
 assert.equal(state.cues[1].span,550)
 assert.equal(boundary(state.cues,1,recordedFrames).span,550)
 assert.deepEqual(state.lines,s.lines)
 assert.deepEqual(state.cues.map(c=>c.frame),s.cues.map(c=>c.frame))
})
test('Canvas ignores saved visualizer flags, captions and cut following',()=>{
 const s=song();s.settings.signal=2;s.settings.cycleLooks=true
 prepare(s,recordedFrames,{profiles:{canvas:{cuts:true,lyrics:true,audio:true,start:2000}}})
 const v=resolved(s,'canvas',recordedFrames).settings
 assert.equal(v.signal,0);assert(!v.caption&&!v.cycleLooks);assert.equal(v.canvasStart,2000)
 assert.equal(resolved(s,'youtube',recordedFrames).settings.signal,2)
})
test('Both previous releases lose only the factory interruption, even with unrelated edits',()=>{
 for(const old of [true,false]){
  const s=song(),id='take6b-section-3',frame=2012
  const q={id:'take6b-cut-3',frame,values:album.looks[5].values.slice(),seed:49,cut:'print'}
  s.lines[2].end--;s.cues[1].span=57
  const expected=structuredClone(s)
  if(old){
   s.sections.splice(3,0,{...newPart(s,'Instrumental',frame,s.cues[3].frame),id})
   s.sections[2].to=frame
   Object.assign(q,{link:{kind:'section',id,align:'start'},mapBound:true})
   s.sourceText=sheetText(s)
  }
  s.cues.splice(3,0,q)
  const copy=structuredClone(s);copy.cues[3].pin=true;upgradeFactoryMap(copy)
  assert(copy.cues[3].pin)
  if(old)for(const edit of [x=>x.sections[3].name='Solo',x=>x.sections[3].manual=true,x=>x.sections[3].tags.push('Keep'),x=>x.sections[3].to--]){
   const saved=structuredClone(s);edit(saved);assert.equal(upgradeFactoryMap(saved),false)
  }
  const h={selected:5,picked:{track:'cues',ids:[3,4],anchor:3,active:4}}
  assert(upgradeFactoryMap(s,h));assert.deepEqual(s,expected)
  assert.equal(h.selected,4);assert.deepEqual(h.picked.ids,[2,3])
  assert.equal(upgradeFactoryMap(s),false)
 }
})
test('Respect explicitly headed short solos and leave unmarked vocal rests alone',()=>{
 const s=song()
 s.sections=[];s.lines=[{text:'One',frame:0,end:60},{text:'Two',frame:90,end:170}]
 structureFromSheet(s,'[Verse]\nOne\n[Instrumental]\n[Bridge]\nTwo',180,true)
 assert.deepEqual(s.sections.map(q=>[q.name,q.from,q.to]),[['Verse',0,60],['Instrumental',60,90],['Bridge',90,180]])
 structureFromSheet(s,'[Verse]\nOne\nTwo',180,true)
 assert.equal(s.sections.length,1)
})
