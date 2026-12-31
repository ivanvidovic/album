import {turn,distance,controls,bearing,isPaint} from '../engine/direction.js';
import {clamp} from '../engine/scene.js';
import {guardAdjustment} from './context-range.js';
import {icon,label} from './icons.js';

const pt=(angle,r)=>[50+r*Math.cos(angle*Math.PI/180),50+r*Math.sin(angle*Math.PI/180)];
const unit=a=>a+'°';
const sector=(a,s)=>{
 if(!s)return '';
 if(s===180)return 'M10 50a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z';
 return 'M50 50L'+pt(a-s,40)+' A40 40 0 '+(s>90?1:0)+' 1 '+pt(a+s,40)+'Z'
};
const ticks=Array.from({length:48},(_,i)=>'<path d="M'+pt(i*7.5,i%6?42:40)+' L'+pt(i*7.5,46)+'" opacity="'+(i%6?.42:1)+'"/>').join('');

// The same light, pointer-captured instrument lives in Motion, Auto and
// the timeline menu. No replacement DOM while the dial is being played.
export function directionDial(host,api){
 const el=document.createElement('div');
 el.className='strokeRack';
 el.innerHTML=`<div class="strokeFace">
 <svg viewBox="0 0 100 100" aria-hidden="true">
 <circle class="disc" cx="50" cy="50" r="39.5"/>
 <g class="ticks" stroke-width="1.35">${ticks}</g>
 <path class="sector"/>
 <path class="sides"/>
 <circle cx="50" cy="50" r="30.5" class="track"/>
 <g class="arrow"><path d="M36 50H74M65 42L74 50 65 58"/></g>
 <circle cx="50" cy="50" r="3.4" class="hub"/>
 <g class="limits"><circle r="3.45"/><circle r="3.45"/></g>
 <g class="picks"></g></svg></div>
 <div class="strokeData">
 <div class="strokeNumbers">
 <button type="button" class="measure aim" role="slider" aria-valuemin="0" aria-valuemax="359"><span>Direction</span><b></b></button>
 <button type="button" class="measure spread" role="slider" aria-valuemin="0" aria-valuemax="180"><span>Spread</span><b></b></button>
 <button type="button" class="rollStroke"></button>
 <button type="button" class="resetStroke"></button>
 </div></div>`;
 const find=s=>el.querySelector(s),face=find('.strokeFace'),aim=find('.aim'),spread=find('.spread');
 const dice=find('.rollStroke'),reset=find('.resetStroke'),dots=find('.picks');
 icon(dice,'dice');icon(reset,'reset');
 label(dice,'Randomize direction · Rolls inside the spread, or opens the full circle at zero');
 label(reset,'Reset direction and spread');
 label(aim,'Direction · Drag the value or use arrows · Click to reverse');
 label(spread,'Spread · Drag the rim or this value · Shift snaps to 45°');
 label(face,'Drag the arrow · Click to reverse · Drag the rim for spread');
 el.setAttribute('role','group');el.setAttribute('aria-label','Brush and roller direction');
 host.append(el);
 let active=null,key='',last,source=[];
 function draw(rows,locked=false){
  if(active)return;
  source=rows.filter(q=>isPaint(q.cut));
  const show=!!source.length;
  el.hidden=!show;host.classList.toggle('hasStroke',show);
  if(!show){key='';return}
  const off=locked||source.every(q=>q.pin);
  const values=source.map(q=>controls(q)),actual=source.map(bearing);
  const first=values[0],a=first.angle,s=first.spread;
  const mixedA=values.some(z=>z.angle!==a),mixedS=values.some(z=>z.spread!==s);
  const signature=[off,a,s,mixedA,mixedS,...actual].join('/');
  if(signature===key)return;
  key=signature;last=first;
  el.classList.toggle('locked',off);el.inert=off;
  for(const [b,v,mixed] of [[aim,a,mixedA],[spread,s,mixedS]]){
   b.querySelector('b').textContent=mixed?'Mixed':(b===spread?'±':'')+unit(v);
   b.setAttribute('aria-valuenow',v);b.setAttribute('aria-valuetext',mixed?'Mixed':unit(v));b.disabled=off
  }
  reset.disabled=off||values.every(v=>!v.angle&&!v.spread&&!v.roll);
  dice.disabled=off;
  find('.arrow').setAttribute('transform','rotate('+a+' 50 50)');
  find('.sector').setAttribute('d',sector(a,s));
  find('.sides').setAttribute('d',s&&s<180?'M'+pt(a-s,40)+'L50 50L'+pt(a+s,40):'');
  for(const [i,g] of [...el.querySelectorAll('.limits circle')].entries()){
   const [x,y]=pt(a+(i?-s:s),39.5);
   g.setAttribute('cx',x);g.setAttribute('cy',y)
  }
  const distinct=[...new Set(actual)];
  dots.innerHTML=distinct.slice(0,48).map(d=>'<circle cx="'+pt(d,30.5)[0]+'" cy="'+pt(d,30.5)[1]+'" r="'+(distinct.length>1?2.15:2.75)+'"/>').join('');
  face.dataset.tip=(distinct.length===1?'Stroke '+unit(actual[0]):source.length+' strokes')+' · Drag to turn · Click to reverse · Rim sets spread';
 }
 function apply(change){
  const rows=source.filter(q=>!q.pin);
  if(!rows.length)return;
  api.begin(rows);api.input(rows,change);draw(rows);api.end()
 }
 dice.onclick=()=>apply({action:'roll'});
 reset.onclick=()=>apply({action:'reset'});
 function start(e){
  if(e.button!==0||!e.isPrimary||active||el.inert)return;
  e.preventDefault();e.stopPropagation();
  const node=e.currentTarget,rect=face.getBoundingClientRect();
  const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2;
  const polar=ev=>turn(Math.atan2(ev.clientY-cy,ev.clientX-cx)*180/Math.PI);
  const rim=node===face&&Math.hypot(e.clientX-cx,e.clientY-cy)>rect.width*.325;
  const wide=rim||node===spread,field=wide?'spread':'angle';
  const origin=last,rows=source.filter(q=>!q.pin);
  if(!rows.length)return;
  const startX=e.clientX,startY=e.clientY,id=e.pointerId;
  const free=Math.hypot(startX-cx,startY-cy)<rect.width*.11;
  const offset=distance(polar(e),origin.angle)<16&&!free?origin.angle-polar(e):0;
  const abort=new AbortController(),opts={signal:abort.signal,capture:true};
  const guard=guardAdjustment(node,id,finish);
  let moved=false,changed=false,previous='',finished=false;
  active={id};el.classList.add('turning');el.dataset.mode=field;
  node.setPointerCapture(id);
  function update(change){
   const k=JSON.stringify(change);if(k===previous)return;
   previous=k;
   if(!changed){api.begin(rows);changed=true}
   api.input(rows,change);
   const temp=active;active=null;draw(rows);active=temp
  }
  function move(ev){
   if(ev.pointerId!==id)return;
   if(!moved&&Math.hypot(ev.clientX-startX,ev.clientY-startY)<3)return;
   moved=true;
   let v;
   if(node===face){
    if(Math.hypot(ev.clientX-cx,ev.clientY-cy)<4)return;
    v=wide?distance(polar(ev),origin.angle):turn(polar(ev)+offset)
   }else v=origin[field]+Math.round((ev.clientX-startX-(ev.clientY-startY))*(ev.altKey?.2:1));
   if(ev.shiftKey)v=Math.round(v/45)*45;
   update({[field]:wide?clamp(v,0,180):turn(v)})
  }
  function finish(ev){
   if(finished||ev.pointerId!=null&&ev.pointerId!==id)return;
   finished=true;
   if(ev.type==='pointerup'){
    if(!moved&&!wide)update({action:'reverse'});
    else if(!moved&&rim)update({spread:distance(polar(ev),origin.angle)});
    else if(moved)move(ev)
   }
   active=null;abort.abort();guard?.release();
   if(node.hasPointerCapture(id))node.releasePointerCapture(id);
   el.classList.remove('turning');delete el.dataset.mode;
   draw(rows);
   if(changed)api.end()
  }
  window.addEventListener('pointermove',move,opts);
  for(const event of ['pointerup','pointercancel','blur','lostpointercapture'])window.addEventListener(event,finish,opts)
 }
 for(const n of [face,aim,spread])n.onpointerdown=start;
 for(const b of [dice,reset])b.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()};
 for(const n of [aim,spread]){
  n.startWheel=()=>{
   const rows=source.filter(q=>!q.pin);
   if(!rows.length||active||el.inert)return;
   const wide=n===spread,field=wide?'spread':'angle';
   let v=last[field],editing=false;
   return {
    step(ticks,fast){
     let next=fast?45*((ticks>0?Math.floor:Math.ceil)(v/45)+ticks):v+ticks;
     next=wide?clamp(next,0,180):turn(next);
     if(next===v)return;
     if(!editing){api.begin(rows);editing=true}
     v=next;api.input(rows,{[field]:v});draw(rows)
    },
    finish(){if(editing)api.end()}
   }
  };
  n.onkeydown=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];
   if(!delta&&!['Home','End',' ','Enter'].includes(e.key))return;
   e.stopPropagation();e.preventDefault();
   const wide=n===spread,field=wide?'spread':'angle';
   if(e.key==='Enter'||e.key===' '){if(!e.repeat)apply({action:wide?'roll':'reverse'});return}
   let v=last[field];
   if(delta)v=e.shiftKey?(delta>0?Math.floor(v/45+1):Math.ceil(v/45-1))*45:v+delta;
   else v=e.key==='Home'?0:wide?180:359;
   apply({[field]:wide?clamp(v,0,180):turn(v)})
  };
  n.onclick=e=>{if(e.detail===0)apply({action:n===aim?'reverse':'roll'})}
 }
 return {draw,el}
}
