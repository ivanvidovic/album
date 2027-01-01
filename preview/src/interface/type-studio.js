import {wordAt} from '../modules/reading.js'
import {hex,setting} from '../modules/type-ink.js'
import {drawType} from '../modules/letter-motion.js'
import {decorate} from './motion-icons.js'
const $=id=>document.getElementById(id)
const make=(tag,parent,text='',name='')=>{
 const node=document.createElement(tag);if(name)node.className=name
 node.textContent=text;parent.append(node);return node
}
const groups={
 hold:['holdRate','holdPower'],scroll:['scrollRate','scrollPower','lyricGap'],crawl:['marqueeSpeed','marqueeGap'],
 step:['stepRate','stepPower'],karaoke:['karaokeRate','hop','ball'],press:['pressRate','pressPower']
}
const tips={hold:'Hold the full line. Speed and Amount shape its crossfade.',scroll:'Move between lines on their vocal cues.',crawl:'Move along the line at a target speed in pixels per second.',step:'Bring each word in on its vocal cue.',karaoke:'Land on each word as it is sung.',press:'Print each word in time with the voice.'}
export function buildType({get,edit,chain,addControls,hover}){
 const host=$('type18'),detail=$('motionDetail'),tools=$('timing18'),updates=[]
 const title=(parent,text)=>make('h3',parent,text)
 const row=(parent,text)=>{
  const r=make('div',parent,'','inkRow');make('span',r,text);return r
 }
 function options(parent,key,label,items,full=false){
  const r=full?make('div',parent):row(parent,label)
  const wrap=make('div',r,'',full?'inkGrid':'inkStrip')
  wrap.setAttribute('role','group');wrap.setAttribute('aria-label',label)
  const cells=items.map((val,i)=>{
   const b=make('button',wrap,val);b.type='button';b.dataset.option=i;b.title=label+' · '+val
   b.onclick=()=>edit(s=>s[key]=i)
   return b
  })
  wrap.id='ink-'+key
  if(!full)r.append(chain(key,label))
  updates.push(s=>{
   let chosen=setting(s,key)
   if(key==='highlightMode'&&chosen<0)chosen=s.lyricMotion==='hold'&&s.fixedWords?1:0
   cells.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)))
  })
  return wrap
 }
 function swatch(parent,key,label,initial){
  const r=row(parent,label),btn=make('button',r,'','inkColor'),picker=make('input',r)
  picker.type='color';picker.id='ink-'+key;picker.setAttribute('aria-label',label)
  btn.onclick=()=>picker.click()
  picker.oninput=()=>edit(s=>s[key]=parseInt(picker.value.slice(1),16),true)
  picker.onchange=()=>edit(s=>s[key]=parseInt(picker.value.slice(1),16))
  if(key==='typeFill'){const auto=make('button',r,'Auto');auto.onclick=()=>edit(s=>s[key]=-1)}
  r.append(chain(key,label))
  updates.push(s=>{
   const n=setting(s,key),c=n<0?initial:hex(n)
   if(document.activeElement!==picker)picker.value=c
   btn.textContent=n<0?'Inherited':c.toUpperCase()
  })
 }
 const dials=(parent,id,defs)=>{make('div',parent).id=id;addControls(id,defs)}
 const rate=Object.keys(groups).filter(k=>k!=='crawl').map(k=>[k+'Rate','Speed',50,200,1,'%'])
 addControls('motionDetail',[...rate,...['step','hold','press','scroll'].map(k=>[k+'Power','Amount',0,150,1,'%']),
 ['marqueeSpeed','Speed',10,420,1,' px/s'],['marqueeGap','Gap',.25,6,.05,' em'],['lyricGap','Leading',105,190,1,'%'],['hop','Bounce',0,180,1,'%'],['ball','Ball Size',55,160,1,'%']])
 const eases={}
 for(const k of Object.keys(groups))eases[k]=options(tools,k+'Ease','Easing',['Linear','Smooth','Out','In']).parentNode
 const fixed=$('fixedOptions');tools.append(fixed)
 const extra=make('div',tools,'','extras18')
 extra.append($('bloomPhrase'))
 const highlight=title(host,'Word Highlight')
 highlight.append(chain('highlightMode','Highlight'))
 options(host,'highlightMode','Highlight',['None','Color','Fill','Weight','Invert','Underline','Knockout','Registration','Letterpress'],true)
 const fills=options(host,'fillMethod','Fill',['Word','Sweep','Letter','Ink','Active'],true)
 fills.classList.add('fillSteps');fills.parentElement.className='fillOptions'
 fills.parentElement.insertBefore(document.createTextNode('Fill Behavior'),fills)
 swatch(host,'accentInk','Highlight','#ffaf55')
 dials(host,'highlightDials',[['hitAmount','Intensity',0,150,1,'%']])
 title(host,'Fill and Stroke')
 swatch(host,'typeFill','Fill','#fbf4da')
 dials(host,'bodyDials',[['typeOpacity','Opacity',0,100,1,'%']])
 swatch(host,'keyInk','Stroke','#ffedc7')
 dials(host,'outlineDials',[['keyWidth','Width',0,16,.25,' px'],['keyAlpha','Opacity',0,100,1,'%']])
 options(host,'keySide','Alignment',['Inside','Center','Outside'])
 options(host,'keyJoin','Corners',['Round','Bevel','Miter'])
 options(host,'styleTitle','Apply To',['Lyrics','Lyrics + Titles'])
 const fit=title(host,'Fitting');fit.append(chain('fitMode','Fitting'))
 const sizes=options(host,'fitMode','Fit',['Auto','Cover','Frame','Object','Custom','Manual'],true)
 sizes.children[0].title='Keep the original composition sizing'
 sizes.children[5].title='Use Size directly. Text can extend beyond the frame.'
 const target=options(host,'fitTarget','Object',['Sun','Cover'])
 dials(host,'fitDials',[['fitWidth','Max Width',10,100,1,'%'],['fitPad','Padding',0,160,1,' px'],['fitX','Center X',0,100,1,'%'],['fitY','Baseline Y',0,100,1,'%']])
 options(host,'fitWrap','Wrapping',['Single Line','Two Lines'])
 options(host,'fitUniform','Size Limit',['Per Line','Section'])
 title(host,'Word Emphasis')
 const wordBox=make('div',host,'','emWords'),style=make('div',host,'','emSet')
 const color=make('input',style);color.type='color';color.value='#ff9662';color.title='Word color'
 const size=make('input',style);size.type='number';size.value=115;size.min=50;size.max=160;size.title='Word scale in percent'
 make('span',style,'%')
 const weight=make('select',style)
 for(const w of [0,300,400,500,600,700,800,900])make('option',weight,w||'Default').value=w
 weight.title='Word weight'
 let key='',stamp=''
 function modify(clear){
  if(!key)return
  edit(s=>{
   const obj={...s.emphasis}
   if(clear)delete obj[key]
   else obj[key]={color:color.value,weight:+weight.value,scale:Math.min(160,Math.max(50,+size.value||100))/100}
   s.emphasis=obj
  },false,true)
 }
 make('button',style,'Apply').onclick=()=>modify(false)
 make('button',style,'Reset').onclick=()=>modify(true)
 function words(s,l){
  const next=JSON.stringify([l?.frame,l?.text,s.emphasis])
  if(next===stamp)return
  stamp=next;wordBox.replaceChildren()
  if(!l){wordBox.textContent='Select a timed line';key='';return}
  if(!key.startsWith(l.frame+'/')||+key.split('/')[1]>=l.text.trim().split(/\s+/).length)key=l.frame+'/0'
  const picked=s.emphasis?.[key];color.value=picked?.color||'#ff9662';weight.value=picked?.weight||0;size.value=Math.round(100*(picked?.scale||1.15))
  l.text.trim().split(/\s+/).forEach((t,i)=>{
   const id=l.frame+'/'+i,b=make('button',wordBox,t)
   const o=s.emphasis?.[id]
   if(o)b.style.color=o.color
   b.setAttribute('aria-pressed',String(key===id))
   b.onclick=()=>{
    key=id
    for(const el of wordBox.children)el.setAttribute('aria-pressed',String(el===b))
    color.value=o?.color||'#ff9662';weight.value=o?.weight||0;size.value=Math.round(100*(o?.scale||1.15))
   }
  })
 }
 const stage=$('sampleLine'),c=make('canvas',stage),play=make('button',stage,''),g=c.getContext('2d')
 const veil=make('canvas',stage,'','inkVeil')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function blend(){
  if(!c.width||reduced.matches||!stage.clientWidth)return
  veil.width=c.width;veil.height=c.height;veil.getContext('2d').drawImage(c,0,0)
  veil.getAnimations().forEach(a=>a.cancel())
  veil.animate([{opacity:1},{opacity:0}],{duration:175,easing:'ease-out'})
 }
 play.title='Play Current Lyric';play.setAttribute('aria-label',play.title)
 let raf=0,testing=null,shown,progress,over=-1
 function paint(u){
  const {s,state,l,frame}=get()
  if(!stage.clientWidth)return
  if(!l){g.clearRect(0,0,c.width,c.height);stage.dataset.line='';return}
  if(shown&&shown!==l&&!get().playing)blend()
  if(!u&&u!==0)progress=null;else progress=u
  const mode=testing||(s.bloomPhrasing&&state.artwork==='night-bloom'&&state.sections?.some(p=>p.type==='Chorus'&&p.from<=l.frame&&l.frame<p.to)?'karaoke':s.lyricMotion)
  const arc=s.place==='arc'&&mode!=='scroll'&&(!special(state)||s.userArc)
  const w=1050,h=295,sz=Math.max(18,Math.min(114,s.size*1.28))
  const t=l.frame+(l.end-l.frame)*(progress??(frame>=l.frame&&frame<l.end?(frame-l.frame)/(l.end-l.frame):.55))
  const cfg={...s,caption:true,lyricMode:true,lyricMotion:mode,bloomPhrasing:false,size:sz,userArc:arc,place:arc?'arc':'flat',
   lift:arc?0:h*((mode==='scroll'||mode==='crawl')?-.27:mode==='hold'?-.4:-.37)+sz*.37,letterColor:'#fbf4da'}
  if(cfg.fitMode===4){cfg.fitY=58;cfg.lift=0}
  if(cfg.fitMode===1||cfg.fitMode===3){cfg.fitMode=2}
  if(arc)cfg.lift=0
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.clearRect(0,0,w,h)
  const lines=state.lines.includes(l)?state.lines:[l]
  const miniArc=arc?{x:w*.5,y:925,radius:760,clearance:14,floor:815,top:2}:null
  function arcFocus(path,q,offset,row){
   const {k,phase}=wordAt(row,t),at=i=>q.at[i]??q.at[k]??0
   const ease=x=>x*x*(3-2*x)
   const x=phase<.5?(at(k-1)+at(k))/2+(at(k)-at(k-1))*.5*ease(phase*2)
    :at(k)+(at(k+1)-at(k))*.5*ease(phase*2-1)
   // Keep short lines intact. On longer ones the camera travels only
   // through the overflow, with room for descenders and the ball.
   const em=Math.max(1,sz*q.scale),ball=mode==='karaoke'
   const zoom=Math.min(5,h*(ball?.25:.325)/em,Math.max(h*.235/em,w*.9/Math.max(1,q.width)))
   const travel=Math.max(0,(q.width-w*.88/zoom)*.5)
   const focus=mode==='crawl'?0:offset+Math.min(travel,Math.max(-travel,x))
   const [cx,cy,angle]=path.point(focus)
   g.translate(w/2,h*(ball?.56:.465));g.scale(zoom,zoom);g.rotate(-angle);g.translate(-cx,-cy)
  }
  drawType(g,{...state,settings:cfg,artwork:null,edition:null,lines,arcFocus},t,w,h,!arc,l,miniArc)
  shown=l;stage.dataset.line=l.text;stage.dataset.effect=mode
 }
 function stop(){cancelAnimationFrame(raf);raf=0;testing=null;play.classList.remove('playing')}
 function start(mode){
  stop();testing=mode;const l=get().l;if(!l)return
  const begin=performance.now(),duration=Math.max(1,(l.end-l.frame)*1000/24)
  play.classList.add('playing')
  function run(now){
   if(!stage.clientWidth||get().l!==l){stop();paint();return}
   const u=Math.max(0,(now-begin)/duration)
   if(u>=1){stop();paint();return}
   paint(u);raf=requestAnimationFrame(run)
  }
  raf=requestAnimationFrame(run)
 }
 play.onclick=()=>{if(raf){stop();paint()}else start(get().s.lyricMotion)}
 const buttons=$('lyricMotion')
 decorate(buttons,3,start,()=>{stop();paint()})
 buttons.addEventListener('pointerleave',()=>{if(testing){stop();paint()}})
 function refresh(){
  const {s,l}=get(),mode=s.lyricMotion||'hold'
  const list=groups[mode]||groups.hold
  for(const el of detail.children){
   const index=list.indexOf(el.dataset.key)
   el.hidden=index<0;el.style.order=index
   el.inert=mode==='hold'&&!s.fixedFade;el.classList.toggle('idle18',el.inert)
  }
  $('lyricHint').textContent=tips[mode]
  for(const [k,el] of Object.entries(eases)){
   el.hidden=k!==mode;el.inert=k==='crawl'||k==='hold'&&!s.fixedFade
  }
  fixed.hidden=false;fixed.style.visibility=mode==='hold'?'visible':'hidden'
  $('fixedWords').hidden=true
  const st=get().state
  target.children[0].textContent=st.artwork==='night-bloom'?'Flower':special(st)?'Artwork':'Sun'
  target.parentElement.inert=s.fitMode!==3
  for(const el of $('fitDials').children)el.inert=el.dataset.key==='fitX'||el.dataset.key==='fitY'?s.fitMode!==4:!s.fitMode||s.fitMode===5
  fills.parentElement.inert=s.highlightMode!==2
  $('highlightDials').inert=![1,2,3,5,6,7,8].includes(s.highlightMode)
  $('ink-fitWrap').parentElement.inert=mode!=='hold'||s.place==='arc'&&(!special(st)||s.userArc)||!!s.fitUniform
  for(const fn of updates)fn(s)
  words(s,l);if(!raf||shown!==l){stop();paint()}
 }
 function special(st){return st.artwork==='night-bloom'||st.edition!=null||st.cover||st.settings.signal}
 const track=$('lineTrack')
 function point(e){
  if(e.buttons||$('type').hidden)return
  const b=e.target.closest('button');if(!b)return
  const i=Array.prototype.indexOf.call(track.children,b);if(i<0)return
  if(over===i)return
  over=i;hover(i);refresh()
 }
 track.addEventListener('pointerover',point)
 function restore(){
  if(over===-1)return
  over=-1;hover(-1);refresh()
 }
 track.addEventListener('pointerleave',restore)
 document.addEventListener('pointermove',e=>{if(over!==-1&&!track.contains(e.target))restore()},{passive:true})
 window.addEventListener('blur',restore)
 refresh.frame=()=>{if(stage.clientWidth&&!raf){paint();const {s,l}=get();words(s,l)}}
 return refresh
}

