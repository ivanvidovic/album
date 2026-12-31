import {shiftBoundary} from '../modules/structure.js';
import {magnet,snapPoints} from '../modules/edit.js';
import {clamp} from '../engine/scene.js';
import {code} from './timeline.js';

export const tones={Intro:'#436076',Verse:'#036968','Pre-chorus':'#116e83',Chorus:'#be3f14',Bridge:'#87402e',Instrumental:'#405a86',Outro:'#505b69',Custom:'#5c5961'};
const $=id=>document.getElementById(id);
export function score(host,clock){
 const rail=$('timeline'),parts=$('parts'),marks=$('moments'),grid=$('scroll');
 let drag=null,last='',focus='',raf=0;
 const px=()=>rail.clientWidth/clock.frames;
 const frame=e=>clamp(Math.round((e.clientX-rail.getBoundingClientRect().left)/px()),0,clock.frames-1);
 parts.dataset.hint='Drag a section  ·  Shift M';
 marks.dataset.hint='M  ·  Mark a moment';
 function place(el,a,b){
  el.style.left=100*a/clock.frames+'%';
  if(b!=null)el.style.width=100*(b-a)/clock.frames+'%';
 }
 function paint(){
  const s=host.state(),key=JSON.stringify([clock.frames,s.sections,s.markers,focus,host.isOutput()]);
  if(last===key||drag)return;
  last=key;
  for(const [lane,list] of [[parts,s.sections],[marks,s.markers]]){
   const part=lane===parts;
   const children=list.map((p,i)=>{
    const b=document.createElement('button');
    b.dataset.index=i;b.textContent=p.name;
    const title=p.name+' · '+code(p.from??p.frame,24)+(p.to!=null||p.end!=null?' – '+code(p.to??p.end,24):'');
    b.dataset.tip=title+(p.review?' · Check boundary':'')+(part&&host.isOutput()?' · Click to set export range · Double-click to play · Right-click to edit':' · Double-click to edit');
    b.setAttribute('aria-label',title);
    if(part){
     const badge=document.createElement('span');badge.className='tag26';badge.textContent=p.name;b.replaceChildren(badge)
     const short=({Instrumental:'Inst',Intro:'In',Outro:'Out',Chorus:'Ch',Verse:'V',Bridge:'Br','Pre-chorus':'Pre'})[p.type]||p.name.slice(0,2)
     badge.dataset.short=short+(p.name.match(/\d+$/)?.[0]||'')
     badge.dataset.mini=short[0]
     b.style.setProperty('--tone',tones[p.type]||tones.Custom);
     b.className=(p.review?'review ':'')+(p.id===focus?'isFocus':'');
     place(b,p.from,p.to)
    }else{
     b.className=(p.kind==='note'?'note ':'')+(p.end?'rangeMark':'');
     const end=p.end??Math.min(clock.frames,list[i+1]?.frame??clock.frames);
     place(b,p.frame,end);
     if(!p.end)b.style.width='min(118px,'+100*(end-p.frame)/clock.frames+'%)';
     if(p.frame>clock.frames*.98&&!p.end){b.style.width='14px';b.style.transform='translateX(-9px)'}
    }
    for(const side of (part?['left','right']:['right'])){
     const edge=document.createElement('i');edge.dataset.grip=side;edge.className='cueEdge '+side;b.append(edge)
    }
    b.onclick=e=>{if(!e.detail&&!(part&&host.applySectionRange(p)))host.edit(part,p)};
    return b
   });
   lane.replaceChildren(...children)
  }
 }
 function finish(cancel=false){
  if(!drag)return;
  const m=drag;drag=null;
  cancelAnimationFrame(raf);raf=0;
  for(const el of [$('sweep'),$('dragTime'),$('snapLine')])el.hidden=true;
  const s=host.state();if(cancel||s!==m.s){paint();return}
  if(m.moved){
   if(m.item){
    host.before();
    if(m.part)s.sections=m.working;
    else s.markers=m.working.sort((a,b)=>a.frame-b.frame);
    host.finish()
   }else host.edit(m.part,null,m.a,m.b)
  }else if(m.item){
   focus=m.part?m.item.id:'';
   host.seek(m.item.from??m.item.frame);
   if(m.part)host.applySectionRange(m.item);
   for(const [i,btn] of [...parts.children].entries())btn.classList.toggle('isFocus',s.sections[i].id===focus)
  }else if(m.part)host.edit(true,null,m.origin);
  else host.mark(m.origin);
 }
 function update(e){
  const m=drag;if(!m)return;
  if(!m.moved&&Math.abs(e.clientX-m.x)<3)return;
  m.last=e;m.moved=true;
  const n=clock.frames,raw=frame(e),x=m.item,edge=m.edge;
  const val=x?(edge==='right'?x.end??x.to??x.frame:x.from??x.frame)+raw-m.origin:raw;
  const hit=m.snap(val,px(),host.snap()&&!e.altKey,e.timeStamp),f=hit.delta;
  let a,b,at=f;
  if(!x){a=clamp(Math.min(m.origin,f),0,n-1);b=clamp(Math.max(m.origin,f),a+1,n)}
  else{
   m.working=m.list.map(v=>({...v}));
   const p=m.working[m.index];
   if(m.part){
    shiftBoundary(m.working,m.index,edge||'left',f,n);p.manual=true;
    a=p.from;b=p.to;at=edge==='right'?b:a
   }else if(edge==='right'){
    a=p.frame;b=clamp(f,a+1,n);p.end=b;at=b
   }else{
    const w=(p.end??p.frame+1)-p.frame;
    a=p.frame=clamp(f,0,n-w);b=a+w;at=a;if(p.end)p.end=b
   }
  }
  m.a=a;m.b=b;
  const band=$('sweep'),label=$('dragTime'),line=$('snapLine');
  band.className='copying';band.hidden=label.hidden=line.hidden=false;
  Object.assign(band.style,{left:a*px()+'px',width:Math.max(2,(b-a)*px())+'px',top:m.lane.offsetTop+'px',height:m.lane.offsetHeight+'px'});
  line.style.left=at*px()+'px';
  label.textContent=(hit.label&&at===hit.delta?hit.label+' · ':'')+code(at,24)+(b-a>1?' · '+((b-a)/24).toFixed(2)+' s':'');
  label.style.left=clamp(at*px()+10,grid.scrollLeft,grid.scrollLeft+grid.clientWidth-label.offsetWidth)+'px';
  if(!raf)raf=requestAnimationFrame(scroll)
 }
 function scroll(){
  raf=0;if(!drag?.last)return;
  const {last:e}=drag,r=grid.getBoundingClientRect(),d=e.clientX<r.left+24?e.clientX-r.left-24:Math.max(0,e.clientX-r.right+24);
  if(!d)return;
  const x=grid.scrollLeft;grid.scrollLeft+=clamp(d*.42,-24,24);
  if(x!==grid.scrollLeft)update(e)
 }
 for(const lane of [parts,marks]){
  const part=lane===parts;
  const get=(e,s)=>{const index=Number(e.target.closest('button')?.dataset.index),list=part?s.sections:s.markers;return {index,list,item:list[index]}};
  lane.onpointerdown=e=>{
   if(e.button===1||host.pan())return;
   e.stopPropagation();if(drag||e.button||!host.canEdit())return;
   host.stop();
   const s=host.state(),info=get(e,s),points=snapPoints(s,clock,null,new Set(),clock.frame).filter(p=>
    !info.item||p.lane!==(part?'sections':'markers')||p.index!==info.index);
   const capture=e.target.closest('button')||lane;
   capture.setPointerCapture(e.pointerId);
   drag={...info,part,lane,s,x:e.clientX,origin:frame(e),id:e.pointerId,edge:e.target.dataset.grip,snap:magnet(points,[0],0,clock.frames,24)};
  };
  lane.onpointermove=e=>{if(drag?.id===e.pointerId)update(e)};
  lane.onpointerup=e=>{if(drag?.id===e.pointerId)finish()};
  lane.onlostpointercapture=lane.onpointercancel=e=>{if(drag?.id===e.pointerId)finish(true)};
  lane.oncontextmenu=lane.ondblclick=e=>{
   e.preventDefault();e.stopPropagation();if(!host.canEdit())return;
   const item=get(e,host.state()).item
   if(part&&e.type==='dblclick'&&host.applySectionRange(item,true))return
   host.edit(part,item,frame(e))
  }
 }
 document.addEventListener('pointerdown',e=>{
  if(focus&&!parts.contains(e.target)&&!e.target.closest('#play')){
   focus='';parts.querySelector('.isFocus')?.classList.remove('isFocus')
  }
 },true);
 window.addEventListener('blur',()=>finish(true));
 return {paint,focused:()=>host.state().sections.find(p=>p.id===focus),busy:()=>!!drag,cancel:()=>finish(true),clear:()=>{focus='';last=''}}
}
