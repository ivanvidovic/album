// A project has one immutable audio source. Revisions keep the edit and
// references to the actual artwork/font Blobs so a replaced cover can return.
export const revisionLimit=12;
export function revise(prev,entry){
 const list=prev.slice();
 const last=list.at(-1);
 if(last&&last.raw===entry.raw){
  if(entry.reason==='Autosave')return list;
  list.pop()
 }else if(list.length>1&&last.reason==='Autosave'&&entry.reason==='Autosave'&&entry.at-(last.since??last.at)<30000){
  list.pop();entry={...entry,since:last.since??last.at}
 }
 list.push(entry);
 if(list.length>revisionLimit)list.splice(1,list.length-revisionLimit);
 return list
}
export function revisions(root,media,assets,fail){
 const queue=new Map();
 let timer,pending;
 async function fetchList(id){
  const items=await media.get(root+'versions:'+id);
  return Array.isArray(items)?items:[]
 }
 function append({id,entry}){
  const done=(queue.get(id)||Promise.resolve()).then(async()=>{
   const list=await fetchList(id);
   if(list.at(-1)?.raw===entry.raw&&entry.reason==='Autosave')return;
   const next=revise(list,entry);
   await media.put(root+'versions:'+id,next)
  }).catch(()=>fail(id));
  queue.set(id,done);done.then(()=>{if(queue.get(id)===done)queue.delete(id)});
  return done
 }
 function flush(){
  clearTimeout(timer);
  if(!pending)return;
  const p=pending;pending=null;return append(p)
 }
 function schedule(id,raw,first){
  if(pending?.id!==id)flush();
  clearTimeout(timer);
  pending={id,entry:{raw,at:Date.now(),reason:'Autosave',...assets()}};
  if(first)flush();else timer=setTimeout(flush,1600)
 }
 function checkpoint(id,raw,reason){
  if(pending?.id===id){clearTimeout(timer);pending=null}
  return append({id,entry:{raw,at:Date.now(),reason,...assets()}})
 }
 async function list(id){
  if(pending?.id===id)flush();
  await queue.get(id);return (await fetchList(id)).reverse()
 }
 return {list,schedule,checkpoint,flush}
}
