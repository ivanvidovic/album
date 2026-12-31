import {printInk} from './transfer.js'
import {paintTile} from './paint.js'
import {tearTile} from './tear.js'

// One short, bounded queue per approaching change. The main thread owns
// presentation, so a delayed message can never advance the song clock.
let batch
self.onmessage=({data})=>{
 if(data.jobs){batch=data;if(data.paper)batch.field.paper=data.paper;return}
 const {field,box,jobs,amount,form,span,kind}=batch,n=data.n,t=n/span
 const images=[]
 for(const job of jobs){
  const tile=job.tile,frame=tile.frame=new ImageData(tile.w,tile.h)
  tile.dest=new Uint32Array(frame.data.buffer)
  images.push([job.i,frame])
  if(field.tear)tearTile(field,box,job,t,amount,form)
  else if(field.edge)paintTile(field,kind,t,job,box)
 }
 if(field.wet)printInk(field,box,jobs,t,amount)
 self.postMessage({n,images},images.map(([,pic])=>pic.data.buffer))
}