// When an inspector must change height (for instance when a variable face
// exposes its axes), keep the surrounding rows continuous. Ignore drags,
// scroll changes, hidden panels, and elements with their own animation.
const movingRows=new WeakMap()
export function settlePanels(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 document.addEventListener('click',event=>{
  if(reduce.matches||!event.target.closest?.('button,summary'))return
  const panel=event.target.closest('#composeTools > section,#outputDock,#sheetContent,#quickMenu,.recordSettings')
  if(!panel)return
  const rack=panel.closest('.rack')||panel
  const top=rack.scrollTop,bounds=rack.getBoundingClientRect()
  const rows=[...panel.querySelectorAll(':scope > :not(hr),#axisStage > #specimen,#faces,#type18 > h3')].map(el=>[el,el.getBoundingClientRect()])
   .filter(([,r])=>r.height&&r.bottom>bounds.top&&r.top<bounds.bottom)
  requestAnimationFrame(()=>{
   if(!panel.isConnected||rack.scrollTop!==top||!panel.clientHeight)return
   for(const [el,r] of rows){
    if(!el.isConnected||el===event.target||el.contains(event.target)||el.hidden)continue
    const rect=el.getBoundingClientRect(),dy=r.top-rect.top
    if(!rect.height||Math.abs(dy)<1||Math.abs(dy)>bounds.height*.75)continue
    movingRows.get(el)?.cancel()
    movingRows.set(el,el.animate([{translate:'0 '+dy+'px'},{translate:'0 0'}],{duration:185,easing:'cubic-bezier(.2,.65,.25,1)'}))
   }
  })
 },true)
}
