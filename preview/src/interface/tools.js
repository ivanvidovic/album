import {anchorTo} from './configurable.js'
import {outputs} from '../modules/outputs.js'
import {pointBox,moveBox} from './float.js'
import {guardAdjustment,bindContextRange} from './context-range.js';
import {icon} from './icons.js';
import {clamp} from '../engine/scene.js';
import {framing} from '../modules/renderer.js';
import {arcPath} from '../modules/letter-motion.js';

const $=id=>document.getElementById(id);
let popup,previous;
export function closeMenu(focus=false){
 if(!popup)return false;
 popup.remove();popup=null;
 if(focus&&previous?.isConnected)previous.focus({preventScroll:true});
 previous=null;return true
}
export function openMenu(e,title,items,tools){
 closeMenu();previous=document.activeElement;
 popup=document.createElement('div');popup.id='quickMenu';
 popup.setAttribute('role','menu');popup.setAttribute('aria-label',title);
 const head=tools||document.createElement('small');if(!tools)head.textContent=title;
 popup.classList.toggle("hasTools",!!tools);popup.append(head);const list=document.createElement('div');list.className='commands';popup.append(list);
 for(const item of items){
  if(!item){list.append(document.createElement('hr'));continue}
  const b=document.createElement('button'),k=document.createElement('kbd');
  const name=document.createElement('span');name.textContent=item.name;b.append(name);k.textContent=item.key.replace('Ctrl ',/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ ':'Ctrl ');
  b.setAttribute('role','menuitem');b.disabled=!!item.off;icon(b,item.glyph);b.append(k);
  b.onclick=()=>{closeMenu(true);item.fn()};list.append(b)
 }
 const scope=e.target?.closest?.('dialog[open]')||document.body;scope.append(popup);
 let x=e.clientX,y=e.clientY;
 if(!x&&!y){const rect=e.target.getBoundingClientRect();x=rect.left+8;y=rect.bottom}
 const pos=pointBox(x,y,popup.offsetWidth,popup.offsetHeight,e.pointerType==='touch'?16:6)
 if(tools&&pos.up){popup.classList.add('up');popup.append(head)}
 moveBox(popup,pos)
 popup.tabIndex=-1;popup.focus({preventScroll:true});
 if(popup.classList.contains('up'))popup.scrollTop=popup.scrollHeight
}
document.addEventListener('pointerdown',e=>{if(popup&&!popup.contains(e.target)&&!e.target.closest('.exactValue'))closeMenu()},true);
window.addEventListener('resize',()=>closeMenu());
window.addEventListener('blur',()=>closeMenu());
document.addEventListener('keydown',e=>{
 if(!popup||e.target.matches('.exactValue'))return;
 if(e.target.closest('.strokeRack .measure')&&!['Escape','Tab'].includes(e.key)&&!e.ctrlKey&&!e.metaKey)return;
 if(e.target.matches('input[type=range]')&&e.key!=='Escape'){e.stopPropagation();return}
 if(['Alt','Control','Meta','Shift'].includes(e.key))return;
 const options=[...popup.querySelectorAll('button:enabled')],i=options.indexOf(document.activeElement);
 if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();e.stopPropagation();closeMenu(true);return}
 const bar=e.target.closest('.choices,.commands'),step=bar?getComputedStyle(bar).gridTemplateColumns.split(' ').length:1;
 const n={ArrowDown:i<0?0:i+step,ArrowUp:i<0?options.length-1:i-step,ArrowLeft:i<0?options.length-1:i-1,ArrowRight:i+1,Home:0,End:options.length-1}[e.key];
 if(n!=null){e.preventDefault();options[(n+options.length)%options.length]?.focus()}
 if(n!=null||i>=0&&['Enter',' '].includes(e.key))e.stopPropagation();
 else closeMenu()
},true);

