import {cloudSampler} from './sky.js'
let sample
self.onmessage=({data:{source,id,frame,buf,w,h,params}})=>{
 if(source){sample=cloudSampler(source);return}
 const image=buf?new ImageData(new Uint8ClampedArray(buf),w,h):new ImageData(w,h)
 sample(image.data,image,...params)
 self.postMessage({id,frame,image},[image.data.buffer])
}
