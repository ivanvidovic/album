import {frameTarget} from './focus.js'
import {findRecipes,example,controls,findControls,destinations} from './recipes.js'
import {beside,moveBox,fitBox} from './float.js'
import {icon,label} from './icons.js'

export const catalog=[
 ['quick','Quick Tour','Explore a working copy of Last Stop, Nevada','record'],
 ['import','Import audio and lyrics','Create','folder'],
 ['chorus','Assign artwork to a chorus','Create','layers'],
 ['auto','Auto-animate the timeline','Create','dice'],
 ['art','Animate the artwork','Create','motion'],
 ['align','Align lyrics to vocals','Edit','lyrics'],
 ['move','Move and rearrange Looks','Edit','ripple'],
 ['cut','Adjust a transition','Edit','cut'],
 ['frame','Customize framing','Edit','crop'],
 ['canvas','Create a Spotify Canvas','Deliver','tall'],
 ['package','Prepare a release package','Deliver','family'],
 ['save','Save a portable project','Deliver','save'],
 ['export','Export files','Deliver','upload']
]
const $=id=>document.getElementById(id),query=s=>s&&document.querySelector(s)
const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
const button=(title,key,fn)=>{
 const b=make('button','',title);if(key)icon(b,key);b.onclick=fn;return b
}
const step=(title,copy,target,when,go,other)=>({title,copy,target,when,go,other})
const sheet='#sheetDialog[open] '
export function guidePlan(id,s){
 const audio=step('Add the recording',s.awaiting?'Your lyrics are here. Choose the recording to align a separate copy. The rehearsal stays intact.':'Choose an audio file or drop it onto Studio.','#audioOpen','audio','timeline')
 const words=step('Add your lyric sheet','Paste one phrase per line. Use [Chorus] on a line of its own for a section. Choose Update.','#sheet','words','lyrics','#applySheet')
 const attach=(s.awaiting||!s.audio)?[audio]:[]
 const text=s.lines?[]:[words]
 const pad=step('Choose a Look','Click a thumbnail to see the artwork change at the playhead.','#pads','look','looks','#stage')
 const drop=step('Place it on the timeline','Drag a thumbnail to the Looks track. Release at the vertical guide.','#events','block','looks','#pads')
 const art=s.edition?step('Move the illustration','Adjust Scale or Horizontal to change the crop. The lettering stays in place.','#editionTools [data-edition-key="motifScale"]','art','looks'):s.bloom?step('Shape the flower','Move Outer petals or Depth. Play a few seconds to see your change in motion.','#bloomDials','art','botanical'):step('Shape the artwork','Click the sky, road or car. Adjust a slider in the panel beside it.','#screens','art','visual','#inspectOpen')
 const records=step('Play your record','Open Records, drag the vinyl to scrub, then use this same button to return to Studio.','#recordsOpen','returned','studio')
 const exportStep=step('Review the queue','Open Export to check the file names, ranges and formats. Nothing renders until you confirm.','#exportOpen','exportOpen','outputs')
 const plans={
 quick:[art,
 step('Set the movement','Press Space to play. Adjust Motion, then listen for how Audio responds to the recording.','#editionMotion','art','motion'),
 step('Change the paper','Adjust Master Amount to see the surface change.','#masterDial','stock','surface'),
 step('Try a visualizer','Choose a visualizer such as Contours.','#bank','signal','visualizers'),
 step('Return to the print','Choose the original illustration to see the cover again.','#bank [data-signal="0"]','flower','visualizers'),
 step('Open Song Map','Inspect the sections and timed phrases together.','#mapSong','map','studio'),
 step('Jump to a lyric','Select a section, then click a lyric to hear that part.',sheet+'.partList','jump','map',sheet+'.lineList'),
 step('Compare formats','Open Outputs and choose a different shape. Use Compare to see it beside YouTube.','#outputs','board','studio'),
 records,
 step('Save this version','Click Save to download your practice project with its audio and edits.','#collect','saved','studio'),
 step('Find your copy','Open Projects. Choose Open and select the .avs file to work on a copy.','#projectMenu','library','studio')],

 import:[...attach,...(s.lines?[step('Review the sheet','Compare the lines and section headings. Update applies wording changes. Align uses the recording.','#paste','words','lyrics','#lineTrack')]:text)],
 align:[...attach,...text,step('Match the performance',s.scanning?'Alignment is running. Let it finish before reviewing the timing.':'Check your text first. Choose Align and let the vocal scan finish. Instrumental demos cannot supply real vocal timing.','#align','aligned','lyrics','#scanRail'),step('Check the entrances','Play a phrase, then click its text in Lyrics. Check the start and end times before choosing Confirm. Amber marks estimates.','#lyricList','review','lyrics','#play')],
 chorus:[...s.chorus?[]:[step('Mark a chorus','Mark the chorus on Sections, or insert [Chorus] in the lyric sheet before its first line and choose Update.','#sheet','section','lyrics','#applySheet')],
 step('Find the chorus','Open Song map. The section will stay linked when timing changes.','#mapSong','map'),
 step('Assign a Look','Use the button beside the chorus, then choose artwork. This follows the section when the recording arrives.',sheet+'[data-chorus] button:last-child','linked','map')],
 auto:[step('Choose the range','Open Auto. Choose Fill gaps to protect placed Looks, or Regenerate to replace unlocked shots.','#auto','autoOpen','timeline'),
 step('Generate the sequence','Review the range and behavior, then choose Generate. Undo restores your previous edit.',sheet+'.generator .actions .primary','generated','auto')],
 art:[art,step('Preview the movement','Play through the adjustment. A linked control updates the other formats too.','#play','play','timeline')],
 move:[...s.blocks?[]:[drop],step('Move a Look','Drag from the middle of an unlocked block. Release when its edge aligns with a nearby cut. Alt-drag copies.','#events','block','timeline','#snap')],
 cut:[...s.blocks>1?[]:[drop],step('Select a cut','Click a Look after the opening shot to select its incoming transition.','#events','selected','timeline'),
 step('Pick a transition','Hover over a symbol to see its motion. Choose a transition and set its duration.','#cutType','transition','motion','#cutType button')],
 frame:[step('Choose a frame','Select an output thumbnail. This focuses the controls without changing the queue.','.artboards','board','outputs'),
 step('Frame the artwork','Increase Scale to unlock horizontal and vertical movement. Drag the preview to reposition it.','[data-axis="Zoom"]','framed','outputs','#screens')],
 canvas:[...s.canvas?[]:[step('Include Canvas','Check the corner of the Canvas tile to include it in your export.','[data-queue="canvas"]','queued','outputs')],
 ...s.focus==='canvas'&&s.outputs?[]:[step('Inspect Canvas','Select the portrait thumbnail to see its own loop and framing controls.','[data-board="canvas"]','canvas','outputs')],
 step('Preview the loop','Choose a start and a length of 3–8 seconds. Play the range and watch the seam. Canvas is silent.','#auditionOutput','audition','canvas','.timeDials'),exportStep],
 package:[step('Choose a package','Release, Social and Loops select groups of formats. A marked range takes priority over a chorus.','.pkg26','pack','outputs','.artboards'),exportStep],
 save:[step('Save a portable copy','Click Save or press Ctrl S. The downloaded .avs contains this project and its attached media.','#collect','saved'),
 step('Reopen later','Open Projects and choose the saved .avs to continue on another machine. Keep this copy with your release files.','#projectMenu','library')],
 export:[s.queue?exportStep:step('Check the current output','Open Export for the current format. To include more formats, check their corners first.','#exportOpen','exportOpen','outputs','.artboards'),
 step('Render and download','Review any warnings. When ready, choose Export. Each file shows its progress. Keep Studio open until the download starts.',sheet+'#renderSet','rendered','export')]
 }
 return plans[id]
}
export function installShowMe(api){
 const panel=$('tour'),help=$('tourOpen'),menu=make('section','help36'),rings=['focus36','peer36'].map(c=>make('i',c))
 let id,steps,index=0,current,timer,scrollTimer,locked,drag,pass=false,done=false,home=null,watched,hold=false
 document.body.append(menu,...rings);menu.hidden=true;menu.id='help36'
 menu.setAttribute('aria-label','Help');menu.setAttribute('role','dialog')
 const top=make('div','guideTop'),progress=make('small',''),dismiss=button('','close',()=>close(true))
 label(dismiss,'Pause guide');top.append(progress,dismiss)
 const title=make('b',''),copy=make('p',''),foot=make('div',''),back=button('Back',null,()=>show(index-1)),next=button('Skip',null,()=>show(index+1)),demo=button('Practice',null,()=>practice(id))
 foot.append(back,demo,next);panel.replaceChildren(top,title,copy,foot);panel.setAttribute('aria-live','polite')
 const practice=key=>{
  if(api.practice){start(key);return}
  const url=new URL(location.href);url.search='';url.searchParams.set('practice',key);window.open(url.href,'_blank','noopener')
 }
 function hideMenu(){menu.hidden=true;help.setAttribute('aria-expanded','false')}
 function menuAt(){
  const r=help.getBoundingClientRect()
  moveBox(menu,fitBox(r.right-menu.offsetWidth,r.bottom+8,menu.offsetWidth,menu.offsetHeight))
 }
 let resumeGuide
 function open(){
  if(!menu.hidden){hideMenu();return}
  if(id)close(true)
  const input=make('input','');input.type='search';input.placeholder='Search guides or describe a look…';input.setAttribute('aria-label','Search guides')
  const list=make('section','guideList')
  const header=make('div','guideHeader')
  header.append(make('b','helpHeading','Show Me'),button('Browse How-To Guides',null,()=>{
   input.value='';list.replaceChildren();results('');list.scrollTop=0;input.focus()
  }))
  menu.replaceChildren(header,input,list)
  function readGuide(r){
   const back=button('‹  All Results',null,()=>{resumeGuide=null;filter();input.focus()})
   const card=make('article','recipe'),steps=make('ol','')
   const path=destinations[r.title]?.split(' ')||[]
   const destination=(i)=>{
    const anchor=path[i]||r.anchor,el=$(anchor)
    const panel=['openProject','showVersions','saveProject','importMedia','projectMenu','duplicateProject'].includes(anchor)?'projects':
      anchor==='mapSong'?'map':r.panel==='records'&&anchor!=='typeEye'?'records':
      el?.closest('#deck')?'timeline':el?.closest('[role=tabpanel]')?.id||(['outputDock','auditionOutput'].includes(anchor)?'outputs':el?'studio':r.panel)
    return {anchor,panel}
   }
   r.steps.forEach((text,i)=>{
    const row=make('li','')
    const b=button(text,null,()=>{
     resumeGuide={r,i}
     const {anchor,panel}=destination(i)
     steps.querySelectorAll('button').forEach(el=>el.removeAttribute('aria-current'))
     b.setAttribute('aria-current','step')
     api.locate({panel,anchor,press:r.press})
     if(['records','projects','map'].includes(panel)||innerWidth<820)hideMenu()
     else moveBox(menu,{left:12,top:Math.max(12,help.getBoundingClientRect().bottom+8)})
    })
    if(resumeGuide?.r===r&&resumeGuide.i===i)b.setAttribute('aria-current','step')
    row.append(b);steps.append(row)
   })
   const open=button(r.press?'Find in Examples':'Open '+({projects:'Project Library',records:'Records',map:'Song Map'}[r.panel]||r.panel[0].toUpperCase()+r.panel.slice(1)),null,()=>{hideMenu();api.locate(r)})
   open.className='locate'
   card.append(back,make('small','category',r.section),make('h3','',r.title),steps,make('p','check',r.tip),open)
   steps.insertAdjacentHTML('beforebegin',example(r))
   if(!['records','projects','map'].includes(r.panel)&&innerWidth>=820){
    api.locate(r)
    moveBox(menu,{left:12,top:Math.max(12,help.getBoundingClientRect().bottom+8)})
   }
   const related=findRecipes(r.section).filter(x=>x!==r&&r.section===x.section).slice(0,2)
   if(related.length)card.append(make('small','category','Related Guides'))
   for(const other of related)card.append(button(other.title,null,()=>readGuide(other)))
   list.replaceChildren(card);list.scrollTop=0;back.focus({preventScroll:true})
  }
  function results(q){
   const matches=findRecipes(q)
   if(!matches.length)return
   list.append(make('small','category','How-To Guides'))
   for(const r of matches){
    const b=button(r.title,null,()=>readGuide(r));b.className='recipeHit'
    b.append(make('small','',r.section));list.append(b)
   }
  }
  // Only inspect accessible labels, never user text, lyric lines or file values.
  // Refresh on every opening so scope-specific controls match the current work.
  const index=new Map(controls.map(c=>[c[0]+c[1],c]))
  for(const section of ['looks','motion','surface','type','lyrics','outputDock','deck']){
   const root=$(section)
   const label=({outputDock:'Outputs',deck:'Timeline'})[section]||section[0].toUpperCase()+section.slice(1)
   for(const el of root.querySelectorAll('button,input,select')){
    if(el.closest('#lyricList,#events,#lineTrack,#parts,#moments,#pads,#otherPads,#faces'))continue
    let text=(el.getAttribute('aria-label')||el.title||el.dataset.tip||'').trim()
    if(!text||text.length>95||/^\d/.test(text))continue
    const dial=el.closest('.dial'),key=dial?.dataset.key
    const context=({keyAlpha:'Stroke',keyWidth:'Stroke',typeOpacity:'Text Fill',knockAlpha:'Knockout',knockPad:'Knockout',hitAmount:'Word Highlight'})[key]||
     ({materialDials:'Amount',scaleDials:'Scale',carDials:'Car',skyDials:'Sky',roadDials:'Road',wiggleDials:'Mountains',signalColors:'Visualizer',printColors:'Artwork',petalColors:'Botanical'})[dial?.parentElement.id||el.closest('.colors20')?.id]
    if(context&&!text.toLowerCase().includes(context.toLowerCase()))text=text.replace(/^(Reset |Unlink |Link )?(.*)$/,(m,p,n)=>(p||'')+context+' '+n)
    index.set(label+text,[label,text,el.id,el])
   }
  }
  for(const heading of document.querySelectorAll('#type18 h3')){
   const name=heading.firstChild.textContent.trim()
   index.set('Type'+name,['Type',name,heading.id,heading])
  }
  function references(q){
   const matches=findControls(q,[...index.values()])
   if(!matches.length)return
   list.append(make('small','category','Control Reference'))
   for(const [section,name,id,node] of matches){
    const b=button(name,null,()=>{hideMenu();api.locate({panel:section.toLowerCase(),anchor:id,node})})
    b.className='controlHit';b.append(make('small','',section));list.append(b)
   }
  }
  function filter(){
   list.replaceChildren();list.scrollTop=0;const q=input.value.trim().toLowerCase();if(q)results(q)
   const add=(title,glyph,fn,meta='')=>{
    const b=button(title,glyph,()=>{hideMenu();fn()})
    if(meta)b.append(make('small','',meta))
    list.append(b)
   }
   if(!q&&resumeGuide)add('Resume · '+resumeGuide.r.title,null,()=>{menu.hidden=false;help.setAttribute('aria-expanded','true');readGuide(resumeGuide.r)})
   const saved=api.read()
   if(!q&&saved&&catalog.some(c=>c[0]===saved.id))add('Resume · '+saved.title,'play',()=>start(saved.id,saved),'')
   let group=''
   for(const [key,name,section,glyph] of catalog){
    if(q&&!(name+' '+section).toLowerCase().includes(q))continue
    if(key!=='quick'&&group!==section){group=section;list.append(make('small','category',section))}
    add(name,glyph,()=>key==='quick'?practice(key):start(key),key==='quick'?'Practice · Last Stop, Nevada':'')
   }
   if(!q||'keyboard shortcuts'.includes(q))add('Keyboard Shortcuts','keyboard',()=>$('help').click(),'?')
   if(!q||'about studio'.includes(q))add('About Studio','tour',()=>$('information').click())
   if(!q||'performance diagnostics'.includes(q))add('Performance','wave',api.performancePanel)
   for(const name of ['Report a Bug','Request a Feature']){
    if(!q||name.toLowerCase().includes(q))add(name,name.includes('Bug')?'tour':'add',()=>api.feedback(name))
   }
   if(!q)results(q);else references(q)
   if(!list.childElementCount)list.append(make('p','','No matching guides'))
  }
  input.oninput=filter;input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
  menu.hidden=false;help.setAttribute('aria-expanded','true');filter();menuAt();input.focus({preventScroll:true})
 }
 help.onclick=open;help.setAttribute('aria-haspopup','dialog')
 function clear(){
  clearTimeout(timer);clearTimeout(scrollTimer);scrollTimer=0;watched=null;locked=null
  for(const ring of rings){ring.hidden=true;ring.classList.remove('success36')}
 }
 function close(pause=false){
  if(!id)return
  if(!pause)api.save(null)
  observer.disconnect();clear();panel.hidden=true;document.body.append(panel,...rings)
  id=current=null;api.restore(home);home=null
 }
 function start(key,resume){
  if(!catalog.some(c=>c[0]===key))return
  hideMenu();if(id)close()
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']})
  home=api.snapshot();id=key;steps=guidePlan(id,api.state())
  const n=resume?steps.findIndex(x=>x.when===resume.when):0
  show(Math.max(0,n))
 }
 function show(i){
  clear();pass=false;done=i>=steps.length
  if(done){
   api.save(null);title.textContent='End of guide';progress.textContent='SHOW ME'
   copy.textContent=api.practice?'You’re working in a practice copy. Close this tab to return to your original project.':'Replay any guide from Help whenever you need it.'
   back.hidden=demo.hidden=true;next.textContent=api.practice?'Close practice':'Done'
   next.onclick=()=>{close();if(api.practice)window.close()}
   panel.classList.remove('complete36');current=null;place();return
  }
  index=i;current=steps[index]
  api.save({id,when:current.when,title:current.title})
  api.go(current.go)
  progress.textContent=(api.practice?'PRACTICE':'SHOW ME')+'   '+(i+1)+' / '+steps.length
  title.textContent=current.title;copy.textContent=current.copy
  back.hidden=false;back.disabled=!i;demo.hidden=api.practice||!!window.recordsBridge
  next.textContent='Skip';next.onclick=()=>show(index+1);panel.classList.remove('complete36')
  panel.hidden=false;place(true)
 }
 function target(){
  if(!current)return null
  if(current.when==='returned'){
   const description=window.recordsBridge?'Drag the vinyl, explore Browse or try Immerse. Use Studio at the top to return.':current.copy
   if(copy.textContent!==description)copy.textContent=description
   return $('recordsOpen')
  }
  if(current.when==='board'&&current.target==='#outputs'&&api.state().outputs)return query('.artboards')
  if(current.when==='review'&&query('#sheetDialog[open] .timing'))return query('#sheetDialog[open] .actions .primary')||query('#sheetDialog[open] .timing')
  if(current.when==='art'&&current.go==='visual'&&!$('palette').hidden)return query('#localRows input:not(:disabled)')||$('palette')
  if(current.when==='linked'&&query('.pick26:not([hidden])'))return query('.pick26:not([hidden])')
  return query(current.target)
 }
 function place(scroll=false){
  if(!id||drag||hold)return
  const modal=query('dialog[open]:modal'),scope=modal||document.body
  if(panel.parentElement!==scope)scope.append(...rings,panel)
  const node=target()
  if(scroll&&node&&!window.recordsBridge&&node!==$('screens')&&node!==$('events'))node.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  const bounds=[node,query(current?.other)].map((el,i)=>{
   const ring=rings[i],r=el?.getBoundingClientRect()
   if(!r?.width||!r.height||modal&&!modal.contains(el)){ring.hidden=true;return null}
   const left=Math.max(6,r.left),right=Math.min(innerWidth-6,r.right),top=Math.max(6,r.top),bottom=Math.min(innerHeight-6,r.bottom)
   ring.hidden=right<=left||bottom<=top
   if(ring.hidden)return null
   frameTarget(ring,el)
   return {left,right,top,bottom}
  })
  const w=panel.offsetWidth,h=panel.offsetHeight
  const pos=locked?fitBox(...locked,w,h):bounds[0]?beside(node?.closest('#palette')?.getBoundingClientRect()||bounds[0],w,h,'right',bounds[1]?[bounds[1]]:[]):fitBox(innerWidth-w-22,innerHeight-h-26,w,h)
  moveBox(panel,pos);watched=node
 }
 function notify(action){
  if(!current||pass||done)return
  if(action==='palette'){place();return}
  if(current.when!==action)return
  pass=true;panel.classList.add('complete36');rings[0].classList.add('success36')
  progress.textContent='✓  '+(index+1)+' / '+steps.length
  clearTimeout(timer)
  timer=setTimeout(()=>{rings[0].classList.remove('success36');if(id)show(index+1)},480)
 }
 function schedule(){
  if(!id||scrollTimer)return
  scrollTimer=setTimeout(()=>{scrollTimer=0;place()},35)
 }
 for(const ring of rings){ring.hidden=true;ring.classList.remove('success36')}
 top.onpointerdown=e=>{
  if(e.button||e.target.closest('button'))return
  drag=[e.clientX-panel.offsetLeft,e.clientY-panel.offsetTop];top.setPointerCapture(e.pointerId);panel.classList.add('drag36')
 }
 top.onpointermove=e=>{
  if(!drag)return
  const pos=fitBox(e.clientX-drag[0],e.clientY-drag[1],panel.offsetWidth,panel.offsetHeight)
  locked=[pos.left,pos.top];moveBox(panel,pos)
 }
 top.onlostpointercapture=()=>{drag=null;panel.classList.remove('drag36')}
 document.addEventListener('pointerdown',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&!help.contains(e.target))hideMenu()
  if(id&&e.target.closest('input[type=range],.pad,.event'))hold=true
 },true)
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,()=>{hold=false;schedule()},true)
 document.addEventListener('click',e=>{
  if(!current||panel.contains(e.target))return
  const q=e.target.closest('button')
  if(q){
   for(const [selector,action] of [['.pad','look'],['#events .event','selected'],['#cutType button','transition'],['#auditionOutput','audition'],['#play','play'],['#projectMenu','library'],]){
    if(q.matches(selector))notify(action)
   }
   if(q.dataset.signal!=null)notify(q.dataset.signal==='0'?'flower':'signal')
   if(q.matches('.mapLine,.mapStamp,#sheetClose'))notify('jump')
   if(q.dataset.board){notify('board');if(q.dataset.board==='canvas')notify('canvas')}
   if(q.dataset.queue)queueMicrotask(()=>{const s=api.state();if(s.queue&&(id!=='canvas'||s.canvas))notify('queued')})
  }
  
  schedule()
 },true)
 document.addEventListener('change',e=>{
  if(e.target.closest('#localRows,#bloomDials,#editionTools,#editionMotion'))notify('art')
  if(e.target.closest('#surface'))notify('stock')
  if(e.target.matches('#outputDock [data-axis]'))notify('framed')
 },true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(!menu.hidden||id)&&!window.recordsBridge&&!query('dialog[open]')&&!hold){
   e.preventDefault();e.stopImmediatePropagation();if(!menu.hidden)hideMenu();else close(true)
  }else if(!menu.hidden&&e.target.closest('#help36')&&e.key==='Enter'&&e.target.matches('input')){
   e.preventDefault();e.stopImmediatePropagation();menu.querySelector('.guideList button')?.click()
  }
 },true)
 document.addEventListener('scroll',schedule,true)
 window.addEventListener('resize',()=>{if(!menu.hidden)menuAt();schedule()})
 const observer=new MutationObserver(()=>{if(id&&(panel.parentElement!==(query('dialog[open]:modal')||document.body)||target()!==watched))schedule()})
 return {start,notify,close,schedule}
}
