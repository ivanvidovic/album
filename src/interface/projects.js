import {area} from './select28.js';
import {icon,label} from './icons.js';
const el=(tag,css='',text='')=>{const e=document.createElement(tag);e.className=css;e.textContent=text;return e};
const time=(v,seconds=false)=>new Date(v).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',...(seconds?{second:'2-digit'}:{})});
const lengthOf=f=>Math.floor(f/1440)+':'+String(Math.floor(f/24%60)).padStart(2,'0');
function lamp(){
 const s=document.getElementById('collect').dataset.save||'saved';
 const lamp=el('small','saveState',({warning:'Check storage',pending:'Saving…',saved:'Saved Locally'})[s]);
 lamp.dataset.save=s;return lamp
}
// The project browser is a view. The host owns switching, storage and downloads.
export function projectPanel(api,initial=''){
 const {body,button,library,id}=api;
 body.className='projects';
 const heading=el('div','currentFile'),name=el('input','currentTitle');
 name.type='text';name.setAttribute('aria-label','Project Name');name.value=api.name;name.maxLength=100;
 label(name,'Rename this project');
 name.onchange=()=>{const value=name.value.trim();if(value){api.rename(value);cards()}else name.value=api.name};
 name.onkeydown=e=>{if(e.key==='Enter')name.blur()};
 const listing=button('Include in Records',()=>{api.include(id,!api.listed(id));syncListing()},'record','listing')
 function syncListing(){
  listing.setAttribute('aria-pressed',String(api.listed(id)))
  for(const b of wall.querySelectorAll('.tileRecord'))b.setAttribute('aria-pressed',String(api.listed(b.dataset.id)))
 }
 listing.hidden=api.isEdition(id)
 listing.setAttribute('aria-pressed',String(api.listed(id)))
 heading.append(name,listing,lamp());
 const tools=el('div','projectTools'),prompt=el('div','projectPrompt'),wall=el('div','projectWall'),foot=el('div','projectMedia');
 const caption=el('div','collectionTitle'),hint=el('p','libraryHint');
 const stage=el('div','projectStage')
 stage.append(wall)
 body.append(heading,tools,prompt,caption,stage,foot,hint);
 prompt.hidden=true;
 const message='Save downloads an .avs copy. Autosave and versions stay in this browser.';
 hint.textContent=message;
 const add=(host,title,glyph,fn,help)=>{
  const b=button(title,fn,glyph);
  if(help)label(b,help);
  host.append(b);return b
 };
 const open=add(tools,'Open','folder',()=>api.pick('projectFile'),'Open audio, AVS or ZIP');
 open.id='openProject';
 const save=add(tools,'Save','save',api.save,'Save project copy · Ctrl S');save.id='saveProject';
 add(tools,'Save As','exportFile',()=>ask('saveAs'),'Name a separate project and download a copy').id='saveAs';
 add(tools,'Duplicate','duplicate',()=>ask('duplicate'),'Make a separate working copy here').id='duplicateProject';
 add(tools,'Template','layers',()=>ask('template'),'Save a protected template from this project').id='makeTemplate';
 const history=add(tools,'Versions','clock',toggleHistory,'Open a saved version as a new copy');history.id='showVersions';
 history.setAttribute('aria-pressed','false');
 if(!id){heading.hidden=true;tools.replaceChildren(open)}
 else add(heading,'Close Project','close',api.closeProject).classList.add('closeCurrent')
 function ask(action){
  const [title,suffix]=({saveAs:['Save As',''],duplicate:['Duplicate',' copy'],template:['Make template',' template']})[action];
  if(!title)return;
  const input=el('input');input.type='text';input.maxLength=100;input.value=api.suggest(name.value,suffix,action);input.setAttribute('aria-label','New Project Name');
  const dismiss=()=>{prompt.hidden=true;heading.hidden=false;prompt.replaceChildren()};
  const accept=button(title,async()=>{
   if(!input.value.trim())return input.focus();
   accept.disabled=true;
   try{await api.fork(action,input.value.trim());if(action==='template'){dismiss();cards();hint.textContent='Template saved. Open it to work on a copy.'}}
   finally{accept.disabled=false}
  },'check','primary');
  accept.id='acceptProject';
  const no=button('',dismiss,'close');label(no,'Cancel');
  prompt.replaceChildren(input,accept,no);heading.hidden=true;prompt.hidden=false;
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();accept.click()}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss()}};
  input.focus();input.select()
 }
 const wrap=el('div','import48'),options=el('div','importOptions')
 const trigger=add(wrap,'Import','folder',()=>showOptions(options.hidden))
 function showOptions(open){options.hidden=!open;trigger.setAttribute('aria-expanded',String(open))}
 trigger.id='importMedia';trigger.setAttribute('aria-controls','importItems')
 options.id='importItems';showOptions(false);wrap.append(options);if(id)body.append(wrap)
 body.onpointerdown=e=>{if(!wrap.contains(e.target))showOptions(false)}
 wrap.onkeydown=e=>{if(e.key==='Escape'&&!options.hidden){e.preventDefault();e.stopPropagation();showOptions(false);trigger.focus()}}
 wrap.onfocusout=e=>{if(e.relatedTarget&&!wrap.contains(e.relatedTarget))showOptions(false)}
 for(const [title,control,glyph,help] of [['Song','audioFile','wave','Choose a Song'],['Lyrics','sheetFile','lyrics','Import lyrics'],['Cover','imageFile','looks','Use a different cover'],['Font','fontFile','type','Load Font']]){
  add(options,title,glyph,()=>api.pick(control),help)
 }
 if(api.hasArt)add(options,api.cover?'Restore Artwork':'Show Imported Cover',api.cover?'layers':'looks',api.toggleArt);
 let batch=[],rows=[],page=initial==='examples'||api.isEdition(id)?1:0,brush=false
 const bar=el('div','browserTools'),search=el('input'),actions=el('div','batchActions')
 search.type='search';search.placeholder='Find a Project';search.setAttribute('aria-label',search.placeholder)
 function menu(title,items,initial=0){
  const field=el('select')
  field.setAttribute('aria-label',title)
  items.forEach((x,i)=>field.add(new Option(x,i)))
  field.selectedIndex=Number.isInteger(initial)&&initial>=0&&initial<items.length?initial:(title==='View'?1:0)
  return field
 }
 const size=menu('View',['Small','Medium','Large','List'],api.read('library.view',1))
 const sort=menu('Sort Projects',['Recent','Name','Duration','Artist'],api.read('library.sort',0))
 const paint=button('Select',()=>{brush=!brush;selection([])},'check')
 const filter=menu('Filter',['All','In Records','Pinned','With Lyrics','Awaiting Audio'])
 bar.append(search,filter,sort,size,paint)
 stage.before(bar);foot.append(actions)
 const stored=api.read('library.scroll',{}),positions=Array.isArray(stored)?stored:[]
 const views=['Projects','Examples','Trash'].map((title,i)=>({
  title,query:'',filter:0,y:Number.isFinite(positions?.[i])?Math.max(0,positions[i]):0
 }))
 const tabs=views.map(({title},i)=>button(title,()=>switchPage(i)))
 let scrollTimer
 const writePositions=()=>{
  if(!scrollTimer)return
  clearTimeout(scrollTimer);scrollTimer=0;api.write('library.scroll',positions)
 }
 const dialog=body.closest('dialog')
 const controller=new AbortController()
 const cleanup=()=>{
  if(dialog?.open&&stage.isConnected)return
  writePositions();observer?.disconnect();proofs.clear();controller.abort()
 }
 dialog?.addEventListener('close',cleanup,{signal:controller.signal})
 window.addEventListener('pagehide',writePositions,{signal:controller.signal})
 const remember=()=>{
  if(wall.classList.contains('showHistory')||!wall.clientHeight)return
  const view=views[page]
  view.query=search.value;view.filter=filter.selectedIndex
  view.y=wall.scrollTop
  // A temporary search should never replace the full collection's position on disk.
  if(!view.query&&!view.filter&&positions?.[page]!==view.y){
   positions[page]=view.y;clearTimeout(scrollTimer);scrollTimer=setTimeout(writePositions,150)
  }
 }
 wall.addEventListener('scroll',remember,{passive:true})
 function resize(){wall.dataset.view=['small','medium','large','list'][size.selectedIndex]}
 size.onchange=()=>{resize();api.write('library.view',size.selectedIndex)}
 search.oninput=filter.onchange=()=>cards(0)
 sort.onchange=()=>{api.write('library.sort',sort.selectedIndex);cards(0)}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function dissolve(){
  if(reduced.matches||!wall.childElementCount)return
  // Move the old tiles as-is. Cloning canvases would leave their bitmaps blank.
  // Only the live wall participates in focus, hit testing or selection.
  const y=wall.scrollTop,out=el('div',wall.className+' departing')
  out.inert=true;out.setAttribute('aria-hidden','true')
  out.dataset.view=wall.dataset.view
  out.append(...wall.children);wall.after(out);out.scrollTop=y
  const fade=out.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-in-out',fill:'forwards'})
  fade.onfinish=fade.oncancel=()=>out.remove()
 }
 function switchPage(i,clear=false){
  if(page===i&&!clear)return
  remember();writePositions()
  if(page!==i)dissolve()
  page=i;brush=false
  search.value=clear?'':views[i].query;filter.selectedIndex=clear?0:views[i].filter
  cards(clear?0:views[i].y)
 }
 // Only prepare artwork near the viewport. Empty square slots reserve final geometry.
 const proofs=new Map(),previews=new Map()
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting||!wall.contains(target))continue
   observer.unobserve(target);previews.get(target)?.();previews.delete(target)
  }
 },{root:wall,rootMargin:'100px 0px'}):null
 function thumbnail(item){
  const node=el(item.example?'canvas':'img')
  if(item.example){node.width=node.height=1}
  else{node.alt='';node.decoding='async'}
  function load(){
   if(item.example)item.prepare().then(()=>{if(node.isConnected)node.replaceWith(exampleProof(item))}).catch(api.warn)
   else api.preview(item).then(src=>{if(node.isConnected&&src)node.src=src}).catch(()=>{})
  }
  if(observer){previews.set(node,load);observer.observe(node)}
  else queueMicrotask(load)
  return node
 }
 function exampleProof(item){
  // One proof per print for this panel. Reuse across sorting and rapid tab changes.
  let art=proofs.get(item.id)
  if(!art){art=item.proof(540);proofs.set(item.id,art)}
  if(!art.isConnected)return art
  const copy=el('canvas')
  copy.width=art.width;copy.height=art.height;copy.getContext('2d').drawImage(art,0,0)
  return copy
 }
 const protectedItem=x=>x.id===api.bloomId||x.example||x.id===id||x.id===api.home
 const move=(items,on)=>{
  const ids=items.filter(x=>!protectedItem(x)).map(x=>x.id)
  if(!ids.length)return
  library.trash(ids,on);cards()
  hint.textContent=ids.length+(on?' moved to Trash. ':' restored. ')
  hint.append(button('Undo',()=>{library.trash(ids,!on);cards()}))
 }
 function selection(indices){
  if(wall.classList.contains('showHistory'))return
  batch=indices
  const selected=batch.map(i=>rows[i]).filter(Boolean)
  const picking=brush||!!selected.length||page===2
  paint.setAttribute('aria-pressed',String(picking));label(paint,'Select · Drag across projects to paint a selection')
  wall.classList.toggle('painting',picking)
  Array.from(wall.children).forEach((t,i)=>t.classList.toggle('picked28',indices.includes(i)))
  actions.hidden=!picking||!rows.length;actions.replaceChildren()
  if(actions.hidden)return
  actions.append(el('b','',batch.length+' Selected'),button('All',()=>selection(rows.map((_,i)=>i))),button('Clear',()=>{brush=false;selection([])}))
  if(!selected.length)return
  if(page===2){actions.append(button('Restore',()=>move(selected,false)));return}
  async function run(action,v){
   body.inert=true
   try{await api.batch(selected,action,v);if(action==='copy')switchPage(0,true);else{brush=false;cards()}}
   finally{body.inert=false}
  }
  actions.append(button('Duplicate',()=>run('copy')))
  const unlocked=selected.filter(x=>!x.template)
  if(!page){
   const pins=selected,pin=pins.some(x=>!x.pinned)
   if(pins.length)actions.append(button(pin?'Pin':'Unpin',()=>{for(const x of pins)if(!!x.pinned!==pin)library.pin(x.id);cards()}))
   if(unlocked.length){
    const on=unlocked.some(x=>!api.listed(x.id))
    actions.append(button(on?'Add to Records':'Remove from Records',()=>{for(const x of unlocked)api.include(x.id,on);cards();syncListing()}))
   }
  }
  if(unlocked.length===selected.length){
   const list=api.saved(),looks=menu('Apply Timeline',['Timeline…','Use Default',...list.map(t=>t.title)])
   looks.onchange=()=>{if(looks.selectedIndex)run('timeline',list[looks.selectedIndex-2]?.v).catch(api.warn)}
   actions.append(looks)
  }
  const count=selected.filter(x=>!protectedItem(x)).length
  if(count)actions.append(button('Trash '+count,()=>move(selected,true),null,'toTrash'))
 }
 area(wall,'.projectTile',()=>batch,selection,'.painting .openTile')
 wall.addEventListener('keydown',e=>{
  if(e.key==='Delete'&&batch.length&&page===0){e.stopPropagation();e.preventDefault();move(batch.map(i=>rows[i]),true)}
 })
 function cards(y=wall.classList.contains('showHistory')?views[page].y:wall.scrollTop){
  observer?.disconnect();previews.clear()
  history.setAttribute('aria-pressed','false');wall.className='projectWall';wall.replaceChildren();bar.hidden=false;resize()
  hint.textContent=page===2?'Restore a project with its media and versions.':page?'Editable examples · Duplicate to keep a separate copy.':message
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(page===i)))
  if(caption.firstChild!==tabs[0])caption.replaceChildren(...tabs)
  while(caption.children.length>3)caption.lastChild.remove()
  if(api.isEdition(id)&&page===1){
   caption.append(button('Save As Project',()=>ask('duplicate')),button('Restore Original',()=>{
    if(confirm('Restore this example and replace your edits?'))api.openEdition(id,true).catch(api.warn)
   }))
  }
  filter.disabled=page!==0;search.placeholder=page===1?'Find by name, style or technique':'Find a Project';paint.disabled=page===2
  const records=library.recent(page===2).filter(x=>!api.isEdition(x.id))
  // Only the factory ID belongs to Examples. User copies and templates
  // retain their original IDs and stay in Projects, even under the same name.
  const list=page===1?api.examples:page===2?records:records.filter(x=>x.id!==api.bloomId&&!api.bundledTests.includes(x.id))
  rows=list.filter(x=>[true,api.listed(x.id),x.pinned,x.hasLyrics,x.hasAudio===false][filter.selectedIndex]&&[x.name,x.by,x.artist,x.source,x.tags,x.method].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
  rows.sort((a,b)=>[()=>page===1?0:Number(!!b.pinned)-Number(!!a.pinned)||(b.at||0)-(a.at||0),()=>a.name.localeCompare(b.name),()=>(a.frames||960)-(b.frames||960),()=>String(a.artist||a.by||'').localeCompare(b.artist||b.by||'')][sort.selectedIndex]())

  for(const [index,item] of rows.entries()){
   const active=item.id===id,locked=item.template
   const tile=el('div','projectTile'+(active?' isCurrent':''))
   const btn=button('',()=>{if(brush||page===2||batch.length)return selection(batch.includes(index)?batch.filter(i=>i!==index):[...batch,index])
    return item.example?api.openEdition(item.id):api.open(item)},null,'openTile')
   btn.dataset.project=item.id
   const img=thumbnail(item)
   const meta=[item.by||item.artist,active?'Current':item.template?'Template':item.id===api.home?'Default':'',lengthOf(item.frames||960)].filter(Boolean)
   btn.append(img,el('b','',item.name),el('small','',meta.join(' · ')),el('small','listDetail',[item.at?time(item.at):'',item.hasAudio===false?'Awaiting Audio':'',item.hasLyrics||item.lines?.length?'Lyrics':'',!locked&&!item.example&&api.listed(item.id)?'In Records':''].filter(Boolean).join(' · ')))
   if(active)api.playbackBadge(btn.querySelector("b"))
   tile.append(btn)
   if(!page){
    if(!locked){
     const toggle=button('',()=>{api.include(item.id,!api.listed(item.id));syncListing()},'record','tileRecord')
     toggle.dataset.id=item.id;label(toggle,'Include in Records · '+item.name);tile.append(toggle)
    }else{const badge=el('span','tileLock');icon(badge,'protect');tile.append(badge)}
    {
     const pin=button('',()=>{const y=wall.scrollTop;library.pin(item.id);cards();wall.scrollTop=y},'pin','tilePin')
     pin.setAttribute('aria-pressed',String(!!item.pinned));label(pin,(item.pinned?'Unpin ':'Pin ')+item.name);tile.append(pin)
    }
    if(!protectedItem(item)){
     const remove=button('Trash',()=>move([item],true),null,'trash44');label(remove,'Move to Trash · '+item.name);tile.append(remove)
    }
   }
   wall.append(tile)
  }
  if(!rows.length)wall.append(el('p','hint',page===2?'Trash is empty.':'No matching projects.'))
  selection([]);syncListing();wall.scrollTop=y
 }
 async function toggleHistory(){
  if(history.getAttribute('aria-pressed')==='true'){cards();return}
  remember();observer?.disconnect();previews.clear();prompt.hidden=true;heading.hidden=false;history.setAttribute('aria-pressed','true');
  actions.hidden=bar.hidden=true;wall.className='projectWall showHistory';wall.replaceChildren();caption.replaceChildren(el('b','','Version History'),el('span','','Opens a new copy'));
  hint.textContent='Up to 12 versions per project, including the first. Save an .avs copy for storage outside this browser.';
  const token=++versionsRequest
  const versions=await library.versions.list(id);
  if(token!==versionsRequest||!wall.isConnected||!wall.classList.contains('showHistory'))return;
  for(const v of versions){
   const row=button('',()=>api.restore(v),'clock','revision');
   let state;try{state=JSON.parse(v.raw)}catch{continue}
   row.append(el('b','',v.reason),el('span','',state.cues.length+' looks · '+state.lines.length+' lines'),el('small','',time(v.at,true)));
   const back=el('i');icon(back,'duplicate');row.append(back);label(row,'Restore a copy · '+time(v.at,true));wall.append(row)
  }
  if(!wall.children.length)wall.append(el('p','hint','No versions yet.'))
 }
 let versionsRequest=0
 cards(views[page].y);
 if(initial==='saveAs')ask(initial);
 if(initial==='versions')toggleHistory().catch(api.warn)
}
