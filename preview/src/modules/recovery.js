// Retire only reserved factory keys. Stored takes, templates and independent copies keep their own IDs.
export const retiredFactory=id=>id==='demo'||id==='starter'
import {revisions} from './versions.js';
// Keep existing song records readable. A small synchronous journal covers
// immediate reloads. Large files and committed history live in IndexedDB.
const compact=stack=>{
 let size=0,result=[];
 for(let i=stack.length-1;i>=0&&result.length<20;i--){
  size+=stack[i].length;if(size>600000)break;
  result.unshift(stack[i])
 }
 return result
};
const valid=s=>s?.settings&&Array.isArray(s.lines)&&s.cues?.[0]?.frame===0;
export function recovery(root,media,issue,assets=()=>({}),journal=null){
 let last='',lastUI='',current=null,serial=0,pending,timer,broken=false;
 const key=(k,id)=>root+k+':'+id;
 const safe=(k,v)=>{
  try{(journal||localStorage).setItem(k,v);return true}catch{return false}
 };
 function read(k,fallback=null){
  try{return JSON.parse((journal||localStorage).getItem(k))??fallback}catch{return fallback}
 }
 function allRecent(){return read(root+'recent',[]).filter(r=>typeof r?.id==='string')}
 function recent(trash=false){return allRecent().filter(r=>!retiredFactory(r.id)&&!!r.trashed===trash)}
 function trash(ids,on){
  const list=allRecent()
  for(const item of list)if(ids.includes(item.id)&&item.id!==current)item.trashed=!!on
  if(!safe(root+'recent',JSON.stringify(list)))throw Error('Unable to update Trash. Check browser storage.')
 }
 async function writeProject(id,state){
  if(!valid(state)||id===current)throw Error('This project needs to be opened before it can be edited.')
  const raw=JSON.stringify(state),old=await recall(id)
  const undo=old.state?compact([...old.undo,JSON.stringify({state:old.state,selected:0,frame:0,cut:'cut'})]):[]
  const copy={raw,undo,redo:[],fallback:true}
  await media.put(key('recovery',id),copy)
  if(safe(key('song',id),raw))await media.put(key('recovery',id),{...copy,fallback:false})
 }
 function register(id,name,source,extra={}){
  const list=allRecent(),entry={...list.find(q=>q.id===id),id,name,source,at:Date.now(),...extra};
  if(!safe(root+'recent',JSON.stringify([entry,...list.filter(q=>q.id!==id)])))report('Project index full. Save an .avs copy.')
 }
 function note(id,name,source,extra={}){
  if(current===id)register(id,name,source,extra)
 }
 function pin(id){
  const list=allRecent(),entry=list.find(q=>q.id===id);
  if(!entry)return;
  entry.pinned=!entry.pinned;
  if(!safe(root+'recent',JSON.stringify(list)))report('Unable to save pin. Check browser storage.')
 }
 const versions=revisions(root,media,assets,id=>{if(id===current)report('Version history could not be saved. Save an .avs copy.')});
 function checkpoint(reason){
  if(current&&last)return versions.checkpoint(current,last,reason)
 }
 function badge(mode){
  const el=document.getElementById('collect');
  el.dataset.save=mode;
  const msg=({pending:'Saving…',saved:'Saved locally',warning:'Check storage'})[mode];
  for(const n of document.querySelectorAll('.saveState')){n.textContent=msg;n.dataset.save=mode}
  el.dataset.tip=({pending:'Saving changes',saved:'Saved locally',warning:'Check local storage'})[mode]+' · Save project copy'
 }
 function report(text){broken=true;badge('warning');issue(text)}
 async function flush(){
  clearTimeout(timer);
  const v=pending;pending=null;
  if(!v)return;
  const {id,data,token,local}=v;
  try{
   await media.put(key('recovery',id),data);
   if(serial===token&&!broken)badge('saved')
  }catch{
   if(current!==id||serial!==token)return;
   report(local?'Edits saved in this browser. The recovery copy is unavailable. Collect an .avs copy.':'Storage is full. Keep Studio open and collect an .avs copy now.')
  }
 }
 function store(id,state,undo,redo){
  if(current!==id)return;
  const raw=JSON.stringify(state);
  if(raw===last)return;
  const local=safe(key('song',id),raw);
  if(!local){
   // Keep the old record intact. Recall prefers the committed recovery
   // copy when writing the small synchronous journal failed.
   report('Browser storage is limited. Collect an .avs copy to keep these changes.')
  }
  versions.schedule(id,raw,!last);
  last=raw;
  const token=++serial;
  if(!broken)badge('pending');
  pending={id,local,token,data:{raw,undo:compact(undo),redo:compact(redo),fallback:!local}};
  clearTimeout(timer);timer=setTimeout(flush,220)
 }
 function workspace(id,setup){
  if(id!==current)return;
  const raw=JSON.stringify(setup);
  if(raw===lastUI)return;
  lastUI=raw;
  const written=safe(key('desk',id),raw);
  if(!written){
   media.put(key('desk',id),{setup,fallback:true}).catch(()=>{if(id===current)report('The layout could not be saved. Check browser storage.')})
  }
 }
 async function recall(id){
  const [copy,desk]=await Promise.all(['recovery','desk'].map(k=>media.get(key(k,id)).catch(()=>null)));
  let state=read(key('song',id));
  if(copy?.raw&&(copy.fallback||!valid(state)))try{state=JSON.parse(copy.raw)}catch{}
  if(desk?.fallback&&safe(key('desk',id),JSON.stringify(desk.setup)))media.put(key('desk',id),{setup:desk.setup}).catch(()=>{});
  let recovered=null;
  if(!valid(state)){
   const saved=await versions.list(id).catch(()=>[]);
   for(const item of saved)try{
    const s=JSON.parse(item.raw);
    if(valid(s)){state=s;recovered=item;break}
   }catch{}
  }
  const same=copy?.raw&&copy.raw===JSON.stringify(state);
  const layout=desk?.fallback?desk.setup:read(key('desk',id),desk?.setup);
  return {state:valid(state)?state:null,recovered,layout,undo:same?copy.undo||[]:[],redo:same?copy.redo||[]:[]}
 }
 function begin(id){
  flush();versions.flush();current=id;last='';lastUI='';broken=false;serial++;
 }
 return {trash,writeProject,store,workspace,flush,recall,recent,note,begin,report,pin,register,checkpoint,versions}
}
