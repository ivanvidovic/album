import {bindContextRange} from './context-range.js'
import {initialCrop,loadPhoto,photoURL,prepareFills} from '../modules/fills.js'
export function fillEditor(root,catalog,api){
 const add=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 const summary=add(root,'summary','Mountain Fills'),grid=add(root,'div'),dials=add(root,'div')
 const buttons=[],sliders=[],pair=add(root,'div'),saved=add(root,'div')
 let key='',owner,stamp,serial=0
 function action(parent,text,fn){
  const b=add(parent,'button',text);b.type='button';b.onclick=()=>Promise.resolve().then(fn).catch(api.warn);return b
 }
 function commit(fills){
  api.before();owner.settings.fills=fills;api.commit();refresh(key)
 }
 function change(cfg){
  const next={...owner.settings.fills};if(cfg)next[key]=cfg;else delete next[key]
  commit(next)
 }
 async function pick(photo){
  const current=++serial
  await loadPhoto(photo.id)
  if(current===serial&&owner===api.state()&&root.open&&root.getClientRects().length)change({...initialCrop,id:photo.id,hash:photo.sha256})
 }
 for(const p of catalog){
  const b=action(grid,'',()=>pick(p));buttons.push(b)
  const img=add(b,'img');img.alt=p.original;img.loading='lazy';img.src=photoURL(p.id)
  b.setAttribute('aria-label',p.original)
 }
 for(const [id,name,min,max,unit] of [['scale','Scale',100,500,'%'],['x','Horizontal',-100,100,'%'],['y','Vertical',-100,100,'%'],['angle','Rotation',-180,180,'°']]){
  const label=add(dials,'label',name),read=add(label,'output'),d=add(label,'input')
  Object.assign(d,{type:'range',min,max});d.setAttribute('aria-label','Fill '+name)
  bindContextRange(d,id==='scale'?100:0,unit)
  const show=()=>{read.value=d.value+unit;d.style.setProperty('--fill',100*(d.value-min)/(max-min)+'%')}
  let dragging=false
  d.oninput=()=>{
   if(!dragging)api.before()
   dragging=true
   const s=owner.settings
   s.fills={...s.fills,[key]:{...s.fills[key],[id]:Number(d.value)}}
   show();api.live()
  }
  d.onchange=()=>{dragging=false;api.commit()}
  sliders.push(c=>{d.value=c[id];show()})
 }
 action(pair,'Shuffle',()=>{
  const choices=catalog.filter(p=>p.id!==owner.settings.fills?.[key]?.id)
  return pick(choices[Math.floor(Math.random()*choices.length)])
 })
 const reset=action(pair,'Reset Crop',()=>change({...owner.settings.fills[key],...initialCrop}))
 const clear=action(pair,'Original',()=>change(null))
 const store=action(saved,'Save Set',()=>{
  const list=owner.fillSets||[],name=prompt('Mountain fill set name','Set '+(list.length+1))?.trim()
  if(!name||owner!==api.state())return
  api.before();owner.fillSets=[...list,{name:name.slice(0,48),fills:structuredClone(owner.settings.fills||{})}]
  api.commit();refresh(key)
 })
 const sets=add(saved,'select');sets.setAttribute('aria-label','Recall Fill Set')
 sets.onchange=async()=>{
  if(sets.value==='')return
  const next=owner.fillSets[Number(sets.value)]?.fills,current=++serial
  sets.value=''
  if(next)try{await prepareFills(next);if(current===serial&&owner===api.state())commit(structuredClone(next))}catch(e){api.warn(e)}
 }
 function refresh(id){
  const state=api.state(),c=state.settings.fills?.[id]
  const version=[id,JSON.stringify(c),state.fillSets?.length].join('/')
  if(owner===state&&stamp===version)return
  if(key!==id||owner!==state)serial++
  key=id;stamp=version;owner=state
  summary.textContent=c?'Mountain Fills · '+String(c.id+1).padStart(2,'0'):'Mountain Fills'
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(c?.id===i)))
  dials.hidden=!c;reset.hidden=!c;clear.disabled=!c;store.disabled=!Object.keys(state.settings.fills||{}).length
  if(c)sliders.forEach(fn=>fn(c))
  sets.hidden=!state.fillSets?.length;sets.replaceChildren(new Option('Recall Set',''))
  state.fillSets?.forEach((set,i)=>sets.add(new Option(set.name,i)))
 }
 root.ontoggle=api.resize
 return refresh
}
