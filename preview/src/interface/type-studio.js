import {colorField} from './color-picker.js'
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
export function buildType({get,edit,chain,addControls,hover,pick,openInk}){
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
 function swatch(parent,key,label,initial,alpha){
  const r=row(parent,label),btn=make('button',r,'','inkColor')
  btn.id='ink-'+key;btn.setAttribute('aria-label',label)
  const resolve=s=>setting(s,key)>=0?hex(setting(s,key)):key==='knockInk'?hex(setting(s,'accentInk')):s.letterColor||initial
  btn.onclick=()=>openInk(btn,label,key,resolve(get().s),alpha)
  if(['typeFill','knockInk'].includes(key)){
   const auto=make('button',r,'Auto','auto20');auto.onclick=()=>edit(s=>s[key]=-1)
   auto.title=key==='knockInk'?'Use Highlight Color':'Use Artwork Color'
  }
  r.append(chain(key,label))
  updates.push(s=>{
   const c=resolve(s)
   colorField(btn,c,setting(s,key)<0?'Inherited':null)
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
 title(host,'Text Fill')
 swatch(host,'typeFill','Fill Color','#fbf4da','typeOpacity')
 dials(host,'bodyDials',[['typeOpacity','Opacity',0,100,1,'%']])
 title(host,'Stroke')
 swatch(host,'keyInk','Stroke Color','#ffedc7','keyAlpha')
 dials(host,'outlineDials',[['keyWidth','Width',0,16,.25,' px'],['keyAlpha','Opacity',0,100,1,'%'],['typeGlow','Glow',0,100,1,'%']])
 options(host,'normalizeStroke','Normalize Stroke',['Off','On'])
 options(host,'keySide','Alignment',['Inside','Center','Outside'])
 options(host,'keyJoin','Corners',['Round','Bevel','Miter'])
 options(host,'styleTitle','Apply To',['Lyrics','Lyrics + Titles'])
 const fit=title(host,'Fitting');fit.append(chain('fitMode','Fitting'))
 options(host,'typeAlign','Alignment',['Left','Center','Right'])
 dials(host,'pathLimits',[['arcSpan','Arc Length',10,100,1,'%'],['flatSpan','Line Width',10,100,1,'%']])
 const sizes=options(host,'fitMode','Fit',['Auto','Cover','Frame','Object','Custom','Manual'],true)
 sizes.children[0].title='Keep the original composition sizing'
 sizes.children[5].title='Use Size directly. Text can extend beyond the frame.'
 const target=options(host,'fitTarget','Object',['Sun','Cover'])
 dials(host,'fitDials',[['fitWidth','Max Width',10,100,1,'%'],['fitPad','Padding',0,160,1,' px'],['fitX','Center X',0,100,1,'%'],['fitY','Baseline Y',0,100,1,'%']])
 options(host,'fitWrap','Wrapping',['Single Line','Two Lines'])
 options(host,'fitUniform','Size Limit',['Per Line','Section'])
 host.append($('letterFlow'))
 const highlight=title(host,'Word Highlight')
 highlight.append(chain('highlightMode','Highlight'))
 options(host,'highlightMode','Highlight',['None','Color','Fill','Weight','Invert','Underline','Knockout','Registration','Letterpress'],true)
 const fills=options(host,'fillMethod','Fill',['Word','Sweep','Letter','Ink','Active'],true)
 fills.classList.add('fillSteps');fills.parentElement.className='fillOptions'
 fills.parentElement.insertBefore(document.createTextNode('Fill Behavior'),fills)
 swatch(host,'accentInk','Active Color','#ffaf55')
 dials(host,'highlightDials',[['hitAmount','Intensity',0,150,1,'%']])
 title(host,'Knockout')
 const knockout=make('div',host)
 swatch(knockout,'knockInk','Background','#ffaf55','knockAlpha')
 dials(knockout,'knockDials',[['knockPad','Padding',0,32,.5,' px'],['knockAlpha','Opacity',0,100,1,'%']])
 title(host,'Word Emphasis').id='emphasis23'
 const wordBox=make('div',host,'','emWords'),style=make('div',host,'','emSet')
 const color=make('button',style,'','wordInk')
 color.title='Word Color';color.setAttribute('aria-label',color.title)
 function setColor(c){color.value=c;colorField(color,c)}
 setColor('#ff9662')
 color.onclick=()=>{
  if(!key)return
  const start=color.value
  const show=c=>{setColor(c);const b=wordBox.querySelector('[aria-pressed=true]');if(b)b.style.color=c}
  pick({anchor:color,label:color.title,color:start,
   preview:c=>{show(c);openInk.previewWord(key,c)},
   commit:c=>{openInk.clear();show(c);if(c!==start)edit(s=>{s.emphasis={...s.emphasis,[key]:{...s.emphasis?.[key],scale:s.emphasis?.[key]?.scale??1,weight:s.emphasis?.[key]?.weight??0,color:c}}},false,true)},
   cancel:()=>{openInk.clear();show(start);stamp='';words(get().s,get().l)}})
 }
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
  const picked=s.emphasis?.[key];setColor(picked?.color||'#ff9662');weight.value=picked?.weight||0;size.value=Math.round(100*(picked?.scale||1.15))
  l.text.trim().split(/\s+/).forEach((t,i)=>{
   const id=l.frame+'/'+i,b=make('button',wordBox,t)
   const o=s.emphasis?.[id]
   if(o)b.style.color=o.color
   b.setAttribute('aria-pressed',String(key===id))
   b.onclick=()=>{
    key=id
    for(const el of wordBox.children)el.setAttribute('aria-pressed',String(el===b))
    setColor(o?.color||'#ff9662');weight.value=o?.weight||0;size.value=Math.round(100*(o?.scale||1.15))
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
  // Keep the composition in design units, with at least three backing
  // samples per displayed pixel. Object-fit:contain limits both axes.
  const scale=Math.min(c.clientWidth/w,c.clientHeight/h)||.25
  const density=Math.min(2,Math.max(1,Math.ceil(scale*3*(devicePixelRatio||1))))
  if(c.width!==w*density||c.height!==h*density){c.width=w*density;c.height=h*density}
  g.setTransform(density,0,0,density,0,0)
  g.clearRect(0,0,w,h)
  const source=state.lines.includes(l)?state.lines:[l]
  const lines=source.map(row=>{
   const words=row.text.trim().split(/\s+/)
   if(words.length<=3&&row.text.length<=19)return row
   let count=Math.min(3,words.length)
   while(count>1&&words.slice(0,count).join(' ').length>17)count--
   const starts=row.starts?.slice(0,count)
   return {...row,text:words.slice(0,count).join(' '),starts}
  })
  // One aperture for the entire phrase. Only the chosen effect moves.
  const miniArc=arc?{x:w/2,y:1600,radius:1400,clearance:20,floor:1400,top:10}:null
  if(arc){
   cfg.fitMode=2;cfg.fitWidth=100;cfg.fitPad=0
   cfg.size=Math.min(102,Math.max(62,sz))
   cfg.fitWrap=0
  }
  drawType(g,{...state,settings:cfg,artwork:null,edition:null,lines,previewWidth:arc?w*.90:null},t,w,h,!arc,lines[source.indexOf(l)],miniArc,null,null,null,null,scale/density)
  shown=l;stage.dataset.line=l.text;stage.dataset.effect=mode
 }
 const sizeWatch=new ResizeObserver(()=>{if(!raf&&stage.clientWidth)paint(progress)})
 sizeWatch.observe(stage)
 function stop(){cancelAnimationFrame(raf);raf=0;testing=null;play.classList.remove('playing');play.title='Play Current Lyric';play.setAttribute('aria-label',play.title)}
 function start(mode,resume=0){
  stop();testing=mode;const l=get().l;if(!l)return
  const duration=Math.max(1,(l.end-l.frame)*1000/24),begin=performance.now()-duration*resume
  play.classList.add('playing');play.title='Pause Preview';play.setAttribute('aria-label',play.title)
  function run(now){
   if(!stage.clientWidth||get().l!==l){stop();paint();return}
   const u=Math.max(0,(now-begin)/duration)
   if(u>=1){stop();paint();return}
   paint(u);raf=requestAnimationFrame(run)
  }
  raf=requestAnimationFrame(run)
 }
 let paused=null
 play.onclick=()=>{
  if(raf){paused={l:shown,u:progress||0};stop();return}
  const resume=paused?.l===get().l?paused.u:0;paused=null;start(get().s.lyricMotion,resume)
 }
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
  knockout.inert=s.highlightMode!==6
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
