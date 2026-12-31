import {test} from 'node:test'
import assert from 'node:assert/strict'
import {letterpress,reflow,aspectPose} from '../albums/night-bloom/lettering.js'
import {bloomCues} from '../albums/night-bloom/project.js'
import {recovery} from '../src/modules/recovery.js'

function sample(t,name='Night Bloom',artist='Soft Relay'){
 const ops=[]
 let x,y,r,s,reads=0
 const g={save(){},restore(){},translate(a,b){x=a;y=b},rotate(a){r=a},scale(a,b){assert.equal(a,b);s=a},
  set globalAlpha(v){assert.fail('Unexpected opacity change')},
  measureText(t){reads++;return {width:Array.from(t).length*56}},
  fillText(c){ops.push([c,x,y,r,s])}}
 letterpress(g,1000+778*Math.max(0,t),1000+778*Math.max(0,-t),name,artist,t,()=>{})
 return {ops,reads}
}
test('Each letter gets one continuous path, sampled identically in reverse',()=>{
 const frames=Array.from({length:121},(_,i)=>sample((i-60)/60))
 for(const [i,f] of frames.entries()){
  assert.equal(f.ops.map(x=>x[0]).join(''),'NightBloomSOFTRELAYSR/01')
  if(i)assert.equal(f.reads,0)
  assert.deepEqual(f.ops,sample((i-60)/60).ops)
  for(const [j,op] of f.ops.entries()){
   assert(op.slice(1).every(Number.isFinite)&&op[4]>0)
   if(!i)continue
   const prior=frames[i-1].ops[j]
   assert(Math.hypot(prior[1]-op[1],prior[2]-op[2])<54)
  }
 }
 assert.equal(frames[60].ops[0][2],frames[60].ops[5][2])
 assert(frames[120].ops[5][2]-frames[120].ops[0][2]>100)
 assert.equal(sample(.5,'A\u0301','').ops[0][0],'A\u0301')
 assert(sample(.5,'Light','A'.repeat(120)).ops.every(c=>c.slice(1).every(Number.isFinite)))
})
test('Interrupted format changes stay on the last painted pose, reduced motion lands directly',()=>{
 assert.equal(aspectPose(1),0);assert.equal(aspectPose(16/9),1);assert.equal(aspectPose(9/16),-1)
 let a=reflow(null,'a',-1,1)
 a=reflow(a,'a',1,2);assert(a.moving)
 a=reflow(a,'a',1,321);assert(a.value>-1&&a.value<1)
 const b=reflow(a,'a',0,322);assert.equal(b.value,a.value)
 assert.equal(reflow(b,'a',0,1400).value,0)
 assert.equal(reflow(b,'a',1,330,true).value,1)
 assert.equal(reflow(b,'b',-1,330).value,-1)
})
test('Only reserved factory entries are retired and the practice cues are independent',()=>{
 const list=[{id:'demo'},{id:'starter',trashed:true},{id:'project-copy'},{id:'night-bloom'}]
 const store={getItem:k=>k==='r.recent'?JSON.stringify(list):null}
 const lib=recovery('r.',{},()=>{},()=>({}),store)
 assert.deepEqual(lib.recent(),list.slice(2));assert.deepEqual(lib.recent(true),[])
 const c=bloomCues();c[0].values[0]=5
 assert.equal(bloomCues()[0].values[0],0)
})
