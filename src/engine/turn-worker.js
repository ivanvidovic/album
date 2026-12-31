import {adoptStamp} from './paint.js';
import {bakeField} from './transfer.js';

// One job per visible composition while the pointer is down. The paper
// and cutout alphas stay in this worker across all intermediate angles.
let setup;
self.onmessage=({data:{init,angle}})=>{
 if(init){setup=init;if(init.stamp)adoptStamp(init)}
 const {kind,seed,box,jobs,fibers,sy,amount}=setup;
 const map=bakeField(kind,seed,box,jobs,fibers,angle,sy,amount);
 adoptStamp(map);
 self.postMessage({map,angle},[map.arrival.buffer,map.edge.buffer])
}
