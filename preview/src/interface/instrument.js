// Use the space a dial actually occupies, not percentages of an arbitrary
// full-size track. Native step quantisation remains the last word.
const unit=x=>Math.min(1,Math.max(0,x))
const smooth=x=>unit(x)**2*(3-2*unit(x))
export function detents({min,max,step,home,unit:kind,title='',travel,stops}){
 const marks=[],span=max-min
 if(span<=0||span/step<=12)return marks
 function add(value){
  if(!Number.isFinite(value)||value<min||value>max)return
  const n=min+Math.round((value-min)/step)*step
  if(Math.abs(n-value)>1e-6)return
  const x=(n-min)*travel/span
  if(!marks.some(m=>Math.abs(x-m.x)<12))marks.push({x,value:n})
 }
 add(home)
 if(min<=0&&max>=0)add(0)
 if(stops){for(const n of stops)add(n)
 }else if(kind==='°'||/rotation|angle/i.test(title)){
  for(let k=45;k<=360;k+=45){add(k);add(-k)}
 }else if(kind===' f'||/^(Duration|Length|Start)$/i.test(title)){
  for(const n of [24,48,72,96,120,144,168,192,240,360,480,720,1440,2880,4320])add(n)
  for(const n of [12,36,60,84])add(n)
 }else if(/wind|horizontal|vertical|position|lift|offset.*px/i.test(title)){
  // Positions have a neutral centre. Wind remains continuously reversible.
 }else if(/scale|zoom/i.test(title)){
  for(const n of [100,50,150,200,250,300,400,500])add(n)
 }else if(kind==='%'||/focus|offset|evolution/i.test(title)||min===0&&max===100){
  for(const n of [100,50,25,75,125,150,175,200])add(n)
 }
 return marks
}

// Clutch only at low velocity. Accumulate fractional movement between
// native slider steps. A swift pass spends no time in a detent.
export function response(speed,pxPerStep){
 const fine=Math.min(1,Math.max(.12,pxPerStep/4))
 return fine+(1-fine)*smooth((speed-34)/215)
}
// Dampen tiny adjustments locally. Bound the accumulated difference from
// the hand even during a long slow pull, tapering to zero at both ends.
export function pull(raw,aim,dx,speed,travel,pxPerStep){
 const limit=Math.min(5,Math.max(0,Math.min(aim,travel-aim))*.35)
 const next=raw+dx*response(speed,pxPerStep)
 const value=Math.max(aim-limit,Math.min(aim+limit,next))
 return dx<0?Math.min(raw,value):Math.max(raw,value)
}
export function magnet(x,marks,speed,held){
 const radius=held?4.4:3.1*(1-smooth((speed-145)/420))
 if(!radius||speed>=720)return null
 return marks.find(m=>Math.abs(m.x-x)<=radius)??null
}

// A separate, bounded visual offset. Never writes the value, touches the
// project, schedules a render of the scene or commits an extra edit.
const tails=new WeakMap()
export function stopFeel(r){
 tails.get(r)?.()
}
export function feedback(r,travel,min,span){
 const view=r.ownerDocument.defaultView,reduced=view.matchMedia('(prefers-reduced-motion: reduce)')
 const position=()=>(+r.value-min)*travel/span
 let animation=0,lag=0,target=position(),start=0,release=null,time=0,lit=false
 function light(on){
  if(lit===on)return
  lit=on
  r.parentElement?.classList.toggle('atStop',on)
 }
 function reset(){
  view.cancelAnimationFrame(animation);animation=0
  lag=0;release=null;light(false);r.style.removeProperty('--inertia')
  tails.delete(r)
 }
 function paint(){
  if(Math.abs(lag)<.035){lag=0;r.style.removeProperty('--inertia');return}
  r.style.setProperty('--inertia',lag.toFixed(3)+'px')
  if(!animation)animation=view.requestAnimationFrame(frame)
 }
 function frame(){
  animation=0
  if(!r.isConnected||r.ownerDocument.hidden||reduced.matches||Math.abs(position()-target)>.001)return reset()
  const now=view.performance.now()
  if(release!==null){
   const t=unit((now-release)/106)
   lag=start*(1-t)**3
   if(t===1||Math.abs(lag)<.035)return reset()
  }else lag*=Math.exp(-Math.max(0,now-time)/27)
  time=now;paint()
 }
 function follow(speed,snapped,direct){
  const next=position(),now=view.performance.now()
  const bound=direct||snapped||reduced.matches?0:4*smooth((speed-30)/520)
  const desired=target+lag*Math.exp(-Math.max(0,now-time)/27)
  lag=Math.max(-bound,Math.min(bound,desired-next));time=now;target=next
  light(snapped);paint()
 }
 function end(cancel){
  light(false)
  if(cancel||!lag||reduced.matches)return reset()
  release=view.performance.now();start=lag;tails.set(r,reset);paint()
 }
 return {follow,end}
}
