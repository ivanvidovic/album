import {faces,ensureFace,libraryInfo,axesAt,font,patterned,lowdragIndex} from '../../assets/fonts/library.js'
const $=id=>document.getElementById(id)
const star='<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="m12 2 3.1 6.55 7.1.99-5.14 5 1.25 7.08L12 18.25l-6.31 3.37 1.25-7.08-5.14-5 7.1-.99Z"/></svg>'
const el=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}
export function typeBrowser({get,pick,hover,store,read}){
 const list=$('faces'),query=$('fontQuery'),menu=$('fontMenu'),fav=$('fontStars')
 const rows=[],seen=new Set(),favorites=new Set(read('stars4826',[...libraryInfo.values()].filter(a=>a.star||a.confirmed||a.index===lowdragIndex).map(a=>a.name)))
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting){seen.add(target);prepare(target)}
   else seen.delete(target)
  }
 },{root:list,rootMargin:'80px 0px'})
 let justStars=false,serial=0,hot=-1
 const selected=()=>get()?.s?.face
 const press=(b,v)=>b.setAttribute('aria-pressed',String(v))
 const categories=new Set(),genres=new Set()
 for(const a of libraryInfo.values()){categories.add(a.category);for(const g of a.genres)genres.add(g)}
 for(const [label,items] of [['Selection',['Confirmed','Starred alternate','Variable','Static','Imported']],['Style',categories],['Genre',genres]]){
  const group=el('optgroup','');group.label=label
  for(const t of items)group.append(new Option(t,t))
  menu.append(group)
 }
 function draw(row){
  const data=get()
  if(!data?.s||!row.loaded||!row.canvas.clientWidth)return
  const {s,value}=data,{canvas:c,i,meta}=row
  const [family,weight,ratio]=font(s,i,value),w=c.clientWidth,h=c.clientHeight
  const str=meta?.symbols||patterned(value,s.pattern??1).normalize('NFC')
  const ink=getComputedStyle(c).color
  const key=[w,h,str,family,weight,ink].join('|')
  if(row.key===key)return
  row.key=key
  c.width=w*2;c.height=h*2
  const g=c.getContext('2d');g.font=weight+' 48px "'+family+'",serif'
  const base=h*.69
  let text=str,m=g.measureText(text)
  if(m.width*ratio>w*3.6){
   const words=str.split(/\s+/)
   while(words.length>1&&m.width*ratio>w*3.6){words.pop();text=words.join(' ');m=g.measureText(text)}
  }
  const L=m.actualBoundingBoxLeft||0,R=m.actualBoundingBoxRight||m.width
  const scale=Math.min(.42,(w-7)/Math.max(1,(L+R)*ratio),(base-3)/Math.max(1,m.actualBoundingBoxAscent),(h-base-3)/Math.max(1,m.actualBoundingBoxDescent))
  g.scale(2,2);g.translate(3+L*scale*ratio,base);g.scale(scale*ratio,scale)
  g.fillStyle=ink;g.fillText(text,0,0)
 }
 async function prepare(row){
  if(!row.loaded){
   if(row.pending)return
   row.pending=true
   try{await ensureFace(row.i);row.loaded=true;row.button.disabled=false}
   catch{row.button.disabled=true;row.canvas.hidden=true;row.message.hidden=false;return}
   finally{row.pending=false}
   row.message.hidden=true;row.canvas.hidden=false
  }
  if(seen.has(row))draw(row)
 }
 function refresh(){for(const row of seen)draw(row)}
 function clearHover(){if(hot>=0){hot=-1;hover(null)}}
 function filter(reset=true){
  clearHover()
  const tokens=query.value.toLowerCase().trim().split(/\s+/)
  let count=0
  for(const row of rows){
   const starOn=favorites.has(row.familyName)
   press(row.star,starOn)
   row.hidden=justStars&&!starOn||!!menu.value&&!row.tags.includes(menu.value)||!tokens.every(t=>row.match.includes(t))
   if(!row.hidden)count++
  }
  $('fontEmpty').hidden=!!count
  if(reset)list.scrollTop=0
  press(fav,justStars)
 }
 function build(){
  observer.disconnect();seen.clear();rows.length=0;list.replaceChildren();serial++
  faces.forEach((f,i)=>{
   const meta=libraryInfo.get(i)
   if(!meta&&i!==17&&i!==selected())return
   const title=f[1],row=el('div','typeRow'),button=el('button','typeSample'),canvas=el('canvas',''),starButton=el('button','faceStar'),message=el('span','','Unavailable')
   message.hidden=true;canvas.setAttribute('aria-hidden','true')
   button.dataset.face=i;button.setAttribute('aria-label',title)
   button.append(canvas,message,el('small','',title))
   starButton.innerHTML=star;starButton.setAttribute('aria-label','Favorite '+title)
   const tags=[meta?.category||(i===17?"Imported":"Legacy"),meta?.role||f[2],...(meta?.genres||[]),f[6]?.length?'Variable':'Static',meta?.confirmed?'Confirmed':meta?.star?'Starred alternate':'',...(f[6]||[]).map(x=>x[1])]
   Object.assign(row,{button,star:starButton,i,familyName:title,canvas,message,meta,tags,match:[title,...tags].join(' ').toLowerCase()})
   row.append(button,starButton);rows.push(row)
   starButton.onclick=()=>{if(favorites.has(title))favorites.delete(title);else favorites.add(title);store('stars4826',[...favorites]);filter(false)}
   button.onclick=async()=>{
    const turn=++serial
    try{await ensureFace(i)}catch{return prepare(row)}
    if(turn!==serial||!row.isConnected)return
    clearHover();pick(i)
   }
   button.onpointerenter=async e=>{
    if(e.pointerType!=='mouse')return
    hot=i
    try{await ensureFace(i);if(hot===i&&row.isConnected)hover(i)}catch{}
   }
   button.onpointerleave=clearHover
   press(button,i===selected())
  })
  rows.sort((a,b)=>a.familyName.localeCompare(b.familyName,'en',{numeric:true,sensitivity:'base'}))
  for(const row of rows){list.append(row);observer.observe(row)}
  list.append(el('p','fontEmpty','No matching fonts.'));list.lastChild.id='fontEmpty'
  filter(false)
 }
 list.onkeydown=e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const visible=rows.filter(row=>!row.hidden&&!row.button.disabled)
  const row=visible[visible.indexOf(e.target.closest('.typeRow'))+(e.key==='ArrowUp'?-1:1)]
  if(!row)return
  row.button.focus({preventScroll:true});row.button.click();row.button.scrollIntoView({block:'nearest'})
 }
 query.oninput=menu.onchange=()=>filter()
 query.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();query.value='';filter()}}
 fav.innerHTML=star;fav.onclick=()=>{justStars=!justStars;filter()}
 new ResizeObserver(refresh).observe(list)
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
 return {build,refresh}
}
