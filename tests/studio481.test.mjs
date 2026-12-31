import test from 'node:test'
import assert from 'node:assert/strict'
import {magnet,snapPoints} from '../src/modules/edit.js'
import {sequence,baseline} from '../src/modules/sequence.js'
import {legacyTest,masterId} from '../albums/american-fable/master.js'
import {Transport} from '../src/engine/audio.js'
import {spanLimits,boundary} from '../src/engine/boundary.js'
test('Project cleanup only matches obsolete test items, independent of UUID',()=>{
 const old=(name,frames=5000,x={})=>legacyTest({name,frames,id:'project-99',...x})
 for(const n of ['02–High Scalers','02-High Scalers.wav','American Fable · Demo','American Fable (Untimed)'])assert(old(n))
 assert(old('American Fable',5040));assert(!old('American Fable',5590));assert(!old('American Fable',5040,{id:masterId}))
 for(const n of ['Demo','American Fable · Final','American Fable · Demo Remix','02-High Scalers Remix','High Water'])assert(!old(n))
 assert(!old('High Scalers',5184,{template:true}))
})
test('Snap uses editorial points across zoom levels and ignores ruler ticks, beats and transients',()=>{
 const state={cues:[{frame:0},{frame:201,cut:'ink',span:32,placement:'center'}],lines:[{frame:88,end:121}],sections:[{from:144,to:309}],markers:[{frame:333}],range:[54,444]}
 const clock={frames:522,attacks:[380],beats:[75,89]}
 const points=snapPoints(state,clock,null,new Set(),null)
 assert.deepEqual(points.map(p=>p.f),[0,0,54,88,121,144,185,201,201,217,309,333,444,522])
 for(const zoom of [.4,1,3,9]){
  const f=magnet(points,[0],0,521,24)
  assert.equal(f(201+3/zoom,zoom,true).delta,201)
  assert.equal(f(202.9,zoom,false).delta,203)
  assert.equal(f(380,zoom,true).delta,380)
  assert.equal(f(384,zoom,true,1).label,undefined)
  assert.equal(f(214,zoom,true,5).delta,214)
  assert.equal(f(217-3/zoom,zoom,true,6,true).delta,217)
 }
})
test('Max honors per-cut lengths, centered shares, pin protection and mixed placement',()=>{
 const q=[{frame:0},{frame:520,cut:'tear',placement:'center'},{frame:620,cut:'ink',placement:'center'},{frame:1000,cut:'ink',placement:'start'},{frame:1400,cut:'print',placement:'end',pin:true,span:270}]
 const caps=spanLimits(q,[0,1,2,3,4],1700)
 assert.deepEqual([...caps].sort(),[[1,100],[2,100],[3,130]])
 for(const [i,v] of caps)q[i].span=v
 const spans=q.map((x,i)=>boundary(q,i,1700))
 assert.equal(spans[4].span,270)
 assert(spans.slice(1).every((s,i)=>s.start>=spans[i].end))
})
test('Auto preserves a short explicit passage and avoids an inferred sliver',()=>{
 const s={cues:[{frame:0,values:[0,0,0,0,0,0],cut:'cut'}],recipe:{...baseline,pace:30},sections:[{from:0,to:100,type:'Verse'},{from:100,to:115,type:'Instrumental',review:true},{from:115,to:260,type:'Verse'}]}
 const frames=()=>sequence(s,{frames:260,beats:[0,12]},0,260).map(q=>q.frame)
 assert.deepEqual(frames(),[0,115]);s.sections[1].explicit=true;assert.deepEqual(frames(),[0,100,115])
})
test('Range synchronization and repeat toggles leave uninterrupted audio on its existing source',()=>{
 const t=new Transport(24),node={loop:true}
 Object.assign(t,{source:node,ctx:{currentTime:14},epoch:0,duration:50,range:[0,240]})
 assert.equal(t.time,4);t.setRange([0,240]);t.setLoop(false)
 assert.equal(t.time,4);assert.equal(t.elapsedFrame,336)
 t.ctx.currentTime++;t.setLoop(true);assert.equal(t.time,5);assert.equal(t.source,node);assert.equal(t.elapsedFrame,360)
})
import {previewSize} from '../src/interface/pixels.js'
test('Auto preview geometry stays constant under software playback pressure',()=>{
 const r={width:1280,height:720},dims=(quality,play)=>previewSize(16/9,r,quality,6,play,1)
 assert.deepEqual(dims('auto',true),[1280,720])
 assert.deepEqual(dims('auto',false),[1280,720])
 assert.deepEqual(dims('full',true),[1280,720])
 assert.deepEqual(dims('low',true),[640,360])
})
test('Auto holds both Compare apertures while load changes at different zoom levels',()=>{
 for(const aspect of [16/9,9/16,1,3/4,4/5,3.4]){
  for(const width of [186,343,698,1086,1280,1660,2316,3200]){
   for(const scale of [1,1.25,1.5,2]){
    const r={width,height:width/aspect}
    const parked=previewSize(aspect,r,'auto',0,false,scale)
    for(let level=0;level<=6;level++){
     assert.deepEqual(previewSize(aspect,r,'auto',level,true,scale),parked)
    }
   }
  }
 }
})
