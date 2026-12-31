import {Muxer,ArrayBufferTarget} from '../../lib/mp4-muxer.mjs';
import {Zip,ZipPassThrough} from '../../lib/zip.js';
import {output} from './renderer.js';
import {canvas} from '../engine/scene.js';
export const presets=[
 ['Quick Preview',1920,1080,'avc',false],['YouTube 4K',3840,2160,'avc',false],
 ['Spotify Canvas',594,1056,'avc',true],['Production Master',3840,2160,'prores',false],
 ['PNG sequence',1920,1080,'png',false],['Custom',1920,1080,'avc',false]
];
const endpoint=new URL('../../studio-api/',import.meta.url);
export async function detect(){
 if(!['127.0.0.1','localhost','[::1]'].includes(location.hostname))return {};
 try{return await (await fetch(new URL('info',endpoint))).json()}catch{return {}}
}
export function download(content,name){
 const a=document.createElement('a');a.href=typeof content==='string'?content:URL.createObjectURL(content);
 a.download=name;a.rel='noopener';document.body.append(a);a.click();a.remove();
 if(typeof content!=='string')setTimeout(()=>URL.revokeObjectURL(a.href),180000)
}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const raster=out=>new Promise((res,rej)=>out.toBlob(b=>b?res(b):rej(Error('Image exceeds this device’s canvas limit.')),'image/png'));

