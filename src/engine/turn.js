import {stampFor} from './paint.js';

let session;
export function beginTurn(refresh){
 session={refresh,runs:new Map()}
}
export function finishTurn(){
 if(!session)return;
 for(const w of session.runs.values())w.worker?.terminate();
 session=null
}
// Only the active on-screen forward pass may ask for a background projection.
// Always coalesce to the newest requested angle instead of queueing every
// pointer event. Release, seeking, offline export and loop joins are exact.
export function projectTurn(owner,signature,angle,request,display){
 if(!session||typeof Worker==='undefined')return false;
 const current=session, runs=current.runs;
 let slot=runs.get(owner);
 try{
  if(!slot||slot.signature!==signature){
   slot?.worker?.terminate();
   const worker=new Worker(new URL('./turn-worker.js',import.meta.url),{type:'module'});
   slot={signature,worker,pending:angle,latest:angle};
   runs.set(owner,slot);
   const init=request();
   init.stamp=stampFor(init.kind,init.seed,init.box,init.sy,init.amount);
   worker.onerror=worker.onmessageerror=()=>{
    worker.terminate();slot.failed=true;
    if(current===session)current.refresh()
   };
   worker.onmessage=({data})=>{
    if(current!==session||runs.get(owner)!==slot)return;
    display(data.angle,data.map);
    current.refresh();slot.pending=null;
    if(slot.latest!==data.angle){
     slot.pending=slot.latest;worker.postMessage({angle:slot.latest})
    }
   };
   worker.postMessage({init,angle});
  }else if(slot.failed)return false;
  else{
   slot.latest=angle;
   if(slot.pending==null){slot.pending=angle;slot.worker.postMessage({angle})}
  }
  return true
 }catch{slot?.worker?.terminate();if(slot)slot.failed=true;return false}
}
