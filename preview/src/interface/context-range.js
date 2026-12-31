import {clamp} from '../engine/scene.js';

// A floating control owns its pointer through release, even outside its box.
// Keep native range inputs for keyboard, accessibility and numeric editing.
let active=null;
export const adjusting=()=>!!active;
// Use the same guard for slider thumbs and their numeric scrub fields.
// Only install the wheel and keyboard guards for the life of this gesture.
export function guardAdjustment(r,id,finish){
 const box=r.closest('#palette,#quickMenu');
 if(!box)return null;
 const controller=new AbortController(),opts={capture:true,signal:controller.signal};
 active={id,finish};
 box.classList.add('adjusting');
 const block=e=>{e.preventDefault();e.stopImmediatePropagation()};
 for(const name of ['pointerdown','contextmenu'])window.addEventListener(name,block,opts);
 window.addEventListener('wheel',block,{...opts,passive:false});
 window.addEventListener('keydown',e=>{
  if(['Shift','Control','Alt','Meta'].includes(e.key))return;
  if(e.key==='Escape')finish(e);
  block(e)
 },opts);
 return {opts,release(){
  active=null;controller.abort();box.classList.remove('adjusting')
 }}
}

import {detents,pull,magnet,feedback,stopFeel} from './instrument.js'

// Route all editing tracks through their original input/change handlers.
// A drag may start in a popped-out panel or in a rotated Records iframe.
const bound=new WeakSet()
export function bindContextRange(r,home,unit='',angle=()=>0){
 if(bound.has(r))return
 bound.add(r)
 const view=r.ownerDocument.defaultView
 let moved=false
 const emit=type=>r.dispatchEvent(new view.Event(type,{bubbles:true}))
 r.classList.add('instrument')
 r.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
 r.addEventListener('contextmenu',e=>e.preventDefault())
 r.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||active||r.disabled)return
  const lo=+r.min||0,hi=r.max===''?100:+r.max,span=hi-lo,step=+r.step||1
  if(!span)return
  e.preventDefault()
  r.focus({preventScroll:true});stopFeel(r)
  const rect=r.getBoundingClientRect(),rot=(angle()%4+4)%4
  const knob=parseFloat(view.getComputedStyle(r).getPropertyValue('--handle'))||12
  const travel=Math.max(1,(rot%2?rect.height:rect.width)-knob),rate=span/travel
  const coord=event=>[event.clientX-rect.left,event.clientY-rect.top,rect.right-event.clientX,rect.bottom-event.clientY][rot]-knob/2
  const id=e.pointerId,controller=new AbortController()
  const guard=guardAdjustment(r,id,finish),opts=guard?.opts||{capture:true,signal:controller.signal}
  const title=r.getAttribute('aria-label')||r.dataset.editionKey||''
  const marks=r.numeric?.stops?detents({min:lo,max:hi,step,home:r.numeric.stops[0],title:'Wiggle',unit:'px',travel,stops:r.numeric.stops}):
   detents({min:lo,max:hi,step,home,unit,title,travel})
  const feel=feedback(r,travel,lo,span)
  const first=coord(e),initial=(+r.value-lo)/rate
  const grab=Math.abs(first-initial)<=(e.pointerType==='touch'?12:knob/2+2)
  let raw=initial,last=first,t=e.timeStamp,precision=e.shiftKey,held=null,done=false
  let baseline=first,start=+r.value,exact=r.numeric?.read(),changed=false,speed=0,anchor=grab?initial-first:0
  moved=false
  r.classList.add('adjusting','pointerFocus')
  function move(ev){
   if(ev.pointerId!==id||done)return
   if(ev.type==='pointermove'&&!(ev.buttons&1)&&ev.pointerType==='mouse')return finish(ev)
   const x=coord(ev),dx=x-last,dt=Math.max(1,ev.timeStamp-t)
   if(Math.abs(x-first)>3)moved=true
   if(precision!==ev.shiftKey){
    precision=ev.shiftKey;start=+r.value;raw=(start-lo)/rate
    exact=r.numeric?.read();baseline=last;anchor=raw-last;held=null;speed=0
    feel.follow(0,false,true)
   }
   if(!dx&&(ev!==e||grab||precision))return
   const old=r.value
   if(precision){
    if(r.numeric)r.numeric.write(exact+Math.round((x-baseline)/4)*r.numeric.step)
    else r.value=clamp(start+Math.round((x-baseline)/5)*step,lo,hi)
   }else{
    if(ev===e)raw=clamp(x,0,travel)
    else{
     const instantaneous=Math.abs(dx)*1000/dt
     speed+=(instantaneous-speed)*(speed?1-Math.exp(-dt/28):1)
     // Never let a long precision pull accumulate a jump at an endpoint.
     const aim=clamp(x+anchor,0,travel)
     raw=pull(raw,aim,dx,speed,travel,step/rate)
    }
    held=magnet(raw,marks,speed,held)
    r.value=held?held.value:lo+raw*rate
   }
   last=x;t=ev.timeStamp
   if(old!==r.value||r.closest('.mixed')){changed=true;emit('input')}
   feel.follow(speed,!!held,precision||ev===e)
  }
  function finish(ev){
   if(done||ev?.pointerId!=null&&ev.pointerId!==id)return
   if(ev?.type==='pointerup')move(ev)
   done=true
   guard?.release();controller.abort();r.classList.remove('adjusting')
   if(r.hasPointerCapture(id))r.releasePointerCapture(id)
   feel.end(ev?.type!=='pointerup')
   if(changed&&r.isConnected)emit('change')
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,finish,opts)
  view.addEventListener('blur',finish,opts)
  view.addEventListener('pointermove',move,opts)
  if(r.isConnected)r.setPointerCapture(id)
  move(e)
 }
 r.addEventListener('input',()=>{if(!r.classList.contains('adjusting'))stopFeel(r)})
 r.addEventListener('keydown',()=>r.classList.remove('pointerFocus'))
 r.addEventListener('blur',()=>r.classList.remove('pointerFocus'))
 r.addEventListener('dblclick',e=>{if(moved&&e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}},true)
}
