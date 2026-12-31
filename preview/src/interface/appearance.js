import {configureButton} from './configurable.js'
import {albumLook, proofReady, matchesInk, natural,init,look,weaves,catalog,picks,mainFish,swatch,normalize,places,palette,polar} from './threads.js'
const make=(p,t,c='',text='')=>{const e=document.createElement(t);e.className=c;e.textContent=text;p.append(e);return e}
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(!!on))
const stamp=v=>[v.p,v.w,v.method,v.finish,v.custom].join('/')
const same=(a,b)=>stamp(a)===stamp(b)
const name=v=>(v.p===6?'Album Artwork':catalog[v.p].name)+' · '+(v.w===36?'Skin':weaves[v.w])
const dark=()=>Number(document.documentElement.dataset.theme==='dark')
const finishes=[['Glaze','Glaze','Deepens color and highlights'],['Overprint','Overprint','Adds saturated overlapping ink'],['Etch','Etch','Sharpens contrast and softens color'],['Classic','Classic','Uses the original palette']]
const quiet=[['Trace',8,'Retains fine color at the edges'],['Tonal',2,'Mutes the current palette'],['Accent',5,'Emphasizes one accent color'],['Dither',7,'Interleaves played and muted colors'],['Carbon',9,'Reduces color to near grayscale']]
const icons={
 colors:'<circle cx="12" cy="8" r="5.5"/><circle cx="8" cy="15" r="5.5"/><circle cx="16" cy="15" r="5.5"/>',
 weave:'M3 6h18M3 12h6m5 0h7M3 18h18M6 3v6m0 6v6M12 3v18M18 3v6m0 6v6',
 saved:'M5 3h14v18l-7-4-7 4Z',
 suggest:'M3 18 14 7l3 3L6 21zM11 10l3 3M6 3v6M3 6h6m10-4v4m-2-2h4m-2 10v6m-3-3h6',
 plain:'M2 10v4m4-7v10m4-14v18m4-14v10m4-8v6m4-4v2',
 finish:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 unplayed:'M3 7v10m4-14v18m4-19v20m4-13v6m4-7v1m0 6v1m3-5v2',
 albums:'<circle cx="10" cy="13" r="8"/><circle cx="10" cy="13" r="2"/><path d="M11 2a10 10 0 0 1 11 10"/>',
 gallery:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 close:'M5 5l14 14M5 19 19 5',record:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
 star:'M12 2l3 6.5 7 1-5.1 5 1.2 7L12 18l-6.1 3.5 1.2-7-5.1-5 7-1Z'
}
function button(parent,title,click,key,active){
 const b=make(parent,'button');b.type='button';b.onclick=click
 b.setAttribute('aria-label',title);b.dataset.tip=title
 if(active!=null)pressed(b,active)
 if(key){
  const path=icons[key]
  b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">'+(path[0]==='<'?path:'<path d="'+path+'"/>')+'</svg>'
 }
 return b
}
function position(panel,anchor){
 const b=anchor.getBoundingClientRect(),outer=anchor.ownerDocument.defaultView.frameElement?.getBoundingClientRect()
 const w=innerWidth,h=innerHeight
 const x=Math.min(w-8,Math.max(Math.min(w-16,676)+8,b.right+(outer?.left||0)+22))
 const y=Math.min(h-8,Math.max(Math.min(h-8,192),b.top+(outer?.top||0)-8))
 panel.style.right=(w-x)+'px';panel.style.bottom=(h-y)+'px'
 if(panel.classList.contains('quick48'))return
 const width=panel.clientWidth-30,cap=y-9,gap=width>550?7:6
 let columns=width<=425?6:width<=550?8:11
 const height=()=>101+Math.ceil(66/columns)*((width-(columns-1)*gap)/1.68+gap*columns)/columns
 while(height()>cap&&(width-columns*gap)/(columns+1)>36)columns++
 panel.style.setProperty('--columns',columns)
 panel.style.height=Math.min(Math.ceil(height()),cap)+'px'
}
export function appearance(api){
 const list=k=>[].concat(api.read('timeline.'+k,[])||[]).filter(x=>x?.v).map(({title,v})=>({title:String(title),v:normalize(v)}))
 const favorites=list('favorites'),saved=list('saved'),recent=list('recent')
 const put=(k,v)=>api.write('timeline.'+k,v)
 let all=api.read('timeline.all',false),shared=normalize(api.read('timeline.shared',null))
 let key,prior,local,anchor,app,temp,pending,hover,leave,frame,detach,session=0,page='Colors'
 const cache=new Map(),scroll={},triggers=new Set()
 function sync(){
  const id=api.id(),source=api.state()?.timelineAppearance
  if(key!==id||prior!==source||!local){
   if(key!==id){session++;key=id;cache.clear();if(app)close()}
   prior=source;local=normalize(prior)
  }
  const v=all?shared:local
  for(const b of triggers){
   if(!b.isConnected||!b.ownerDocument.defaultView){triggers.delete(b);continue}
   if(b.ariaPressed!==String(v.styled)){
    pressed(b,v.styled);b.title=v.styled?'Switch to Standard · W':'Enable Timeline Theme · W'
    b.setAttribute('aria-label',b.title)
   }
  }
  return temp||v
 }
 function invalidate(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;api.changed()})
 }
 function close(){
  clearTimeout(hover);clearTimeout(leave)
  if(!app)return
  detach?.();detach=null;app.remove();app=null;anchor?.setAttribute('aria-expanded','false')
  anchor=null;pending=temp=null;invalidate()
 }
 function recall(){
  const v=normalize(api.read('timeline.last.'+(all?'*':key),null))
  return v.styled?v:albumLook()
 }
 function save(v,history=true){
  pending=temp=null
  const current=sync(),item=normalize(v)
  if(item.styled||current.styled)put('last.'+(all?'*':key),item.styled?item:current)
  if(history&&item.styled){
   const i=recent.findIndex(x=>same(x.v,item))
   if(i>=0)recent.splice(i,1)
   recent.unshift({title:name(item),v:item});recent.splice(14);put('recent',recent)
  }
  if(all){
   if(current.styled!==item.styled)api.tide()
   shared=item;put('shared',item)
  }else api.apply(item)
  sync();invalidate()
 }
 function toggle(){
  close();const v=sync()
  save(v.styled?init:recall(),false)
 }
 function fade(){
  clearTimeout(leave);leave=setTimeout(()=>{if(app?.classList.contains('quick48')&&!app.matches(':hover,:focus-within'))close()},310)
 }
 function bind(b){
  triggers.add(b)
  configureButton(b,{toggle,open,hint:'Timeline Appearance'})
  b.setAttribute('aria-description','Toggle the timeline with W. Open the gallery with G, right-click or hold.')
  b.addEventListener('pointerenter',e=>{
   clearTimeout(hover);clearTimeout(leave)
   if(e.pointerType==='mouse'&&!e.buttons&&!app)hover=setTimeout(()=>{if(b.isConnected&&b.matches(':hover')&&!app)open(b,true)},235)
  })
  b.addEventListener('pointerdown',()=>clearTimeout(hover))
  b.addEventListener('pointerleave',()=>{clearTimeout(hover);fade()})
  sync()
 }
 function gallery(b){if(app&&!app.classList.contains('quick48'))close();else open(b)}
 document.addEventListener('keydown',e=>{
  if(!app)return
  if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();anchor.focus({preventScroll:true});close()}
  else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&['g','w'].includes(e.key.toLowerCase())){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)e.key.toLowerCase()==='g'?gallery(anchor):toggle()
  }
 },true)
 function paint(c,v){
  const code=[stamp(v),dark(),v.contrast,v.scale,v.vivid,v.density,v.spots,v.i].join(':')
  const g=c.getContext('2d')
  if(cache.has(code)){g.drawImage(cache.get(code),0,0);return}
  const tile=document.createElement('canvas');tile.width=200;tile.height=120
  const ctx=tile.getContext('2d')
  swatch({ctx,preview:true,w:195,h:117,width:200,height:120},v,dark())
  g.drawImage(tile,0,0)
  if(natural(v)&&!ctx.getImageData(30,30,1,1).data[3])return
  if(cache.size>=200)cache.delete(cache.keys().next().value)
  cache.set(code,tile)
 }
 window.addEventListener('pigmentsready',({detail})=>{
  if(detail.thumb!=null){
   for(const c of app?.querySelectorAll('canvas')||[])if(c.look?.p===detail.thumb)paint(c,c.look)
  }else if(pending&&matchesInk(pending,dark(),detail)){
   temp=pending;pending=null;invalidate()
  }else if(matchesInk(sync(),dark(),detail))invalidate()
 })
 function open(b,quick=false){
  close();sync();anchor=b;b.setAttribute('aria-expanded','true')
  const root=app=make(document.body,'section','pick83'+(quick?' quick48':''))
  root.id='appearance44';root.setAttribute('role','dialog');root.setAttribute('aria-label','Timeline Appearance')
  let spotlight=null,remembered=api.read('timeline.weave.'+(all?'*':key),null),trayTimer,paintFrame,hoverLabel,grid
  const adjust=()=>position(root,b)
  const outside=e=>{
   if(root.contains(e.target)||b.contains(e.target)||(!quick&&e.target.closest?.('footer,#disc,#jacket')))return
   close()
  }
  const docs=[document,b.ownerDocument]
  for(const d of docs)d.addEventListener('pointerdown',outside,true)
  window.addEventListener('resize',adjust)
  const ro=new ResizeObserver(adjust);ro.observe(b)
  detach=()=>{
   cancelAnimationFrame(paintFrame);clearTimeout(trayTimer);ro.disconnect()
   for(const d of docs)d.removeEventListener('pointerdown',outside,true)
   window.removeEventListener('resize',adjust)
  }
  root.onpointerenter=()=>clearTimeout(leave)
  root.onpointerleave=()=>{peek(null);if(quick)fade()}
  function peek(v,label=''){
   pending=null
   if(hoverLabel)hoverLabel.textContent=label
   if(v&&!proofReady(v,dark())){pending=v;return}
   if(v===temp)return
   temp=v;invalidate()
  }
  function preview(el,v,label=''){
   // The entire swatch field owns the preview, including the gutters.
   // Leave the last tile active until the pointer finds another or exits.
   el.onpointerenter=el.onpointermove=e=>{
    if(e.pointerType==='mouse'&&!e.buttons&&(pending||temp)!==v)peek(v,label)
   }
   el.onfocus=()=>{if(el.matches(':focus-visible'))peek(v,label)}
   el.onblur=()=>{if((pending||temp)===v&&!el.parentElement?.matches(':hover'))peek(null)}
  }
  function storeWeave(w){remembered=w;put('weave.'+(all?'*':key),w)}
  function commit(v){
   if(grid&&!quick)scroll[page]=grid.scrollTop
   save(v)
   if(quick)close();else draw()
  }
  function draw(){
   if(temp||pending)peek(null)
   clearTimeout(trayTimer);cancelAnimationFrame(paintFrame)
   const old=root.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')?document.activeElement.ariaLabel:null
   root.replaceChildren()
   const on=sync(),value=on.styled?on:recall(),jobs=[]
   const variant=(p,w)=>normalize({...value,p,styled:true,w:w??(p===6?0:catalog[p].w)})
   // Thumbnails identify the species. The audition and click apply the
   // deliberately chosen weave; absent a choice a fish opens as Skin.
   const fish=p=>catalog[p].fish!=null
   const choose=p=>variant(p,fish(p)?remembered??36:remembered===36?null:remembered)
   const specimen=v=>fish(v.p)?variant(v.p,36):v
   function image(parent,v,now=false){
    const c=make(parent,'canvas');c.width=200;c.height=120;c.look=v
    if(now||quick)paint(c,v);else jobs.push(c)
   }
   function tile(v,label,group,proof=v){
    const el=button(grid,label,()=>{spotlight=null;if(page==='Weaves'&&!quick||page==='Favorites'&&!quick)storeWeave(v.w);commit(v)},null,on.styled&&same(v,on))
    el.className='sample83';if(group)el.dataset.group=group
    if(group&&spotlight&&spotlight!==group)el.classList.add('outsideCollection')
    image(el,proof);preview(el,v,label)
    return el
   }
   if(quick){
    grid=make(root,'div','quickRow');grid.onpointerleave=()=>peek(null)
    const used=new Set()
    const show=(arr,label)=>{
     const v=arr.find(x=>!used.has(x.p+'/'+x.w))
     if(!v)return
     used.add(v.p+'/'+v.w)
     return tile(v,label+' · '+name(v))
    }
    const pool=[variant(7),variant(mainFish[0],36),variant(mainFish[2]),variant(19),variant(11),variant(14),variant(9)]
    show([variant(6,value.w===36?0:value.w)],'Album Artwork').classList.add('art83')
    for(let i=0;i<2;i++)show([...recent.map(x=>x.v),...pool],'Recent '+(i+1))
    show([...favorites.map(x=>x.v),...pool],favorites.length?'Favorite':'Featured')
    const hue=p=>polar(palette(variant(p),dark())[24][1])[2],target=hue(6)
    const related=catalog.flatMap((c,p)=>p>6&&c.group!=='Custom'?[{p,d:1-Math.cos((hue(p)-target)*Math.PI/180)}]:[]).sort((a,b)=>a.d-b.d)
    show(related.map(x=>variant(x.p)),'Suggested')
    const n=related.length,d=related.map((_,i)=>variant(related[(i+session*13+recent.length)%n].p,(session*5+3*i+1)%34))
    show([...d.filter(v=>!recent.some(q=>q.v.p===v.p)),...d],'Discover')
    button(grid,'Open Gallery',()=>open(b),'gallery').onpointerenter=()=>peek(null)
    adjust();return
   }
   const top=make(root,'div','heading83')
   if(on.styled)image(top,value,true);else make(top,'span','plain83')
   make(top,'b','',on.styled?name(on):'Standard')
   hoverLabel=make(top,'small')
   button(top,'Close',()=>{close();b.focus({preventScroll:true})},'close')
   const rail=make(root,'div','tools83')
   grid=make(root,'div','samples83');grid.onpointerleave=()=>peek(null)
   const tray=make(root,'div','tray83');tray.hidden=true
   function hide(){clearTimeout(trayTimer);tray.hidden=true}
   function group(title){
    const g=make(rail,'div');g.setAttribute('aria-label',title);g.setAttribute('role','group');return g
   }
   const nav=group('Browse')
   const change=p=>{scroll[page]=grid.scrollTop;page=p;draw()}
   for(const [p,k] of [['Colors','colors'],['Weaves','weave'],['Favorites','saved'],['Collections','gallery']])
    button(nav,p,()=>change(p),k,page===p)
   const act=group('Actions')
   button(act,'Suggest Weave',()=>{
    const p=value.p,base=variant(p).w
    const set=[...new Set([base,...(catalog[p].fish!=null?[23,24,28,27,31,36]:base===34?[5,6,34,35,19]:[0,1,9,13,15,17,20,30].filter((_,i)=>(i+p)%3!==0))])]
    const w=set[(set.indexOf(value.w)+1)%set.length];storeWeave(w);commit(variant(p,w))
   },'suggest')
   const fi=favorites.findIndex(v=>same(v.v,value))
   button(act,fi<0?'Save Favorite':'Remove Favorite',()=>{
    if(fi<0)favorites.unshift({title:name(value),v:value});else favorites.splice(fi,1)
    put('favorites',favorites);scroll[page]=grid.scrollTop;draw()
   },'star',fi>=0)
   const treatment=group('Timeline')
   button(treatment,on.styled?'Standard':'Restore Theme',()=>{save(on.styled?init:value,false);draw()},'plain',!on.styled)
   const later=()=>{clearTimeout(trayTimer);trayTimer=setTimeout(hide,250)}
   for(const [kind,prop,items] of [['Finish','finish',finishes],['Unplayed','method',quiet]]){
    function show(){
     clearTimeout(trayTimer)
     if(!tray.hidden&&tray.dataset.kind===kind)return
     tray.dataset.kind=kind;tray.replaceChildren();tray.hidden=false
     for(const [title,id,hint] of items){
      const v={...value,[prop]:id}
      const t=button(tray,title,()=>commit(v),null,value[prop]===id);t.textContent=title
      t.dataset.tip=title+' · '+hint;preview(t,v,hint)
     }
    }
    const tool=button(treatment,kind+' · '+items.find(a=>a[1]===value[prop])?.[0],show,prop==='method'?'unplayed':'finish')
    tool.onpointerenter=e=>{if(e.pointerType==='mouse')show()};tool.onpointerleave=later
   }
   tray.onpointerenter=()=>clearTimeout(trayTimer);tray.onpointerleave=()=>{peek(null);later()}
   const scope=group('Use For')
   for(const [a,title,k] of [[false,'This Album','record'],[true,'All Albums','albums']])
    button(scope,title,()=>{
     if(all===a)return
     if(a&&!api.read('timeline.shared',null)){shared=on;put('shared',shared);put('last.*',value);put('weave.*',remembered)}
     if((a?shared:local).styled!==on.styled)api.tide()
     all=a;put('all',a);remembered=api.read('timeline.weave.'+(a?'*':key),null);draw();invalidate()
    },k,all===a)
   const groups=new Map([['Artwork & Pairings',[{title:'Album Artwork',v:choose(6)},...picks.filter((x,i)=>i&&x.p!=null&&catalog[x.p].fish==null&&x.title!=='High Desert').map(x=>({title:x.title,v:variant(x.p,x.w)}))]]])
   for(const group of [...places,'Salmonids','Neutrals'])groups.set(group,catalog.flatMap((c,p)=>c.group===group?[{title:c.name,v:choose(p)}]:[]))
   if(page==='Colors')for(const [group,items] of groups)for(const i of items){
    const el=tile(i.v,i.title,group,specimen(i.v))
    if(fish(i.v.p)){
     pressed(el,on.styled&&on.p===i.v.p)
     el.dataset.tip=name(i.v)
    }
   }
   if(page==='Weaves'){
    if(fish(value.p)){
     const el=tile(variant(value.p,36),'Original Skin')
     el.classList.add('art83')
     el.dataset.tip='Original Skin · Use the photographic pattern without a weave'
    }
    weaves.forEach((w,i)=>{if(i!==36)tile(variant(value.p,i),w)})
   }
   if(page==='Favorites'){
    for(const item of favorites.concat(saved))tile(item.v,item.title)
    if(!grid.childElementCount)make(grid,'small','','Use the star to save the current look.')
   }
   if(page==='Collections'){
    grid.classList.add('collection83')
    for(const [title,items] of groups){
     const el=button(grid,title,()=>{
      spotlight=title;change('Colors')
      const targets=[...grid.children].filter(x=>x.dataset.group===title)
      if(targets.length)grid.scrollTop+=targets[0].getBoundingClientRect().top-grid.getBoundingClientRect().top-4
     })
     for(const i of items.slice(0,4))image(el,specimen(i.v))
     el.onpointerenter=()=>hoverLabel.textContent=title;el.onpointerleave=()=>hoverLabel.textContent=''
    }
   }
   const hits=[...grid.querySelectorAll('[aria-pressed=true]')]
   hits.slice(0,-1).forEach(x=>pressed(x,false))
   adjust();grid.scrollTop=scroll[page]||0
   if(old)Array.from(root.querySelectorAll('button')).find(el=>el.ariaLabel===old)?.focus({preventScroll:true})
   const bounds=grid.getBoundingClientRect()
   for(const c of jobs){const r=c.getBoundingClientRect();c.priority=r.bottom>=bounds.top&&r.top<=bounds.bottom?0:1}
   jobs.sort((a,b)=>a.priority-b.priority)
   function flush(){
    const until=performance.now()+5
    do{const c=jobs.shift();if(c)paint(c,c.look)}while(jobs.length&&performance.now()<until)
    if(jobs.length)paintFrame=requestAnimationFrame(flush)
   }
   flush()
  }
  root.redraw=()=>{cache.clear();draw()}
  draw()
 }
 return {sync,bind,gallery,close,refresh(){cache.clear();app?.redraw()},applyPattern:v=>api.apply(v,normalize(v)),saved:()=>[...favorites,...saved]}
}
