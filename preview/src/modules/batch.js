import {Zip,ZipPassThrough} from '../../lib/zip.js';
import {renderFilm,download,bundle} from './export.js';
import {resolved,job,batchName} from './outputs.js';

async function readResult(result,visit,stop){
 const stream=result instanceof Blob?result.stream():await fetch(result).then(r=>{if(!r.ok)throw Error('Local video expired. Render it again.');return r.body});
 const reader=stream.getReader();
 let bytes=0;
 try{
  while(!stop()){
   const {value,done}=await reader.read();if(done)break;
   await visit(value);bytes+=value.length
  }
  if(stop())await reader.cancel();
  if(!bytes&&!stop())throw Error('The renderer produced an empty file.');
  return bytes
 }finally{reader.releaseLock()}
}
function archive(){
 const chunks=bundle();
 let size=0,done=false,error;
 const zip=new Zip((err,chunk,last)=>{
  if(err){error=err;return}
  size+=chunk.length;done=last;
  chunks.push(chunk)
 });
 return {
  async append(name,source,stop){
   const entry=new ZipPassThrough(name);zip.add(entry);
   await readResult(source,data=>{
    if(size+data.length>4290000000)throw Error('ZIP limit reached. Render to a folder or select fewer outputs.');
    entry.push(data);if(error)throw error
   },stop);
   if(stop())return;
   entry.push(new Uint8Array(),true);if(error)throw error
  },
  close(){
   zip.end();if(error||!done)throw error||Error('Could not close the archive.');
   return chunks.finish()
  },
  abort(){zip.terminate()}
 }
}
async function folderFile(folder,name){
 const base=name.replace(/\.[^.]+$/,''),end=name.slice(base.length);
 let label=name;
 for(let n=2;;n++){
  try{await folder.getFileHandle(label);label=base+'-'+n+end}
  catch(e){if(e.name==='NotFoundError')break;throw e}
 }
 return folder.getFileHandle(label,{create:true})
}
// No picker is invoked by the render path. A folder is an explicit
// alternative selected by the user while setting up a batch.
export async function renderSet({state,clock,scene,ids,title,local,engine,cpu,progress,stop,folder,delivered=()=>{}}){
 const tasks=ids.map(id=>job(state,id,clock.frames,title));
 const total=tasks.reduce((a,t)=>a+Math.round(t.count*t.fps/24),0);
 const zip=tasks.length>1&&!folder?archive():null;
 const name=zip?batchName(title,ids):tasks[0].name;
 let offset=0,writer,source,completed=false;
 try{
  for(const task of tasks){
   const {id,count,fps}=task;
   if(stop())return false;
   const dest=resolved(state,id,clock.frames);
   const size=Math.round(count*fps/24);
   const report=(i,phase,detail)=>progress(id,(offset+i)/total,phase,i,size,detail);
   report(0,'Preparing');
   const result=await renderFilm({...task,engine,cpu,local},dest,clock,scene,report,stop);
   if(stop())return false;
   if(!result||result.size===0)throw Error('No file returned by the encoder.');
   if(folder){
    report(size,'Saving');
    const file=await folderFile(folder,task.name);
    writer=await file.createWritable();
    const written=await readResult(result,data=>writer.write(data),stop);
    if(stop())return false;
    await writer.close();writer=null;
    if((await file.getFile()).size!==written)throw Error('Could not verify '+file.name);
    report(size,'Saved',file.name)
   }else if(zip){
    report(size,'Adding to ZIP');
    await zip.append(task.name,result,stop);
    if(stop())return false;
    report(size,'Packed')
   }else source=result;
   offset+=size
  }
  if(stop())return false;
  const last=tasks.at(-1),n=Math.round(last.count*last.fps/24);
  if(zip){
   progress(last.id,1,'Finishing ZIP',n,n);
   source=zip.close()
  }
  if(!folder){
   progress(last.id,1,'Requesting download',n,n);
   delivered({source,name});
   download(source,name)
  }
  completed=true;return true
 }finally{
  if(!completed){await writer?.abort().catch(()=>{});zip?.abort()}
 }
}
