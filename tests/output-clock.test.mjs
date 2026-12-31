import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Transport} from '../src/engine/audio.js'
function setup(){
 const tr=new Transport(24)
 tr.ctx={currentTime:10,state:'running',baseLatency:.012,outputLatency:.068,
  createBufferSource:()=>({playbackRate:{},connect(){},start(){},stop(){},disconnect(){}})}
 tr.gain={}
 tr.data={}
 tr.duration=233
 tr.start()
 return tr
}
test('Device clock follows audible transients across the master and is not counted twice',()=>{
 const a=setup()
 for(const hit of [.5,1,4,82.125,147,232.875]){
  a.ctx.currentTime=10+hit+.08
  a.ctx.getOutputTimestamp=()=>({contextTime:10+hit,performanceTime:performance.now()})
  const pos=a.position()
  assert(Math.abs(pos.time-hit)<.001)
  assert.equal(pos.frame,Math.round(hit*24))
 }
})
test('Output estimate handles seek, repeat changes and slow review without moving edits',()=>{
 const a=setup()
 a.ctx.currentTime+=1.08
 assert(Math.abs(a.time-1)<1e-5)
 const voice=a.source
 a.setLoop(false)
 assert.equal(a.source,voice)
 a.seek(24*60)
 assert.equal(a.time,60)
 a.ctx.currentTime+=.025
 assert.equal(a.time,60)
 a.ctx.currentTime+=.555
 assert(Math.abs(a.time-60.5)<1e-6)
 a.pause();a.reviewRate=.5;a.start()
 a.ctx.currentTime+=2.08
 assert(Math.abs(a.time-61.5)<1e-6)
})
test('Repeated pauses do not accumulate device latency or change loop phase',()=>{
 const a=setup()
 a.setRange([24,72])
 for(let i=1;i<=7;i++){
  a.ctx.currentTime+=1.08
  a.pause()
  assert.equal(a.elapsedFrame,24*(i+1))
  assert.equal(a.frame,24*(i%2+1))
  a.start()
 }
})
test('No trimming or drift when an output timestamp stalls or is unavailable',()=>{
 const a=setup()
 a.ctx.currentTime+=1.08
 const before=a.time
 a.ctx.getOutputTimestamp=()=>({contextTime:10.98,performanceTime:performance.now()})
 assert.equal(a.time,before)
 a.setLoop(false)
 a.ctx.currentTime+=232
 a.ctx.getOutputTimestamp=()=>({contextTime:12,performanceTime:performance.now()-500})
 assert.equal(a.time,233)
 assert.equal(a.frame,5591)
})
