import {clamp,mod} from './scene.js';
// One audio clock drives both the timeline and the picture. Frames remain integers.
export class Transport {
  constructor(fps) {this.fps=fps;this.reviewRate=1;this.source=null;this.ctx=null;this.loop=true;this.offset=0;this.cycles=0;this.duration=44}
  get frames(){return Math.ceil(this.duration*this.fps)}
  get playing(){return this.source!==null}
  // Read the audio clock once for both outputs. A slow first view must
  // never advance the other view by a frame while drawing Compare.
  // Translate device presentation time into the same clock domain as start().
  // An output timestamp already includes buffering. Never subtract it twice.
  audibleTime(){
    const ctx=this.ctx,rendered=ctx.currentTime
    const ts=ctx.getOutputTimestamp?.(),now=performance.now()
    const age=now-ts?.performanceTime
    let device=rendered-(ctx.baseLatency||0)-(ctx.outputLatency||0)
    if(ts?.contextTime>0&&age>=-5&&age<250&&ts.contextTime<=rendered+.01)
      device=ts.contextTime+Math.max(0,age)*.001
    const at=Math.max(this.lastDevice||0,Math.min(rendered,Math.max(0,device)))
    this.lastDevice=at
    return at
  }
  position(raw=false){
    const t=this.offset+(this.playing?Math.max(0,(raw?this.ctx.currentTime:this.audibleTime())-this.epoch)*this.reviewRate:0);
    const x=this.region(),rolling=this.playing&&this.loop;
    const time=rolling&&t>=x.b-1e-9?x.a+mod(Math.max(t,x.b)-x.a,x.b-x.a):clamp(t,0,this.duration);
    const quantize=s=>Math.floor(s*this.fps+1e-5);
    let frame=Math.min(this.frames-1,quantize(time));
    if(rolling&&frame>=Math.ceil(x.b*this.fps-1e-5))frame=quantize(x.a);
    return {time,frame,elapsedFrame:quantize(t+this.cycles)}
  }
  get time(){return this.position().time}
  get elapsedFrame(){return this.position().elapsedFrame}
  get frame(){return this.position().frame}
  async decode(file) {
    this.ctx ||= new AudioContext({latencyHint:'interactive'});
    const data=await this.ctx.decodeAudioData(await file.arrayBuffer());
    const step=Math.max(1,Math.ceil(data.length/100000)),peaks=new Float32Array(Math.ceil(data.length/step));
    const samples=data.getChannelData(0);let max=.00001;
    for(let i=0,k=0;i<samples.length;i+=step,k++){
      let a=0;for(let j=i;j<Math.min(i+step,samples.length);j+=2)a=Math.max(a,Math.abs(samples[j]));
      peaks[k]=a;max=Math.max(a,max);
    }
    for(let i=0;i<peaks.length;i++)peaks[i]=Math.pow(peaks[i]/max,.62);
    const attacks=[],stride=data.sampleRate/this.fps,channel=data.getChannelData(0);
    let prev=.015;
    for(let f=0;f<Math.floor(data.duration*this.fps);f++){
      let sum=0;for(let j=Math.floor(f*stride);j<Math.floor((f+1)*stride);j+=8)sum+=Math.abs(channel[j]);
      const amp=sum*8/stride;
      if(amp>prev*1.75&&amp>max*.047&&f-(attacks.at(-1)??-10)>4)attacks.push(f);
      prev=prev*.72+amp*.28;
    }
    return {data,duration:data.duration,attacks,peaks};
  }
  load(info){this.pause();this.reviewRate=1;this.offset=this.cycles=0;Object.assign(this,info)}
  region(){
    const a=(this.range?.[0]||0)/this.fps,b=Math.min(this.duration,(this.range?.[1]||this.frames)/this.fps);
    return b>a?{a,b}:{a:0,b:this.duration};
  }
  setRange(r){
    if(this.range===r||this.range&&r&&this.range[0]===r[0]&&this.range[1]===r[1])return;
    const run=this.playing;this.pause();this.range=r;if(run)this.start()
  }
  setLoop(enabled){
    if(this.loop===enabled)return
    if(!this.playing){this.loop=enabled;return}
    // Keep the source and rebase the displayed position when leaving a loop.
    const t=this.position(true).time,{a,b}=this.region()
    if(enabled&&(t<a||t>=b)){
      this.pause();this.loop=true;this.start();return
    }
    const now=this.ctx.currentTime
    const rolled=this.offset+Math.max(0,now-this.epoch)*this.reviewRate-t
    if(rolled>1e-7){this.offset-=rolled;this.cycles+=rolled}
    this.source.loop=this.loop=enabled
  }
  setVolume(v){
    this.volume=clamp(v,0,1)
    if(this.gain)this.gain.gain.setTargetAtTime(this.volume,this.ctx.currentTime,.006)
  }
  start() {
    if(this.playing||!this.data)return;
    if(this.time>=this.duration)this.offset=this.cycles=0;
    if(this.ctx.state!=='running')this.ctx.resume().catch(console.warn);
    const n=this.ctx.createBufferSource();n.buffer=this.data;if(this.reviewRate!==1)n.playbackRate.value=this.reviewRate;n.loop=this.loop;if(!this.gain){this.gain=this.ctx.createGain();this.gain.connect(this.ctx.destination);this.gain.gain.value=this.volume??1}if(!this.silent)n.connect(this.gain);
    const {a,b}=this.region();n.loopStart=a;n.loopEnd=b;if(this.loop&&(this.offset<a||this.offset>=b)){this.offset=a;this.cycles=0}this.epoch=this.ctx.currentTime;this.source=n;n.start(this.epoch,this.offset);
  }
  pause(){
    if(this.source){
      const shown=this.position();
      if(this.loop){
        const {a,b}=this.region(),elapsed=this.offset+Math.max(0,this.lastDevice-this.epoch)*this.reviewRate;
        this.cycles+=Math.max(0,Math.round((elapsed-shown.time)/(b-a)))*(b-a)
      }
      this.offset=shown.time;
      this.source.stop();this.source.disconnect();this.source=null}
  }
  // Record travel has sub-frame precision. Studio edits still use seek(frame).
  locate(seconds){
    if(this.playing)return
    this.offset=clamp(seconds,0,this.duration);this.cycles=0
  }
  seek(frame){
    const running=this.playing;this.pause();this.cycles=0;this.offset=clamp(Math.round(frame),0,this.frames-1)/this.fps;
    if(running)this.start();
  }
}
export function memory() {
  let db;
  async function getDb(){
    if(!db)db=new Promise((resolve,reject)=>{
      const request=indexedDB.open(document.documentElement.hasAttribute('data-studio-preview')?'motion-studio-preview-media':'motion-studio-media',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('media');
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
    });
    return db;
  }
  async function access(key,value,write){
    const d=await getDb();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction('media',write?'readwrite':'readonly'),m=tx.objectStore('media');
      let q=write?m.put(value,key):m.get(key);
      tx.oncomplete=()=>resolve(q.result);
      tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }
  // Some WebKit stores accept typed bytes but abort a transaction with
  // a File, including Files in version entries. Keep native storage where
  // possible. The fallback is local to this database, never the AVS format.
  let bytesOnly=false
  function unpack(record){
    if(record?.studioBinary!==1||!Array.isArray(record.files))return record
    const files=record.files.map(({bytes,name,type,lastModified})=>name==null?
      new Blob([bytes],{type}):new File([bytes],name,{type,lastModified}))
    for(const [path,index] of record.paths){
      if(!path.length)return files[index]
      let dst=record.value
      for(const field of path.slice(0,-1))dst=dst[field]
      dst[path.at(-1)]=files[index]
    }
    return record.value
  }
  async function put(key,value){
    let error
    if(!bytesOnly){
      try{return await access(key,value,true)}
      catch(e){if(e?.name==='QuotaExceededError')throw e;error=e}
    }
    const items=[],paths=[]
    function collect(v,path){
      if(v instanceof Blob){
        let i=items.indexOf(v)
        if(i<0)i=items.push(v)-1
        paths.push([path,i])
        return null
      }
      if(Array.isArray(v))return v.map((x,i)=>collect(x,[...path,i]))
      if(v&&Object.getPrototypeOf(v)===Object.prototype)
        return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,collect(x,[...path,k])]))
      return v
    }
    const shell=collect(value,[])
    if(!items.length){
      if(!bytesOnly)throw error
      return access(key,value,true)
    }
    const files=await Promise.all(items.map(async f=>({bytes:await f.arrayBuffer(),type:f.type,name:f.name,lastModified:f.lastModified})))
    const result=await access(key,{studioBinary:1,value:shell,paths,files},true)
    bytesOnly=true
    return result
  }
  return {get:async k=>unpack(await access(k,null,false)),put}
}
