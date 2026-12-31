import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordPreferences} from '../src/modules/record-preferences.js'

test('Grid and Slide are independent fallbacks for fresh or incomplete profiles',()=>{
 for(const raw of [undefined,null,{},'bad',[],{layout:-1,effect:'3',variant:9}]){
  const s=recordPreferences(raw)
  assert.deepEqual([s.layout,s.effect,s.variant],[7,3,3])
 }
 assert.equal(recordPreferences({layout:2}).effect,3)
 assert.equal(recordPreferences({effect:0}).layout,7)
 assert.equal(recordPreferences({variant:0}).effect,0)
 assert.equal(recordPreferences({effect:1}).variant,1)
 assert.equal(recordPreferences({effect:null,variant:2}).variant,2)
 assert.equal(recordPreferences({repeat:true}).repeatMode,2)
})
test('All 32 layout/transition pairs survive a round trip, including zero and false',()=>{
 for(let layout=0;layout<8;layout++)for(let effect=0;effect<4;effect++){
  const last={layout,effect,variant:effect,level:0,auto:false,mockups:false,muted:true,
   angle:0,byLayout:{0:0,3:2,5:3,6:4},idle:4,quality:1,mockCount:27,repeatMode:0,custom:'kept'}
  const result=recordPreferences(JSON.parse(JSON.stringify(recordPreferences(last))))
  for(const [k,v] of Object.entries(last))assert.deepEqual(result[k],v,k)
 }
})
