import {bakeField} from './transfer.js';

self.onmessage=({data:{key,kind,seed,jobs,box,fibers,angle,sy,amount}})=>{
 const map=bakeField(kind,seed,box,jobs,fibers,angle,sy,amount);
 const transfer=map.tear?[map.times.buffer,map.edges.buffer,map.texture.buffer]:map.layers?map.layers.flatMap(layer=>Object.values(layer).filter(ArrayBuffer.isView).map(v=>v.buffer)):map.wet?[map.wet.buffer,map.width.buffer,map.curve.buffer]:map.arrival?[map.arrival.buffer]:[map.buffer];
 if(map.stamp)transfer.push(map.stamp.ramp.buffer);
 if(map.edge)transfer.push(map.edge.buffer);
 if(map.lip)transfer.push(map.lip.buffer);
 self.postMessage({key,map},transfer)
};
