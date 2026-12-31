// This band edits a delivery trim. The song's work area and its cues are untouched.
import {clamp} from '../engine/scene.js';
import {magnet,snapPoints} from '../modules/edit.js';
import {outputs,profile,timeRange} from '../modules/outputs.js';
const $=id=>document.getElementById(id);
export function limits(state,id,frames){
 const p=profile(state,id),info=outputs[id],[a,n]=timeRange(p,frames);
 return {a,n,b:a+n,min:info.min||1,max:info.max||frames,loop:!!info.min}
}
export function trim(state,id,frames,start,count,full=false){
 const p=profile(state,id),it=outputs[id],min=it.min||1;
 p.manualRange=true;
 p.full=full&&!it.min;
 p.start=clamp(Math.round(start),0,Math.max(0,frames-1));
 p.count=clamp(Math.round(count),min,it.max||frames-p.start);
 if(it.apple)Object.assign(profile(state,id==='apple11'?'apple34':'apple11'),{start:p.start,count:p.count,manualRange:true})
}
export function rangeGesture(state,id,clock,op){
 const n=clock.frames,{a,b,min,max,loop}=limits(state,id,n);
 // Silent loops may extend beyond a short recording. The range can still
 // be edited numerically. For movement, keep the entire interval in view.
 let handles,lo,hi;
 if(op==='in'){
  handles=[a];lo=Math.max(0,b-max)-a;hi=Math.min(n-1,b-min)-a
 }else if(op==='out'){
  handles=[b];lo=a+min-b;hi=Math.min(a+max,Math.max(n,loop?a+min:n,b))-b
 }else{
  handles=[a,b];lo=-a;hi=Math.max(0,n-b)
 }
 const snap=magnet(snapPoints(state,clock,null,new Set(),clock.frame,''),handles,lo,hi,24);
 return (d,u,enabled,stamp)=>{
  const hit=snap(d,u,enabled,stamp),start=op==='out'?a:a+hit.delta,end=op==='in'?b:b+hit.delta;
  return {start,count:end-start,hit}
 }
}
export function installOutputRange(api,clock){
 const band=$('outputRange'),rail=$('timeline'),scroll=$('scroll');
 let drag=null,auto=0;
 const unit=()=>rail.clientWidth/clock.frames;
 function refresh(){
  const id=api.current();
  band.hidden=!id;
  if(!id)return;
  const {a,b,n,min,max}=limits(api.state(),id,clock.frames);
  band.style.left=100*a/clock.frames+'%';band.style.width=100*Math.min(n,clock.frames-a)/clock.frames+'%';
  band.classList.toggle('compact',band.offsetWidth<38);
  band.classList.toggle('atStart',a*unit()<12);
  band.classList.toggle('atEnd',(clock.frames-b)*unit()<12);
  $('rangeTitle').lastChild.textContent=outputs[id].short;
  for(const el of band.children){
   const op=el.dataset.rangeOp,edge=op==='out',v=edge?b:a;
   el.setAttribute('aria-valuenow',v);el.setAttribute('aria-valuetext',v+' frames');
   el.setAttribute('aria-valuemin',edge?a+min:op==='in'?Math.max(0,b-max):0);
   el.setAttribute('aria-valuemax',edge?Math.min(a+max,Math.max(b,clock.frames)):op==='in'?Math.min(clock.frames-1,b-min):Math.max(a,clock.frames-n))
  }
 }
 function finish(cancel=false){
  const m=drag;if(!m)return;
  drag=null;cancelAnimationFrame(auto);auto=0;
  $('snapLine').hidden=$('dragTime').hidden=true;band.classList.remove('moving');
  if(m.moved)api.done(m.name,m.previous,cancel);
  if(m.el.hasPointerCapture(m.ptr))m.el.releasePointerCapture(m.ptr);
  refresh()
 }
 function shift(e){
  const m=drag;if(!m)return;
  const delta=e.clientX-m.x+scroll.scrollLeft-m.initial;
  if(!m.moved&&Math.abs(delta)<2)return;
  m.moved=true;m.last=e;
  const {start,count,hit}=m.snap(delta/unit(),unit(),api.snap()&&!e.altKey,e.timeStamp);
  api.change(m.name,start,count);refresh();band.classList.add('moving');
  const guide=$('snapLine'),tag=$('dragTime');
  guide.hidden=!hit.label;
  if(hit.label)guide.style.left=hit.frame*unit()+'px';
  tag.hidden=false;
  tag.textContent=(hit.label?hit.label+'  ·  ':'')+start+' – '+(start+count)+' f  ·  '+(count/24).toFixed(2)+' s';
  tag.style.left=clamp(e.clientX-rail.getBoundingClientRect().x+8,scroll.scrollLeft+4,scroll.scrollLeft+scroll.clientWidth-tag.offsetWidth-4)+'px'
 }
 function tick(){
  auto=0;const m=drag;if(!m?.last)return;
  const box=scroll.getBoundingClientRect(),x=m.last.clientX,d=x>box.right-18?12:x<box.left+18?-12:0;
  if(!d)return;
  const was=scroll.scrollLeft;scroll.scrollLeft+=d;
  if(scroll.scrollLeft!==was){shift(m.last);auto=requestAnimationFrame(tick)}
 }
 band.onpointerdown=e=>{
  if(e.button!==0||api.pan()||drag)return;
  e.stopPropagation();e.preventDefault();const el=e.target;
  const name=api.current();api.stop();
  drag={name,ptr:e.pointerId,el,x:e.clientX,initial:scroll.scrollLeft,previous:api.snapshot(name),snap:rangeGesture(api.state(),name,clock,el.dataset.rangeOp)};
  el.setPointerCapture(e.pointerId)
 };
 band.onpointermove=e=>{if(drag?.ptr===e.pointerId){shift(e);if(!auto&&drag.moved)auto=requestAnimationFrame(tick)}};
 band.onpointerup=e=>{if(drag?.ptr===e.pointerId)finish()};
 band.onpointercancel=band.onlostpointercapture=e=>{if(drag?.ptr===e.pointerId)finish(true)};
 band.ondblclick=e=>{e.stopPropagation();api.play()};
 band.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();finish(true);api.menu(e)};
 band.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
  e.stopPropagation();e.preventDefault();
  if(e.key==='Enter'||e.key===' ')return api.play();
  const id=api.current(),op=e.target.dataset.rangeOp;api.stop();
  const prior=api.snapshot(id),move=rangeGesture(api.state(),id,clock,op);
  const {start,count}=move((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1),unit(),false);
  api.change(id,start,count);api.done(id,prior,false);refresh()
 };
 function modifier(e){
  if(!drag||!drag.last)return;
  if(e.key==='Alt')shift({clientX:drag.last.clientX,altKey:e.altKey})
 }
 window.addEventListener('keydown',e=>{
  if(!drag)return;
  if(e.key==='Escape'){finish(true);e.preventDefault();e.stopPropagation();return}
  modifier(e)
 },true);
 window.addEventListener('keyup',modifier,true);
 window.addEventListener('blur',()=>finish(true));
 new ResizeObserver(refresh).observe(rail);
 return {refresh,cancel:()=>finish(true),active:()=>!!drag}
}
