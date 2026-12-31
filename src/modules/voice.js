// The worker is local, single threaded and disposable. Retain the resampled
// sound and model across the two passes, then release both on completion.
import {pipeline,env,Tensor} from '../../lib/transformers.min.js';
import {prepareGuide,forceSheet} from './alignment.js';
env.allowRemoteModels=false;
env.allowLocalModels=true;
env.useBrowserCache=false;
env.localModelPath=new URL('../../models/',import.meta.url).href;
env.backends.onnx.wasm.wasmPaths=new URL('../../lib/',import.meta.url).href;
env.backends.onnx.wasm.numThreads=1;
env.backends.onnx.logLevel='error';
let decoder,pcm;
const tick=(phase,done,total)=>postMessage({phase,done,total});
async function transcribe(){
 const words=[],n=pcm.length,span=24*16000,over=3*16000;
 tick('vocals',0,n);
 for(let i=0;i<n;i+=span){
  const start=Math.max(0,i-over),end=Math.min(n,i+span+over),limit=i+span;
  const out=await decoder(pcm.subarray(start,end),{return_timestamps:'word',chunk_length_s:30,stride_length_s:4,do_sample:false,num_beams:1});
  for(const q of out.chunks||[]){
   const t=q.text.trim(),x=start/16000+(q.timestamp[0]||0),y=Math.min(n/16000,start/16000+(q.timestamp[1]??(end-start)/16000));
   if(!t||y<=x||(x+y)*8000<i||(x+y)*8000>=limit||/^[(\[].*(music|instrumental|silence|applause)/i.test(t))continue;
   const items=t.split(/\s+/),len=items.length;
   for(let j=0;j<len;j++)words.push({w:items[j],s:x+(y-x)*j/len,e:x+(y-x)*(j+1)/len,break:len>1&&j===len-1,span:len});
  }
  tick('vocals',Math.min(n,limit),n)
 }
 postMessage({words})
}
self.onmessage=async({data})=>{
 try{
  if(data.pcm)pcm=data.pcm;
  if(!decoder){
   tick('model',0,1);
   decoder=await pipeline('automatic-speech-recognition','whisper',{quantized:true})
  }
  if(data.sheet){
   tick('align',0,1);
   const guide=prepareGuide(data.sheet,data.words,data.frames);
   const result=await forceSheet(decoder,Tensor,pcm,guide,(i,n)=>tick('align',i,n));
   postMessage(result)
  }else await transcribe()
 }catch(e){postMessage({error:String(e.message||e)})}
};
