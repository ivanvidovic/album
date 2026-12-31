import {clamp} from '../engine/scene.js';
import {label} from './icons.js';

const $=id=>document.getElementById(id);
const fit=()=>({k:1,x:0,y:0});
const clean=v=>Math.abs(v.k-1)<1e-5&&Math.hypot(v.x,v.y)<.05;
const levels=[.05,.08333,.125,.16667,.25,1/3,.5,2/3,1,1.5,2,3,4,6,8];

// Only the viewer moves. The fitted rectangle, its hit targets, guides and
// typography share a parent. Render destinations and project state stay put.
export function installViewport({available,space,consume,move,settle}){
 const stage=$('stage'),board=$('screens'),wide=$('frame'),tall=$('portrait');
 const meter=$('viewScale'),rubber=$('zoomBox'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const memory=new Map(),fingers=new Map();
 let mode=board.dataset.view,focus=mode==='tall'?tall:wide;
 let now=fit(),goal=fit(),frame=0,stamp=0,finished=0,geometry;
 let lastInspection=null,drag=null,lens=false,reverse=false,point=null,blockClick=false,inFull=false;
 const enabled=()=>available()&&!stage.classList.contains('immersive');
 const target=e=>e.target===stage||board.contains(e.target);
 const mid=(a,b)=>({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5});
 const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const plus=(a,b)=>({x:a.x+b.x,y:a.y+b.y});
 const minus=(a,b)=>({x:a.x-b.x,y:a.y-b.y});
 function measure(){
  const r=stage.getBoundingClientRect(),br=board.getBoundingClientRect();
  const center={x:br.left+br.width/2-now.x,y:br.top+br.height/2-now.y};
  const rects=new Map();
  for(const holder of [wide,tall]){
   const r=holder.getBoundingClientRect();
   const offset=holder.getAnimations().some(a=>a.id==='boardPan')?parseFloat(getComputedStyle(holder).translate)||0:0;
   if(!r.width)continue;
   const w=r.width/now.k,h=r.height/now.k;
   rects.set(holder,{x:(r.x-center.x-now.x)/now.k-offset,y:(r.y-center.y-now.y)/now.k,w,h,
    native:w*devicePixelRatio/Number(holder.dataset.native||(holder===wide?1920:594))})
  }
  if(!rects.has(focus))focus=rects.keys().next().value||wide;
  const boxes=[...rects.values()];
  geometry={center,rects,w:r.width,h:r.height,
   left:Math.min(...boxes.map(b=>b.x)),right:Math.max(...boxes.map(b=>b.x+b.w)),
   top:Math.min(...boxes.map(b=>b.y)),bottom:Math.max(...boxes.map(b=>b.y+b.h))};
  return geometry
 }
 const local=e=>minus({x:e.clientX,y:e.clientY},geometry.center);
 const pixels=()=>geometry.rects.get(focus)?.native||1;
 const scale=k=>clamp(k,Math.min(.25,1/pixels()),Math.max(8,1/pixels()));
 function limit(v){
  const {w,h,left,right,top,bottom}=geometry;
  const dx=w/2-Math.min(52,w*.12,(right-left)*v.k*.36),dy=h/2-Math.min(52,h*.12,(bottom-top)*v.k*.36);
  return {k:v.k,x:clamp(v.x,-dx-right*v.k,dx-left*v.k),y:clamp(v.y,-dy-bottom*v.k,dy-top*v.k)}
 }
 function readout(){
  const pct=Math.round(now.k*100);
  meter.textContent=pct+'%';
  const name=focus===tall?document.querySelector('#formats [data-view=tall] span').textContent:'YouTube';
  const text=name+' · '+pct+'% · Center '+(mode==='both'?'both views':'view')+' at 100% · Alt-click for native pixels';
  if(meter.dataset.tip!==text){label(meter,text);meter.setAttribute('aria-label',name+' zoom '+pct+'%, center at 100%')}
  $('backFit').setAttribute('aria-pressed',String(clean(now)));
  $('viewPlus').disabled=goal.k>=scale(Infinity)-1e-5;
  $('viewMinus').disabled=goal.k<=scale(0)+1e-5
 }
 function paint(v){
  now=v;
  board.style.transform=clean(v)?'':'translate3d('+v.x+'px,'+v.y+'px,0) scale('+v.k+')';
  stage.classList.toggle('magnified',!clean(v));readout();move()
 }
 function rest(){
  clearTimeout(finished);
  finished=setTimeout(()=>settle(!inFull&&now.k>1.08),135)
 }
 function halt(){
  if(frame)cancelAnimationFrame(frame);
  clearTimeout(finished);frame=0;goal=now
 }
 function animate(time){
  const a=1-Math.exp(-clamp(time-stamp,8,50)/38);stamp=time;
  if(Math.abs(goal.k-now.k)*Math.max(geometry.w,geometry.h)<.08&&length(now,goal)<.08){
   frame=0;paint(goal);rest();return
  }
  const step=k=>now[k]+(goal[k]-now[k])*a;
  paint({x:step('x'),y:step('y'),k:step('k')});frame=requestAnimationFrame(animate)
 }
 function travel(v,smooth=true){
  goal=limit(v);
  if(v.centered)goal.centered=true;
  if(reduce.matches||!smooth){
   cancelAnimationFrame(frame);frame=0;paint(goal);rest();return
  }
  if(!frame){stamp=performance.now();frame=requestAnimationFrame(animate)}
 }
 function aim(to,p,from=goal,smooth=true){
  lastInspection=null;
  const k=scale(to),r=k/from.k;
  travel({k,x:p.x+(from.x-p.x)*r,y:p.y+(from.y-p.y)*r},smooth)
 }
 function pick(e){
  if(!goal.centered){
   if(tall.contains(e.target))focus=tall;
   else if(wide.contains(e.target))focus=wide
  }
  point=local(e)
 }
 function center(){
  const r=geometry.rects.get(focus);
  if(!r||!clean(goal))return {x:0,y:0};
  return {x:r.x+r.w/2,y:r.y+r.h/2}
 }
 function step(sign,p=center()){
  const v=goal.k,list=sign>0?levels:[...levels].reverse();
  const value=list.find(z=>(z-v)*sign>.001);
  aim(value??(sign>0?8:.01),p)
 }
 // Native inspection centers the active output. Presentation always
 // centers the full set of boards inside the available stage rectangle.
 function active(){
  return (mode==='tall'||mode==='both'&&board.dataset.focus==='tall')?tall:wide
 }
 function centered(k){
  const r=geometry.rects.get(focus)
  return r?{k,x:-(r.x+r.w/2)*k,y:-(r.y+r.h/2)*k,centered:true}:fit()
 }
 function actual(pixel=false){
  if(!enabled())return;
  lastInspection=null;
  focus=active();
  if(!measure().rects.has(focus))return;
  travel(pixel?centered(scale(1/pixels())):fit())
 }
 function reset(smooth=true){lastInspection=null;travel(fit(),smooth)}
 function popInspection(id){
  if(!lastInspection||id&&lastInspection.id!==id)return false;
  const previous=lastInspection;lastInspection=null;
  if(geometry.rects.has(previous.focus))focus=previous.focus;
  travel(previous.goal.centered?centered(scale(previous.goal.k)):previous.goal);return true
 }
 function inspect(holder,box,margin=0,id=''){
  const {rects,w,h}=measure(),r=rects.get(holder);
  if(!r||popInspection(id))return;
  lastInspection={goal:{...goal},focus,id};
  focus=holder;
  const room=Math.min(margin,w*.4),k=scale(Math.min((w-room)*.87/(r.w*box.w),h*.78/(r.h*box.h)));
  travel({k,x:room/2-(r.x+r.w*box.x)*k,y:-(r.y+r.h*box.y)*k})
 }
 function remember(){
  if(!geometry)return;
  const ref=geometry.rects.get(focus);
  const prior=lastInspection?{id:lastInspection.id,goal:lastInspection.goal,tall:lastInspection.focus===tall}:null;
  memory.set(mode,{...goal,focus,ref,prior})
 }
 function restore(){
  const v=memory.get(mode);focus=v?.focus||(mode==='tall'?tall:wide);
  const r=measure().rects.get(focus);
  if(!v?.ref||!r){reset(false);return}
  if(v.centered){lastInspection=null;travel(centered(scale(1/pixels())),false);return}
  if(clean(v)){reset(false);return}
  const prior=v.prior;
  lastInspection=prior?.goal&&[prior.goal.x,prior.goal.y,prior.goal.k].every(Number.isFinite)&&prior.goal.k>0?
   {goal:prior.goal,id:prior.id,focus:prior.tall?tall:wide}:null;
  const k=scale(v.k);
  const offset=(axis,dim)=>-k*(r[axis]+(-v[axis]/v.k-v.ref[axis])*r[dim]/v.ref[dim]);
  travel({k,x:offset('x','w'),y:offset('y','h')},false)
 }
 // Save compact normalized coordinates per workspace. DOM references and
 // full-screen playback never belong to a project's data.
 function snapshot(){
  if(!inFull&&geometry)remember();
  return Object.fromEntries([...memory].map(([name,v])=>[name,{
   x:v.x,y:v.y,k:v.k,centered:!!v.centered,tall:v.focus===tall,ref:v.ref,prior:v.prior
  }]))
 }
 function resume(memo){
  halt();lastInspection=null;memory.clear();mode=board.dataset.view;
  // A workspace can refer to a different export size or an older zoom convention.
  // Always open on the same presentation plane.
  focus=active();measure();reset(false)
 }
 function preview(previousLeft){
  if(inFull)return
  if(previousLeft==null)beforePreview()
  halt();lastInspection=null;mode=board.dataset.view;focus=active()
  measure();reset(false)
  if(!Number.isFinite(previousLeft)||mode!=='both'||reduce.matches)return
  const first=wide.getBoundingClientRect(),last=tall.getBoundingClientRect()
  const stageBox=stage.getBoundingClientRect()
  const dx=clamp(previousLeft-first.left,stageBox.left+6-first.left,stageBox.right-6-last.right)
  if(Math.abs(dx)<.5)return
  // Animate only the horizontal correction. Layout and hit bounds stay authoritative.
  for(const el of [wide,tall]){
   const pan=el.animate([{translate:dx+'px 0'},{translate:'0px 0'}],{id:'boardPan',duration:200,easing:'cubic-bezier(.22,.68,.28,1)'})
   // Use the current presentation tick even when a renderer is rebuilding.
   if(document.timeline.currentTime!=null)pan.startTime=document.timeline.currentTime
  }
 }
 function beforePreview(){
  let interrupted=false
  for(const el of [wide,tall])for(const anim of el.getAnimations())if(anim.id==='boardPan'){
   interrupted=true;anim.cancel()
  }
  return !interrupted&&mode==='both'&&clean(now)?wide.getBoundingClientRect().left:null
 }
 function layout(){
  const full=stage.classList.contains('immersive');
  if(!inFull)remember();
  halt();inFull=full;mode=board.dataset.view;
  if(full){measure();reset(false)}else restore()
 }
 function cursor(){
  stage.classList.toggle('hand',space());
  stage.classList.toggle('panning',!!drag&&drag.kind!=='box');
  stage.classList.toggle('lens',lens);stage.classList.toggle('reverse',reverse)
 }
 function cancel(revert=false){
  if(drag&&revert)travel(drag.start,false);
  const ids=drag?.id==null?[]:[drag.id];
  drag=null;rubber.hidden=true;fingers.clear();
  for(const id of ids)if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
  cursor()
 }
 function wheel(e){
  if(!enabled()||!target(e))return;
  e.preventDefault();if(drag)return;
  lastInspection=null;measure();pick(e);
  const unit=e.deltaMode===1?16:e.deltaMode===2?geometry.h:1;
  const dy=e.deltaY*unit||e.deltaX*unit;
  if(space()||e.shiftKey){
   if(space())consume();
   travel({k:goal.k,x:goal.x-(e.shiftKey?dy:e.deltaX*unit),y:goal.y-(e.shiftKey?0:e.deltaY*unit)});return
  }
  const amount=clamp(-dy*(e.ctrlKey?.009:.00245),-1.9,1.9);
  if(!amount)return;
  const k=scale(goal.k*Math.exp(amount));
  if(Math.abs(k-1)<1e-4&&length(goal,{x:0,y:0})<.1){reset();return}
  // Rebase each new wheel packet at the pixel currently under the pointer.
  aim(k,point,now,!e.ctrlKey)
 }
 stage.addEventListener('wheel',wheel,{passive:false});
 stage.addEventListener('pointerdown',e=>{
  if(!enabled()||!target(e))return;
  blockClick=false;measure();pick(e);
  const p=point,touch=e.pointerType==='touch';
  if(touch){
   fingers.set(e.pointerId,p);
   if(fingers.size>2)return;
   if(fingers.size===2){
    halt();const [a,b]=[...fingers.values()];
    drag={kind:'pinch',start:now,center:mid(a,b),distance:Math.max(1,length(a,b))};
    blockClick=true;cursor();e.preventDefault();return
   }
  }
  const hand=e.button===1||e.button===0&&space(),box=e.button===0&&lens;
  if(!hand&&!box&&!touch)return;
  if(space())consume();
  halt();drag={start:now,id:e.pointerId,p,kind:hand?'pan':box?'box':'touch',moved:false};
  if(!touch){stage.setPointerCapture(e.pointerId);blockClick=true;e.preventDefault();e.stopPropagation()}
  cursor()
 },true);
 stage.addEventListener('pointermove',e=>{
  if(!enabled())return;
  if(!drag){if(target(e)&&geometry)point=local(e);return}
  const p=local(e);
  if(e.pointerType==='touch'&&fingers.has(e.pointerId))fingers.set(e.pointerId,p);
  if(drag.kind==='pinch'){
   const [a,b]=[...fingers.values()];if(!b)return;lastInspection=null;
   const m=mid(a,b),s=drag.start,k=scale(s.k*length(a,b)/drag.distance),r=k/s.k;
   travel({k,x:m.x+(s.x-drag.center.x)*r,y:m.y+(s.y-drag.center.y)*r},false)
  }else{
   if(e.pointerId!==drag.id)return;
   if(!drag.moved&&length(p,drag.p)<(drag.kind==='touch'?5:2))return;
   lastInspection=null;drag.moved=true;blockClick=true;
   const d=minus(p,drag.p);
   if(drag.kind==='box'){
    rubber.hidden=false;
    Object.assign(rubber.style,{left:geometry.w/2+Math.min(p.x,drag.p.x)+'px',top:geometry.h/2+Math.min(p.y,drag.p.y)+'px',width:Math.abs(d.x)+'px',height:Math.abs(d.y)+'px'})
   }else if(drag.kind==='touch'&&clean(drag.start)&&matchMedia('(max-width:780px)').matches){
    const main=document.querySelector('main');main.scrollTop-=d.y;drag.p=p
   }else travel({...plus(drag.start,d),k:drag.start.k},false)
  }
  e.preventDefault();e.stopPropagation()
 },true);
 function release(e){
  fingers.delete(e.pointerId);
  if(!drag)return;
  if(drag.kind==='pinch'){
   if(fingers.size===1){
    const [id,p]=[...fingers][0];drag={kind:'pan',start:now,id,p,moved:true}
   }else if(!fingers.size)cancel();
   return
  }
  if(drag.id!==e.pointerId)return;
  const a=drag.p,b=local(e),s=drag.start;
  if(drag.kind==='box'&&e.type==='pointerup'){
   const d=minus(b,a);
   if(Math.abs(d.x)>8&&Math.abs(d.y)>8){
    const k=scale(s.k*.94*Math.min(geometry.w/Math.abs(d.x),geometry.h/Math.abs(d.y))),c=mid(a,b);
    travel({k,x:(s.x-c.x)*k/s.k,y:(s.y-c.y)*k/s.k})
   }else step(e.altKey||reverse?-1:1,a)
  }
  cancel()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,release,true);
 for(const event of ['click','dblclick','auxclick'])stage.addEventListener(event,e=>{
  if(blockClick&&target(e)&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 stage.addEventListener('pointerleave',()=>{point=null});
 function keyboard(e,action){
  if(!enabled())return false;
  const key=e.key?.toLowerCase();
  if(key==='escape'&&drag){cancel(true);return true}
  if(key==='escape'&&lens){lens=false;cursor();return true}
  if(action==='lens'){lens=true;reverse=e.altKey;cursor();return true}
  if(lens&&key==='alt'){reverse=true;cursor();return true}
  if(action==='bigger'||action==='smaller'){step(action==='smaller'?-1:1,point||center());return true}
  return false
 }
 function releaseKey(e,action){
  if(action==='lens')lens=false;
  if(e.key==='Alt')reverse=false;
  cursor()
 }
 window.addEventListener('blur',()=>{lens=reverse=false;cancel()});
 $('viewPlus').onclick=()=>step(1);$('viewMinus').onclick=()=>step(-1);
 $('backFit').onclick=()=>reset();meter.onclick=e=>actual(e.altKey);
 const ro=new ResizeObserver(layout);ro.observe(board);ro.observe(wide);ro.observe(tall);
 new MutationObserver(()=>{if(inFull!==stage.classList.contains('immersive')||mode!==board.dataset.view)layout()}).observe(stage,{attributes:true,subtree:true,attributeFilter:['data-view','class']});
 window.addEventListener('resize',layout);measure();readout();
 return {preview,beforePreview,remeasure(){if(geometry){
  if(mode===board.dataset.view&&mode==='both'&&!lastInspection){
   const selected=active();
   if(selected!==focus){focus=selected;delete goal.centered}
  }
  measure();paint(now)
 }},reset,actual,inspect,popInspection,snapshot,resume,cursor,keyboard,releaseKey,zoomed:()=>!clean(goal),clear(){
  cancel();memory.clear();reset(false)
 }}
}
