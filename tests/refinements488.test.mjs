import test from 'node:test'
import assert from 'node:assert/strict'
import {skyRegistration,cloudSampler} from '../src/engine/sky.js'
import {response,magnet,detents,pull} from '../src/interface/instrument.js'
const w=1431,seconds=5590/24,flight=seconds*5*(2.85+11/(1+seconds/20))
test('The American Fable master registers at three turns in either direction',()=>{
 assert(Math.abs(flight-3*w-39.077327)<1e-5)
 for(const sign of [-1,1]){
  const {travel,lock}=skyRegistration(flight*sign,w)
  assert.equal(lock,1);assert.equal(travel,3*w*sign);assert(Math.abs(travel/flight-sign)<.01)
 }
 for(const d of [0,7,-14,8*5*(2.85+11/1.4),w*.8])assert.equal(skyRegistration(d,w).lock,0)
})
test('Cloud sampling is deterministic across the generation handoff, offsets, speed and density',()=>{
 const h=9,stride=w+1020
 const life=new Uint16Array(stride*h),rgb=new Uint8Array(life.length*4)
 for(let i=0;i<life.length;i++){
  const x=(i%stride)%w
  life[i]=(x*131)%4096
  for(let k=0;k<3;k++)rgb[i*4+k]=(x*17+k*40)%256
 }
 const render=cloudSampler({w,h,stride,life,rgb})
 function frame(t,d,x,e,s){
  const c={width:Math.ceil(1018/s),height:Math.ceil(h/s)},out=new Uint8ClampedArray(4*c.width*c.height)
  render(out,c,t,d,x,1018,e,s)
  return out
 }
 for(const d of [flight,-flight,3*w+65,3*w-64,-.05,71,450,-900]){
  for(const e of [0,.35,1,1.24])for(const s of [1,2,3,4]){
   const a=frame(.5,d,218,e,s),b=frame(-.5,d,218,e,s)
   for(let i=0;i<a.length;i++)assert(Math.abs(a[i]-b[i])<=1)
   assert.deepEqual(frame(.1,d,218,e,s),frame(.1,d,218+w,e,s))
  }
 }
 for(const d of [flight,-flight])for(const e of [0,.35,1,1.24]){
  const out=frame(0,d,218,e,1)
  for(let x=0;x<1018;x++)assert.equal(out[x*4],rgb[(218+x)*4])
 }
 assert.notDeepEqual(frame(.24,flight,218,1,1),frame(.24,flight,218,0,1))
})
test('A compact slider reserves close control for slow edits and releases a fast pass',()=>{
 const scale=detents({title:'Scale',min:20,max:220,home:100,step:1,travel:160})
 assert.equal(response(400,.5),1)
 assert(response(10,.5)<.2)
 for(const travel of [64,88,240]){
  let raw=0
  for(let i=1;i<=travel;i++){
   const next=pull(raw,i,1,25,travel,.1)
   assert(next>=raw&&Math.abs(next-i)<=5)
   raw=next
  }
  assert.equal(raw,travel)
 }
 assert.deepEqual(scale.map(x=>x.value),[100,50,150,200])
 assert.equal(magnet(66,scale,50,null).value,100)
 assert.equal(magnet(68,scale,50,true).value,100)
 assert.equal(magnet(69,scale,50,true),null)
 assert.equal(magnet(64,scale,800,true),null)
 for(const travel of [80,150,384]){
  const values=detents({title:'Duration',unit:' f',min:2,max:240,home:32,step:1,travel})
  assert.equal(values[0].value,32)
  for(const a of values)for(const b of values)if(a!==b)assert(Math.abs(a.x-b.x)>=12)
 }
})
