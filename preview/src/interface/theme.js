// One reversible dial for both documents. Each view subscribes before first paint.
export function themeClock(redraw){
 const root=document.documentElement
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let at=+(root.dataset.theme==='dark'),goal=at,frame=0,last=0,child
 function paint(){
  const amount=at*at*(3-2*at)
  const night=(amount*100).toFixed(4)+'%'
  root.style.setProperty('--night',night)
  child?.(night,!!goal,at!==goal)
  if(!child||window.recordsBridge?.moving)redraw()
 }
 function run(now){
  const grid=window.recordsBridge?.gridActive?.()
  const duration=grid?1020:420
  at=goal?Math.min(1,at+Math.max(0,now-last)/duration):Math.max(0,at-Math.max(0,now-last)/duration)
  last=now;paint()
  if(at!==goal)frame=requestAnimationFrame(run)
  else{frame=0;root.classList.remove('toning')}
 }
 return {
  toggle(){
   goal=1-goal
   root.classList.add('toning')
   root.dataset.theme=goal?'dark':'light'
   if(reduced.matches)at=goal
   cancelAnimationFrame(frame);last=performance.now();run(last)
  },
  connect(listener){child=listener;paint()},
  disconnect(){child=null;redraw()}
 }
}