// A slider, its readout and the reset arrow all use the slider's own
// transaction. One scrub is a single history entry, independent of speed.
const fieldFor=out=>out?.parentElement?.querySelector('input[type=range]');
const signal=(el,name)=>el.dispatchEvent(new Event(name,{bubbles:true}));
function enterValue(out,r){
 if(!out.isConnected||r.disabled||!out.getClientRects().length)return;
 const n=document.createElement('input'),rect=out.getBoundingClientRect();
 const unit=r.numeric||r;
 Object.assign(n,{type:'number',value:r.numeric?r.numeric.read():r.value,min:unit.min,max:unit.max,step:unit.step,className:'exactValue'});
 n.setAttribute('aria-label',r.getAttribute('aria-label')||'Value');
 const dock=out.closest('dialog,#quickMenu')||document.body;
 const width=Math.max(66,Math.min(96,rect.width+8));
 // Fixed within the viewport, including sliders in the top-layer sheet.
 Object.assign(n.style,{width:width+'px',left:clamp(rect.right-width+4,4,innerWidth-width-4)+'px',top:clamp(rect.y+rect.height/2-13,4,innerHeight-30)+'px'});
 dock.append(n);const at=n.getBoundingClientRect();
 if(Math.abs(at.x-parseFloat(n.style.left))>.5)n.style.left=(2*parseFloat(n.style.left)-at.x)+'px';
 if(Math.abs(at.y-parseFloat(n.style.top))>.5)n.style.top=(2*parseFloat(n.style.top)-at.y)+'px';
 let closed=false;
 function finish(commit){
  if(closed)return;closed=true;n.remove();
  if(commit&&r.isConnected&&n.value!==''&&Number.isFinite(n.valueAsNumber)){
   const old=r.value;if(r.numeric)r.numeric.write(n.valueAsNumber);else r.value=n.value;
   if(old!==r.value||out.closest('.mixed')){signal(r,'input');signal(r,'change')}
  }
 }
 n.onblur=()=>finish(true);
 n.onkeydown=e=>{
  e.stopPropagation();if(['Escape','Enter'].includes(e.key)){e.preventDefault();finish(e.key==='Enter')}
 };
 n.focus({preventScroll:true});n.select()
}
export function attachControls(){
 let drag=null,delay;
 const match=e=>e.target.closest?.('.dial output,.localRow output');
 document.addEventListener('pointerdown',e=>{
  clearTimeout(delay);
  const out=match(e),r=fieldFor(out);
  if(e.button!==0||!r||r.disabled||drag)return;
  e.preventDefault();if(document.activeElement?.matches('.exactValue'))document.activeElement.blur();
  drag={out,r,x:e.clientX,id:e.pointerId,value:+r.value,moved:false,guard:guardAdjustment(r,e.pointerId,finish)};
  out.setPointerCapture(e.pointerId);
 });
 document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag,r=d.r,dx=e.clientX-d.x;
  if(!d.moved&&Math.abs(dx)<3)return;
  d.moved=true;d.out.classList.add('scrubbing');
  const speed=Math.max(+r.step*.2,(r.max-r.min)/180);
  d.value=clamp(d.value+dx*speed*(e.shiftKey?.12:1),+r.min,+r.max);d.x=e.clientX;
  const prev=r.value;r.value=d.value;
  if(r.value!==prev||d.out.closest('.mixed'))signal(r,'input')
 });
 const finish=e=>{
  if(!drag||e.pointerId!=null&&drag.id!==e.pointerId)return;
  const d=drag;drag=null;d.guard?.release();d.out.classList.remove('scrubbing');
  if(d.moved)signal(d.r,'change');
  else if(e.type==='pointerup')delay=setTimeout(()=>enterValue(d.out,d.r),215)
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,finish);
 window.addEventListener('blur',finish);
 document.addEventListener('dblclick',e=>{
  const out=match(e),r=fieldFor(out);if(!r||r.disabled)return;
  clearTimeout(delay);e.preventDefault();r.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))
 });
 document.addEventListener('keydown',()=>clearTimeout(delay),true);
 document.addEventListener('wheel',()=>clearTimeout(delay),{passive:true,capture:true})
}