async function pcm(clock,start,count){
 const n=Math.round(count*2000),ctx=new OfflineAudioContext(2,n,48000),src=ctx.createBufferSource();
 src.buffer=clock.data;src.connect(ctx.destination);src.start(0,start/24);
 const out=await ctx.startRendering(),l=out.getChannelData(0),r=out.getChannelData(1),samples=new Int16Array(n*2);
 for(let i=0;i<n;i++){samples[2*i]=Math.max(-32768,Math.min(32767,Math.round(l[i]*32767)));samples[2*i+1]=Math.max(-32768,Math.min(32767,Math.round(r[i]*32767)))}
 return samples
}
async function localEncoder(opts,samples){
 const {width,height,count,codec,local,engine}=opts;
 let id='';
 const send=async(action,data,arg='')=>{
  const r=await fetch(new URL(action+'?id='+id+arg,endpoint),{method:'POST',headers:{'X-Studio':local.token},body:data});
  const t=await r.text();if(!r.ok)throw Error(t.slice(0,225));return t
 };
 id=await send('begin',JSON.stringify({width,height,frames:count,fps:opts.fps||24,social:!!opts.social,audio:!!samples,codec,acceleration:engine}));
 const clean=()=>send('cancel').catch(()=>{});
 try{if(samples)await send('audio',new Blob([samples]))}catch(e){await clean();throw e}
 const c=canvas(width,height),q=c.getContext('2d',{alpha:false,willReadFrequently:true});
 return {
  async push(img,i){
   q.drawImage(img,0,0);
   const pixels=q.getImageData(0,0,width,height).data;
   return await send('frame',new Blob([pixels]),'&i='+i)
  },
  async finish(){await send('finish');return new URL('download?id='+id+'&name='+encodeURIComponent(opts.name||''),endpoint).href},
  cancel:clean
 }
}
async function browserEncoder(opts,samples){
 const {width,height,fps=24}=opts,stamp=f=>Math.round(f*1e6/fps);
 if(!window.VideoEncoder||!window.VideoFrame)throw Error('WebCodecs is unavailable. Use local rendering or a PNG sequence.');
 let cfg;
 for(const codec of ['avc1.640028','avc1.640033','avc1.64003e','avc1.4d4033']){
  const test={codec,width,height,framerate:fps,bitrate:opts.social?14000000:Math.round(Math.min(320000000,Math.max(6000000,width*height*26))),latencyMode:'quality',avc:{format:'avc'}};
  try{if((await VideoEncoder.isConfigSupported(test)).supported){cfg=test;break}}catch{}
 }
 if(!cfg)throw Error('This device cannot encode H.264 at that size. Try another size or the local renderer.');
 let sound;
 if(samples&&window.AudioEncoder){
  for(const codec of ['mp4a.40.2','opus']){
   const test={codec,sampleRate:48000,numberOfChannels:2,bitrate:192000};
   try{if((await AudioEncoder.isConfigSupported(test)).supported){sound=test;break}}catch{}
  }
 }
 if(samples&&!sound)throw Error('Browser audio encoding unavailable. Choose local render or turn audio off.');
 const target=new ArrayBufferTarget();
 const mux=new Muxer({target,fastStart:false,firstTimestampBehavior:'offset',video:{codec:'avc',width,height,frameRate:fps},
  ...(sound?{audio:{codec:sound.codec==='opus'?'opus':'aac',sampleRate:48000,numberOfChannels:2}}:{})});
 let err,num=0;
 const error=e=>{err=e},check=()=>{if(err)throw err};
 const enc=new VideoEncoder({output:(chunk,meta)=>{try{mux.addVideoChunk(chunk,meta);num++}catch(e){error(e)}},error});
 enc.configure(cfg);
 let audio,offset=0;
 if(sound){audio=new AudioEncoder({output:(chunk,meta)=>{try{mux.addAudioChunk(chunk,meta)}catch(e){error(e)}},error});audio.configure(sound)}
 const cancel=()=>{if(enc.state!=='closed')enc.close();if(audio&&audio.state!=='closed')audio.close()};
 return {async push(img,i){
  check();
  const frame=new VideoFrame(img,{timestamp:stamp(i),duration:stamp(i+1)-stamp(i)});
  try{enc.encode(frame,{keyFrame:i%fps===0})}finally{frame.close()}
  if(sound)while(offset<48000/fps*(i+1)&&offset<samples.length/2){
   const n=Math.min(sound.codec==='opus'?960:1024,samples.length/2-offset);
   const packet=new AudioData({format:'s16',sampleRate:48000,numberOfChannels:2,numberOfFrames:n,timestamp:Math.round(offset*1e6/48000),data:samples.subarray(offset*2,(offset+n)*2)});
   try{audio.encode(packet)}finally{packet.close()}offset+=n
  }
  while(enc.encodeQueueSize>4||audio?.encodeQueueSize>18){check();await delay(8)}
  return 'Browser H.264'+(sound?' + '+(sound.codec==='opus'?'Opus':'AAC'):'')
 },async finish(){await enc.flush();if(audio)await audio.flush();check();cancel();if(num!==opts.count)throw Error('Incomplete video stream.');mux.finalize();return new Blob([target.buffer],{type:'video/mp4'})},cancel}
}
// Bound the live JS byte arrays while making an automatic ZIP download.
// Browsers can back immutable Blob pieces with disk for large exports.
export function bundle(){
 const parts=[];let pending=[],size=0;
 function flush(){
  if(pending.length)parts.push(new Blob(pending));
  pending=[];size=0
 }
 return {
  push(bytes){pending.push(bytes);size+=bytes.length;if(size>=8388608)flush()},
  finish(){flush();return new Blob(parts,{type:'application/zip'})}
 }
}
function sequenceEncoder(opts){
 const chunks=bundle(),stem=opts.name?.replace(/\.zip$/i,'')||'Frames';
 let used=0,last=null,pending=Promise.resolve(),problem;
 const zip=new Zip((e,chunk,done)=>{if(e)problem=e;else{
   if(opts.writer)pending=pending.then(()=>opts.writer.write(chunk));else chunks.push(chunk);used+=chunk.length;last=done
 }});
 return {async push(img,i){
  if(used>4080000000-opts.width*opts.height*4){
   throw Error('PNG sequence exceeds 4 GB. Export shorter ranges.')
  }
  const b=await raster(img),file=new ZipPassThrough(stem+'_'+String(i+Math.round(opts.start*(opts.fps||24)/24)).padStart(6,'0')+'.png');zip.add(file);file.push(new Uint8Array(await b.arrayBuffer()),true);await pending;if(problem)throw problem;
  return 'Lossless PNG'
 },async finish(){zip.end();await pending;if(problem||!last)throw problem||Error('ZIP incomplete');if(opts.writer){await opts.writer.close();return null}return chunks.finish()},cancel(){zip.terminate();return opts.writer?.abort().catch(()=>{})}}
}
export async function renderFilm(opts,state,clock,scene,progress,stop){
 const {width,height,codec,tall,start,local,fps=24}=opts;
 const count=Math.max(1,Math.round(opts.count*fps/24)),plan={...opts,count};
 if(!(width>=64&&height>=64&&width<=8192&&height<=8192&&width*height<=35389440&&width%2===0&&height%2===0&&count>0))throw Error('Choose even dimensions up to 8192 pixels per side, within 35 megapixels.');
 const localMode=local.available&&opts.engine!=='web';
 if(!localMode&&['prores','hevc'].includes(codec))throw Error('This codec needs the local FFmpeg renderer.');
 const snapshot=structuredClone(state);snapshot.renderRange=[start,start+opts.count];let target=canvas(width,height),out,writer;
 const fallback=()=>{target=canvas(width,height);return output(target,scene,tall,true)};
 try{
  progress(0,'Preparing frames');
  try{out=output(target,scene,tall,opts.cpu)}catch{out=fallback()}
  if(opts.audio&&codec!=='png')progress(0,'Preparing audio');
  const samples=opts.audio&&codec!=='png'?await pcm(clock,start,count*24/fps):null;
  if(stop())return;
  progress(0,codec==='png'?'Preparing PNGs':'Starting encoder');
  writer=codec==='png'?sequenceEncoder(plan):localMode?await localEncoder(plan,samples):await browserEncoder(plan,samples);
  for(let i=0;i<count;i++){
   if(stop()){await writer.cancel();return}
   const frame=Math.min(opts.count-1,Math.floor(i*24/fps));
   try{out.draw(start+frame,snapshot,clock,null,frame)}catch(e){if(out.mode!=='WebGL 2')throw e;out.release();out=fallback();out.draw(start+frame,snapshot,clock,null,frame)}
   const name=await writer.push(target,i);
   progress(i+1,'Rendering',name);if(i%3===0)await delay(0)
  }
  progress(count,'Finalizing');return await writer.finish()
 }catch(e){if(writer)await writer.cancel();else if(opts.writer)await opts.writer.abort().catch(()=>{});throw e}
 finally{out?.release();target.width=1}
}
