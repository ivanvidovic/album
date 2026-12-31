import {bindContextRange} from './context-range.js'
import {flows,dials,recipe,flowSpec,difficult} from '../modules/flow.js'
const $=id=>document.getElementById(id)
const on=(el,v)=>el.setAttribute('aria-pressed',String(!!v))
const labels=['Balance dense passages and held notes.','Use a wider window for gentler changes.','Keep each word closer to the center.','Even out travel through each phrase.','Introduce the next words earlier.','Linger longer and catch up in pauses.']
const marks=[[0,.48,1.34,2.78,4.44,5.48,6],[0,.68,1.64,3,4.36,5.32,6],[0,1.72,2.44,3,3.56,4.28,6],[0,1,2,3,4,5,6],[0,.48,1.12,1.9,3.04,4.38,6],[0,1.62,2.96,4.1,4.88,5.52,6]]
function emblem(i){
 const points=marks[i]
 return '<svg aria-hidden="true" viewBox="0 0 76 32"><path d="M5 27 Q38 -13 71 27" stroke="currentColor" opacity=".42" fill="none"/>'+points.map((p,j)=>'<circle cx="'+(5+11*p)+'" cy="'+(27-80*p/6*(1-p/6))+'" r="'+(j===3?3.6:2.1)+'" fill="currentColor" style="animation-delay:'+Math.round(110*p)+'ms"/>').join('')+'</svg>'
}
export function makeFlow({activate,state,clock,activeId,slider,before,save,mark,sync,seek,loop,finish,reviewing,status,outputs}){
 const host=$('flow47')
 host.innerHTML=`<div class="toolRow"><b>Lyric Flow</b><span id="fitName"></span><button id="flowReset">Reset</button></div>
 <div id="flowTiles"></div>
 <div id="flowInfo"></div>
 <div id="scope47"><button>Master</button><button>Format</button><button>Section</button></div>
 <div id="target47" hidden><select aria-label="Lyric flow target" id="targetFlow"></select><button id="link47">Relink</button></div>
 <details id="timing47"><summary>Timing</summary><div id="flowTiming"></div>
 <details id="type47"><summary>Type Adjustments</summary><div id="flowType"></div></details></details>
 <div class="row47"><button id="inspectFlow">Compare</button><button id="difficult47">Find Difficult Passages</button></div>
 <div id="onion47" hidden><div id="pair47"></div><div class="row47"><button id="capture47">Set Reference</button><button id="hold47">Hold to View</button></div>
 <label>Onion Skin <input id="opacity47" type="range" min="0" max="100" value="56"><output>56%</output></label>
 <div class="row47"><button id="word47">Word Marker</button><small id="speed47"></small></div></div>
 <div id="problems47" hidden><div class="row47"><button id="back47" aria-label="Previous passage">‹</button><button id="play47">Loop Passage</button><button id="next47" aria-label="Next passage">›</button><button id="rate47" title="Passage playback speed" aria-label="Passage playback speed">1×</button><button id="exit47">Done</button></div>
 <div id="why47" role="status"></div></div>`
 let scope=0,target='',stamp='',config='',lastState=null,reference=null,compare=false,peek=false,dot=false,opacity=.56
 let rate=1
 let measured=null,speed=0,baseSpeed=0,issues=[],review=null,scanning=false
 const sliders=new Map(),buttons=[]
 const scopeButtons=Array.from($('scope47').children)
 const saved=()=>state().lyricFlow
 function own(){return scope===0?saved()?.master:saved()?.[scope===1?'formats':'sections']?.[target]}
 function resolved(){return own()||(scope===2?saved()?.formats?.[activeId()]:null)||saved()?.master}
 const current=()=>recipe(resolved())
 function remember(){
  const root=state().lyricFlow??={master:{id:'adaptive'}}
  if(!scope)return root.master
  const bank=root[scope===1?'formats':'sections']??={}
  if(!Object.hasOwn(bank,target))Object.defineProperty(bank,target,{value:structuredClone(resolved()||root.master),writable:true,configurable:true,enumerable:true})
  return bank[target]
 }
 function snapshot(){
  const spec=flowSpec(state(),activeId())
  return structuredClone(spec||{base:{id:'adaptive'},sections:[],take:state().lines[0]?.id==='take6b-0'})
 }
 function previewFormat(){
  const profiles=state().delivery?.profiles
  if(!profiles||profiles[activeId()]?.lyrics)return
  const id=Object.keys(outputs).find(k=>!outputs[k].min&&profiles[k]?.lyrics)
  if(id&&scope!==1){activate(id);status('Previewing lyrics on '+outputs[id].name)}
  else status('Enable Lyrics in Outputs to preview this format')
 }
 function ensure(){
  if(!reference)reference=snapshot()
  const s=state().settings
  Object.assign(s,{lyricMode:true,lyricMotion:'crawl',normalizeLyrics:true,caption:true})
  const row=state().lines.find(l=>l.frame>=clock.frame)||state().lines[0]
  if(!clock.playing&&row&&!state().lines.some(l=>l.frame<=clock.frame&&l.end>clock.frame))seek(row.frame,true)
 }
 function set(id,reset=false){
  previewFormat();before();ensure()
  const q=remember()
  q.id=id
  if(reset&&q.tuned)delete q.tuned[id]
  for(const [k] of dials)delete q[k]
  Object.assign(q,q.tuned?.[id]||{})
  save();sync()
 }
 flows.forEach((p,i)=>{
  const b=document.createElement('button')
  b.innerHTML=emblem(i)+'<span>'+p.name+'</span>'
  b.dataset.flow=p.id;b.dataset.tip=labels[i]
  b.onclick=()=>set(p.id)
  buttons.push(b);$('flowTiles').append(b)
 })
 $('flowReset').onclick=()=>set(current().id,true)
 for(const [key,name,min,max,step,unit] of dials){
  const r=slider($(key==='tracking'||key==='scale'?'flowType':'flowTiming'),name,min,max,step,flows[0][key],v=>{
   const q=remember(),id=q.id
   q[key]=v;((q.tuned??={})[id]??={})[key]=v
   display()
  },flows[0][key],unit,()=>{before();ensure()},()=>{save();sync()})
  r.id='flow-'+key
  sliders.set(key,r)
 }
 function display(){
  const s=state().settings,q=current(),active=s.lyricMode&&s.lyricMotion==='crawl'&&s.normalizeLyrics!==false&&saved()
  const p=flows.find(v=>v.id===q.id)
  const changed=dials.some(([key])=>p[key]!==q[key])
  $('fitName').textContent=active?changed?'Custom':q.name:''
  buttons.forEach((b,i)=>{on(b,active&&q.id===flows[i].id);b.disabled=!state().lines.length})
  $('flowInfo').textContent=!state().lines.length?'Add timed lyrics to use flow.':!active?'Choose a preset to scroll timed lyrics.':!s.caption?'Lyrics are hidden.':scope&&!own()?'Linked to '+(scope===2&&saved()?.formats?.[activeId()]?'format':'master'):labels[flows.indexOf(p)]
  $('link47').disabled=!scope||!own()
  $('flowReset').disabled=!changed
  $('inspectFlow').disabled=!active||!s.caption
  $('difficult47').disabled=!state().lines.length
  $('timing47').hidden=!active
  if(!active||!s.caption){compare=false;peek=false}
  on($('inspectFlow'),compare);$('onion47').hidden=!compare
  if(compare)describe()
  for(const [key,r] of sliders){
   r.value=q[key];r.refreshValue()
   const reset=r.parentElement.querySelector('.revert')
   reset.disabled=p[key]===q[key]
   reset.onclick=()=>{r.value=p[key];r.oninput();r.onchange()}
   r.ondblclick=reset.onclick
  }
 }
 function refresh(force=false){
  if(!state()?.settings)return
  if(lastState!==state()){
   scope=0;reference=null;measured=null;compare=peek=false;lastState=state();stamp=''
   if(!reviewing()){review=null;scanning=false;$('problems47').hidden=true}
  }
  const parts=state().sections||[]
  scopeButtons[2].disabled=!parts.length
  if(!parts.length&&scope===2)scope=0
  const key=JSON.stringify([scope,activeId(),parts.map(p=>[p.id,p.name])])
  if(force||key!==stamp){
   stamp=key;config=''
   scopeButtons.forEach((b,i)=>on(b,scope===i))
   $('target47').hidden=!scope
   const entries=scope===1?Object.keys(outputs).filter(id=>!outputs[id].min).map(id=>[id,outputs[id].name]):parts.map(p=>[p.id,p.name])
   const menu=$('targetFlow')
   menu.replaceChildren(...entries.map(([id,name])=>new Option(name,id)))
   target=scope===1?(outputs[activeId()]?.min?'youtube':activeId()):parts.find(p=>p.from<=clock.frame&&p.to>clock.frame)?.id
   menu.value=target||'';if(menu.selectedIndex<0)menu.selectedIndex=0
   target=menu.value
  }
  const s=state().settings
  const fresh=JSON.stringify([s.lyricMotion,s.lyricMode,s.normalizeLyrics,s.caption,state().lines.length,own(),resolved(),target,compare])
  if(fresh!==config){config=fresh;display()}
  if(!measured||measured.lines!==state().lines)update(null)
 }
 scopeButtons.forEach((b,i)=>b.onclick=()=>{scope=i;if(i===1&&outputs[activeId()]?.min)activate('youtube');refresh(true)})
 $('targetFlow').onchange=e=>{target=e.target.value;config='';refresh()
  if(scope===2){const p=state().sections.find(p=>p.id===target);if(p&&!clock.playing)seek(p.from)}
  if(scope===1&&target!==activeId())activate(target)
 }
 $('link47').onclick=()=>{if(!scope||!own())return;before();delete saved()[scope===1?'formats':'sections'][target];save();sync()}
 function peak(strip,gate){
  if(!strip)return 0
  let max=0
  for(const a of strip.anchors)max=Math.max(max,strip.path.at(a.f+1)-strip.path.at(a.f))
  return Math.round(max*24*90/gate)
 }
 function describe(){
  const which=spec=>recipe(spec?.sections.find(([a,b])=>a<=clock.frame&&clock.frame<b)?.[2]||spec?.base).name
  $('pair47').textContent='Reference · '+which(reference)+'   /   Live · '+which(snapshot())
 }
 function speeds(){$('speed47').textContent='Peak '+baseSpeed+' → '+speed+'°/s'}
 function update(strip,gate){
  measured=strip?{strip,gate,lines:state().lines}:null
  issues=difficult(state().lines||[],strip,gate)
  speed=peak(strip,gate);speeds()
  if(compare)describe()
  if(scanning)explain()
 }
 function explain(){
  let row=issues.find(a=>a.i===review)
  const current=state().lines[review]
  $('why47').textContent=current?(row?(issues.indexOf(row)+1)+' / '+issues.length+' · '+row.why.join(' · '):'Within limits')+' — '+current.text:'No difficult passages detected.'
  $('play47').disabled=!current
  $('play47').textContent=reviewing()?'Stop Loop':'Loop Passage'
  for(const id of ['next47','back47'])$(id).disabled=!issues.length
  on($('difficult47'),scanning);$('problems47').hidden=!scanning
 }
 function jump(dir){
  const old=review??-1
  review=(dir>0?issues.find(v=>v.i>old)||issues[0]:issues.findLast(v=>v.i<old)||issues.at(-1))?.i
  if(review!=null)loop(review,rate)
  explain()
 }
 function exit(){if(reviewing())finish();review=null;scanning=false;explain()}
 $('rate47').onclick=()=>{
  const rates=[1,.85,.75,.5,1.25]
  rate=rates[(rates.indexOf(rate)+1)%rates.length]
  $('rate47').textContent=rate+'×'
  if(reviewing()){
   const running=clock.playing
   if(running)clock.pause()
   clock.reviewRate=rate
   if(running)clock.start()
  }
 }
 $('difficult47').onclick=()=>{
  if(scanning)return exit()
  previewFormat();scanning=true;review=null
  if(!measured)update(null)
  jump(1)
 }
 $('exit47').onclick=exit;$('back47').onclick=()=>jump(-1);$('next47').onclick=()=>jump(1)
 $('play47').onclick=()=>{if(reviewing())finish();else if(review!=null)loop(review,rate);explain()}
 $('inspectFlow').onclick=()=>{
  if(!compare)previewFormat()
  compare=!compare;peek=false;reference??=snapshot()
  if(compare){
   const rows=state().lines
   if(!clock.playing&&!rows.some(l=>l.frame<=clock.frame&&l.end>clock.frame)){
    const cue=rows[issues[0]?.i]||rows[0]
    if(cue)seek(cue.frame,true)
   }
   if(JSON.stringify(reference)===JSON.stringify(snapshot()))status('Reference set. Choose a different flow to compare.')
  }
  refresh();mark()
 }
 $('capture47').onclick=()=>{reference=snapshot();describe();mark();status('Current flow saved as reference')}
 const hold=v=>{peek=compare&&v;on($('hold47'),peek);mark()}
 $('hold47').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);hold(true)}
 $('hold47').onlostpointercapture=()=>hold(false)
 $('hold47').onkeydown=e=>{if([' ','Enter'].includes(e.key))hold(true)}
 $('hold47').onkeyup=()=>hold(false)
 window.addEventListener('keydown',e=>{if(compare&&e.key==='Shift'&&!e.repeat&&!e.target.matches('input,textarea,select'))hold(true)})
 window.addEventListener('keyup',e=>{if(peek&&e.key==='Shift')hold(false)})
 window.addEventListener('blur',()=>{if(peek)hold(false)})
 $('word47').onclick=()=>{dot=!dot;on($('word47'),dot);mark()}
 const alpha=$('opacity47')
 bindContextRange(alpha,56,'%')
 alpha.oninput=()=>{opacity=+alpha.value/100;alpha.nextElementSibling.textContent=alpha.value+'%';alpha.style.setProperty('--fill',alpha.value+'%');mark()}
 alpha.oninput()
 let lastRef
 return {refresh,leave(){if(scanning)exit();compare=peek=false;reference=null;config='';mark()},endReview(){if(scanning)explain()},
  inspect(id){
   return {compare,peek,dot:compare&&dot,opacity,reference,
    report(strip,gate){if(id===activeId()&&measured?.strip!==strip)update(strip,gate)},
    measure(strip,gate){if(id===activeId()&&lastRef!==strip){lastRef=strip;baseSpeed=peak(strip,gate);speeds()}}
   }
  }}
}
