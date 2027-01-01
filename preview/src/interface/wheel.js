// Wheel edits use each slider's ordinary input/change contract. This keeps
// drag, wheel, keyboard, exact values, undo and persistence on the same path.
const signal=(node,type)=>node.dispatchEvent(new Event(type,{bubbles:true}));
function rangeGesture(r){
 let edited=false;
 return {
  step(ticks,fast){
   const n=ticks*(fast?10:1),old=r.value;
   // The nonlinear wiggle dial exposes its unit in artwork pixels.
   if(r.numeric){
    const unit=r.numeric;
    unit.write(unit.read()+n*unit.step)
   }else if(+r.step>0&&+r.step<1&&+r.max-(+r.min)>=10&&
     !/Gap|Hz|time|second|duration|rate|speed|zoom|angle/i.test(r.id)&&Number.isInteger(1/+r.step)){
    const v=+old
    r.value=(n>0?Math.floor(v):Math.ceil(v))+n
   }else if(n>0)r.stepUp(n);
   else r.stepDown(-n);
   if(r.value===old&&!r.parentElement.classList.contains('mixed'))return;
   edited=true;r.classList.add('wheelEdit');signal(r,'input')
  },
  finish(){
   if(!edited)return;
   r.classList.remove('wheelEdit');signal(r,'change')
  }
 }
}
function target(e){
 const node=e.target.closest?.('input[type="range"],[role=slider],.dial output,.localRow output,.strokeFace,.strokeNumbers .measure');
 if(!node||node.closest('[inert],[hidden],:disabled'))return;
 if(node.matches('[role=slider]')&&!node.startWheel)return
 if(node.matches('output'))return node.parentElement.querySelector('input[type="range"]:enabled');
 if(node.classList.contains('strokeFace')){
  const r=node.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  return (node.numbers||node.parentElement).querySelector(Math.hypot(x,y)>r.width*.325?'.spread':'.aim')
 }
 return node
}
export function installWheel(doc=document){
 const win=doc.defaultView;
 let active=null,last=null,timer;
 function finish(){
  clearTimeout(timer);
  const end=active?.gesture;active=null;
  end?.finish()
 }
 function clear(){finish();last=null}
 // Flush first so clicking another control, undoing immediately or collecting
 // a project can never commit a wheel change into the next selection.
 for(const name of ['pointerdown','keydown','blur','pagehide'])win.addEventListener(name,clear,true);
 doc.addEventListener('visibilitychange',clear);
 doc.addEventListener('wheel',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.buttons||!e.cancelable){clear();return}
  const mode=e.deltaMode;
  const delta=e.deltaY||-e.deltaX;
  if(!delta)return;
  const r=target(e),now=performance.now();
  // Keep a scroll that began on bare inspector space scrolling, even when
  // it carries another control underneath a stationary pointer.
  const coast=last&&now-last.time<155&&Math.abs(e.clientX-last.x)<3&&Math.abs(e.clientY-last.y)<3;
  const bypass=!r||r.disabled||(coast&&last.bypass);
  last={time:now,x:e.clientX,y:e.clientY,bypass};
  if(bypass){finish();return}
  e.preventDefault();e.stopPropagation();
  const sign=delta<0?1:-1,amount=Math.abs(delta);
  if(active?.r!==r){
   finish();
   const gesture=r.startWheel?r.startWheel():rangeGesture(r);
   if(!gesture)return;
   active={gesture,r,dir:0,carry:0}
  }
  clearTimeout(timer);timer=setTimeout(finish,420);
  let ticks=1;
  if(mode===0&&amount<40){
   // Give the first movement immediate feedback, then integrate high-rate
   // trackpad packets so a short glide doesn't cause dozens of edits.
   if(active.dir===sign){
    active.carry+=amount;
    ticks=Math.floor(active.carry/28);active.carry-=ticks*28
   }else active.carry=0
  }else{
   active.carry=0;
   ticks=mode===1?Math.round(amount/3):mode===2?1:Math.round(amount/110);
   ticks=Math.min(6,Math.max(1,ticks))
  }
  active.dir=sign;
  if(ticks)active.gesture.step(sign*ticks,e.shiftKey)
 },{capture:true,passive:false})
}