// Keep reference lines in editor-only layers. Neither a movie, an image
// sequence nor a live take can capture the marks or the isolated piece.
export function installGuides({get,album,scene,values,read,write,focus}){
 let locked=false,transient=null,active=null,bypass=false,last=null,raf=0,solo=false;
 const layers=[false,true].map(tall=>{
  const holder=$(tall?'portrait':'frame'),line=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const piece=document.createElement('canvas');
  line.setAttribute('class','guideOverlay');line.setAttribute('aria-hidden','true');line.style.display='none';
  line.setAttribute('viewBox',tall?'0 0 1080 1920':'0 0 1920 1080');
  piece.className='soloPlate';piece.hidden=true;piece.setAttribute('aria-hidden','true');
  holder.append(piece,line);return {tall,line,piece}
 });
 const reference=album.typeArc;
 const settings=read('precision',{})||{}
 const snap=()=>settings.snap!==false
 const focal=id=>settings[id]||({youtube:[53,47],canvas:[50,37],reels:[50,39],shorts:[45,42],tiktok:[44,42],story:[50,42],apple34:[50,44]})[id]||[50,50]
 const frameStops=(id,axis)=>{
  const a=get(id!=='youtube').settings,z=framing(a,a.board.tall).z
  if(!locked||z<=1)return [0,-100,100]
  const [t,r,b,l]=a.board.safe,vertical=axis==='Y'
  const targets=[focal(id)[+vertical]/100,...(vertical?[t,1-b]:[l,1-r])]
  return [...targets.map(v=>Math.round(200*(v-.5)/(z-1))).filter(x=>Math.abs(x)<=100),0,-100,100]
 }
 function align(id,k,n,tolerance,skip){
  if(!skip&&snap()){
   const hit=frameStops(id,k).find(x=>Math.abs(x-n)<tolerance)
   if(hit!=null)return hit
  }
  return clamp(Math.round(n),-100,100)
 }
 function marks(tall){
  const state=get(tall),s=state.settings,a=s.board,{W:w,H:h,dx,dy,z}=framing(s,a?.tall??tall)
  if(!a)return ''
  const [t,r,b,l]=a.safe,ww=a.width,hh=a.height
  const svg=layers[tall?1:0].line
  svg.setAttribute('viewBox',[a.x,a.y,ww,hh].join(' '))
  const x=a.x+l*ww,y=a.y+t*hh,right=a.x+(1-r)*ww,lower=a.y+(1-b)*hh
  const mid=[a.x+ww/2,a.y+hh/2],pt=focal(a.id),fx=a.x+pt[0]*ww/100,fy=a.y+pt[1]*hh/100
  const size=Math.min(ww,hh)*.023
  let shape=''
  if(settings.ui!==false){
   shape+='<path fill="#111" fill-opacity=".19" fill-rule="evenodd" stroke="none" d="M'+a.x+' '+a.y+'h'+ww+'v'+hh+'h-'+ww+'Z M'+x+' '+y+'H'+right+'V'+lower+'H'+x+'Z"/>'
  }
  shape+='<rect class="safe activeSafe" x="'+x+'" y="'+y+'" width="'+(right-x)+'" height="'+(lower-y)+'"/>'
  for(const X of [x,right])for(const Y of [y,lower])shape+='<path class="corners" d="M'+X+' '+(Y+(Y===y?1:-1)*size)+'V'+Y+'h'+((X===x?1:-1)*size)+'"/>'
  if(settings.centers!==false)shape+='<path class="centers" d="M'+a.x+' '+mid[1]+'h'+ww+'M'+mid[0]+' '+a.y+'v'+hh+'"/>'
  shape+='<g class="focus44" transform="translate('+fx+' '+fy+')"><circle r="'+size*.62+'"/><path d="M-'+size+' 0H'+size+'M0 -'+size+'V'+size+'"/></g>'
  if(z>1)shape+='<circle cx="'+(dx+z*mid[0])+'" cy="'+(dy+z*mid[1])+'" r="'+size*.19+'" fill="white"/>'
  if(tall||!s.caption||!settings.type)return shape
  const plain=!!(s.signal||state.cover),style=s.lyricMode?s.lyricMotion:'hold',ticker=['scroll','crawl'].includes(style);
  shape+='<g transform="translate('+dx+' '+dy+') scale('+z+')">';
  if(reference&&!plain&&style!=='scroll'&&s.place!=='flat'){
   const {x,y,radius,floor}=reference,r=arcPath(reference,s.lift).radius;
   for(const a of [radius,r]){
    const b=Math.sqrt(Math.max(0,a*a-(y-floor)**2));
    shape+='<path class="'+(a===r?'baseline':'safe')+'" d="M'+(x-b)+' '+floor+'A'+a+' '+a+' 0 0 1 '+(x+b)+' '+floor+'"/>'
   }
   shape+='<path d="M'+(x-10)+' '+y+'h20M'+x+' '+(y-10)+'v20"/>'
  }else{
   const baseline=(ticker?(plain?.77*h:276):h*(style==='hold'?(plain?.9:.22):(plain?.87:.24)))+s.lift;
   shape+='<path class="baseline" d="M0 '+baseline+'H'+w+'"/>'
  }
  return shape+'</g>'
 }
 function paint(){
  raf=0;
  for(const l of layers){
   const show=locked||!!transient&&l.tall===!!transient.dataset.frameControl?.startsWith('tall');
   l.line.style.display=show?'block':'none';
   if(show&&get())l.line.innerHTML=marks(l.tall)
  }
 }
 const refresh=()=>{if((locked||transient)&&!raf)raf=requestAnimationFrame(paint)};
 const menu=$('guideMenu')
 let box,detach
 function dismiss(){detach?.();detach=null;box?.remove();box=null;menu.setAttribute('aria-pressed','false')}
 function editGuides(){
  if(box)return dismiss()
  if(!locked)button.click()
  box=document.createElement('div');box.className='guide44';box.id='guideOptions'
  box.setAttribute('role','dialog');box.setAttribute('aria-label','Precision Guides')
  document.body.append(box);menu.setAttribute('aria-pressed','true')
  detach=anchorTo(box,menu)
  const id=focus(),title=document.createElement('b');title.textContent='Precision · '+outputs[id].name;box.append(title)
  function save(){write('precision',settings);paint()}
  for(const [key,title] of [['snap','Snap to Guides'],['centers','Center Lines'],['ui','Shade UI Areas'],['type','Type Baseline']]){
   const l=document.createElement('label'),check=document.createElement('input')
   check.type='checkbox';check.checked=key==='type'?!!settings[key]:settings[key]!==false
   l.append(title,check);box.append(l)
   check.onchange=()=>{settings[key]=check.checked;save()}
  }
  for(const [i,title] of ['Focus X','Focus Y'].entries()){
   const l=document.createElement('label'),r=document.createElement('input'),v=document.createElement('span')
   r.type='range';r.min=0;r.max=100;r.value=focal(id)[i];r.setAttribute('aria-label',title)
   l.append(title,r,v);box.append(l);bindContextRange(r,50,'%')
   const show=()=>{v.textContent=r.value+'%';r.style.setProperty('--fill',v.textContent)}
   show();r.oninput=()=>{settings[id]=[...focal(id)];settings[id][i]=+r.value;show();save()}
  }
  const info=document.createElement('small')
  info.textContent=(id==='canvas'?'Upper focus leaves room for playback controls. ':'')+'Preview only. Margins are estimates. Hold Alt to release snapping.'
  const reset=document.createElement('button');reset.textContent='Reset Focus';reset.onclick=()=>{delete settings[id];save();dismiss();editGuides()}
  box.append(info,reset);box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')dismiss()}
 }
 menu.onclick=editGuides
 document.addEventListener('pointerdown',e=>{if(box&&!box.contains(e.target)&&!menu.contains(e.target))dismiss()},true)
 const button=$('guides');
 button.onclick=()=>{locked=!locked;button.setAttribute('aria-pressed',String(locked));paint()};
 document.addEventListener('pointerdown',e=>{
  const r=e.target.matches('input[type=range]')?e.target:fieldFor(e.target.closest('output'));
  if(!r||r.disabled||(!r.dataset.frameControl&&!r.closest('#sizeDials,#motionDetail')))return;
  active=transient=r;last=null;bypass=e.altKey||e.shiftKey;refresh()
 },true);
 document.addEventListener('pointermove',e=>{if(active){bypass=e.altKey||e.shiftKey;refresh()}},true);
 document.addEventListener('input',e=>{
  const r=e.target;if(!r.matches('input[type=range]'))return;
  if(r.classList.contains('wheelEdit')&&(r.dataset.frameControl||r.closest('#sizeDials,#motionDetail')))transient=r;
  if(active===r&&snap()&&!bypass){
   let stops=null;
   if(r.id==='sizeDials-lift'){
    const s=get().settings,arc=reference&&s.place!=='flat'&&!s.signal&&!get().cover&&(!s.lyricMode||s.lyricMotion!=='scroll');
    stops=arc?[0,Math.round(reference.clearance)]:[0]
   }else if(r.dataset.frameControl)stops=r.dataset.frameControl.endsWith('Zoom')?[100]:frameStops(get(r.dataset.frameControl.startsWith('tall')).settings.board.id,r.dataset.axis);
   if(stops){
    const val=+r.value,threshold=clamp((r.max-r.min)*3/Math.max(45,r.clientWidth),1,5);
    last=stops.find(n=>Math.abs(n-val)<=threshold*(n===last?1.6:1))??null;
    if(last!=null)r.value=last
   }
  }
  refresh()
 },true);
 document.addEventListener('change',e=>{
  if(!active&&transient===e.target){transient=null;paint()}
 },true);
 function release(){
  if(!active)return;
  active=transient=null;last=null;paint()
 }
 for(const name of ['pointerup','pointercancel'])document.addEventListener(name,release,true);
 function isolate(i){
  if(solo||!Number.isInteger(i)||i<0||i>=6||get().cover||get().settings.signal)return false;
  const key='m'+values()[i]+'-'+i;
  if(!scene().art[key])return false;
  for(const {tall,piece} of layers){
   const {W,H,z,dx,dy,ox,oy}=framing(get(tall).settings,get(tall).settings.board?.tall??tall);
   const area=get(tall).settings.board;piece.width=area?.width||W;piece.height=area?.height||H;
   const g=piece.getContext('2d');
   g.translate(dx-(area?.x||0),dy-(area?.y||0));g.scale(z,z);g.translate(ox,oy);

   scene().mount(g,key);piece.hidden=false
  }
  solo=true;return true
 }
 function restore(){if(solo)for(const l of layers)l.piece.hidden=true;solo=false}

 window.addEventListener('blur',()=>{release();restore()});
 return {refresh,isolate,restore,align,dismiss}
}
