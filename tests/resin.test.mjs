import {test} from 'node:test'
import assert from 'node:assert/strict'
import {resinField,defaults,playhead,readMotion,soundRegions,responses,surfaces} from '../src/interface/resin.js'

const n=250,width=650,peaks=Float32Array.from({length:n},(_,i)=>i<86||i>=106&&i<173||i>=213?.7:0)
const data=Array.from(peaks,(amp,i)=>({x:(i+.5)/n,amp}))
const clock={duration:25,peaks}

test('detect physical ends, tolerate brief dips and keep silence empty',()=>{
 const regions=[[0,86/n],[106/n,173/n],[213/n,1]]
 assert.deepEqual(soundRegions(peaks,25,40),regions)
 const quiet=peaks.slice();quiet[20]=0;quiet.fill(.002,90,106)
 assert.deepEqual(soundRegions(quiet,25,40),regions)
 assert.deepEqual(soundRegions(new Float32Array(40),25,40),[])
 assert.deepEqual(soundRegions(new Float32Array(40).fill(.001),25,0),[[0,1]])
 assert.equal(readMotion({drift:NaN,lag:-90,neighbor:500}).drift,.5)
 assert.equal(readMotion({lag:-90}).lag,0)
 assert.equal(readMotion({neighbor:500}).neighbor,100)
})

test('center impulses pin every endpoint and leave neighboring islands undisturbed',()=>{
 const keys=['influence','tipLag','rebound','inertia','neighbor']
 for(const [layer,[,tension,recovery]] of surfaces.entries())for(const profile of responses)for(const offset of [-65,0,75]){
  const cfg={...defaults,layer,tension,recovery,offset,...Object.fromEntries(keys.map((k,i)=>[k,profile[i+1]]))}
  const sim=resinField(data,width,70,clock,cfg)
  sim.touch(.03,1,0)
  let pull=0,bend=0,lead=0
  for(let i=1;i<=30;i++){
   sim.touch(.03+.28*Math.sin(Math.PI*i/30),0,i/60)
   sim.advance(i/60)
   for(let j=0;j<n;j++){
    const b=sim.nodes[j]
    if(!b)continue
    assert(Math.abs(b.ry)<=.5&&Number.isFinite(b.mid))
    if(!j||j>=85)assert.equal(Math.abs(b.dx)+Math.abs(b.tip)+Math.abs(b.rx)+Math.abs(b.ry),0)
    if(i===1)lead=Math.max(lead,Math.abs(b.rx)-Math.abs(b.dx))
    pull=Math.max(pull,Math.abs(b.dx));bend=Math.max(bend,Math.abs(b.tip))
   }
  }
  assert(bend>1&&pull>1)
  if(offset<0)assert(lead>0)
  for(let i=31;i<340&&sim.active;i++)sim.advance(i/60)
  assert(!sim.active)
  assert(sim.nodes.every(b=>!b||b.tip===0&&b.dx===0&&b.rx===0&&b.ry===0))
 }
})

test('weighted dragging is bounded, original and reduced motion are direct',()=>{
 const head=playhead(),style={...defaults,styled:true}
 globalThis.matchMedia=()=>({matches:false})
 try{
  head.begin(.1,1000,style);head.move(.8)
  const x=head.sample(performance.now()+16)
  assert(x>=.752&&x<.8)
  head.end(.8)
  assert(head.settling)
  assert.equal(head.display(.05),.05)
  for(const reduced of [false,true]){
   globalThis.matchMedia=()=>({matches:reduced})
   head.begin(.1,1000,{...style,styled:reduced});head.move(.8)
   assert.equal(head.sample(),.8)
   head.end(.8);assert(!head.settling)
  }
 }finally{delete globalThis.matchMedia}
})
