// One short, video-only AVC track in an ISO BMFF container. The bytes come from
// WebCodecs. There is no second scene, surface pass or independent texture clock.
const bytes=(...a)=>new Uint8Array(a);
const u16=(v)=>bytes(v>>>8,v);
const u32=(v)=>bytes(v>>>24,v>>>16,v>>>8,v);
const ascii=t=>new TextEncoder().encode(t);
function join(...parts){
 const o=new Uint8Array(parts.reduce((sum,p)=>sum+p.byteLength,0));
 let i=0;for(const p of parts){o.set(p,i);i+=p.byteLength}return o;
}
function box(name,...data){
 const len=data.reduce((n,p)=>n+p.byteLength,8);
 return join(u32(len),ascii(name),...data);
}
const zero=n=>new Uint8Array(n),v0=zero(4);
const matrix=join(...[65536,0,0,0,65536,0,0,0,1073741824].map(u32));
function movie(chunks,cfg,w,h,fps) {
 const n=chunks.length,unit=1000,scale=unit*fps,duration=n*unit;
 const fmt=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
 const base=fmt.length+8;
 const mvhd=box('mvhd',v0,zero(8),u32(scale),u32(duration),u32(65536),u16(256),zero(10),matrix,zero(24),u32(2));
 const tkhd=box('tkhd',u32(7),zero(8),u32(1),zero(4),u32(duration),zero(16),matrix,u32(w<<16),u32(h<<16));
 const mdhd=box('mdhd',v0,zero(8),u32(scale),u32(duration),u16(0x55c4),zero(2));
 const hdlr=box('hdlr',zero(8),ascii('vide'),zero(12),ascii('Studio'),zero(1));
 const vmhd=box('vmhd',u32(1),zero(8));
 const dinf=box('dinf',box('dref',v0,u32(1),box('url ',u32(1))));
 const entry=box('avc1',zero(6),u16(1),zero(16),u16(w),u16(h),u32(72<<16),u32(72<<16),zero(4),u16(1),zero(32),u16(24),u16(65535),box('avcC',cfg));
 const stsd=box('stsd',v0,u32(1),entry);
 const stts=box('stts',v0,u32(1),u32(n),u32(unit));
 const keys=chunks.flatMap((p,i)=>p.key?[u32(i+1)]:[]);
 const stss=box('stss',v0,u32(keys.length),...keys);
 const offsets=chunks.map((p,i)=>unit*(p.index-i));
 const ctts=offsets.some(a=>a)?box('ctts',bytes(1,0,0,0),u32(n),...offsets.map(v=>join(u32(1),u32(v)))):zero(0);
 const stsc=box('stsc',v0,u32(1),u32(1),u32(n),u32(1));
 const stsz=box('stsz',v0,u32(0),u32(n),...chunks.map(c=>u32(c.data.length)));
 const stco=box('stco',v0,u32(1),u32(base));
 const stbl=box('stbl',stsd,stts,ctts,stss,stsc,stsz,stco);
 const mdia=box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,stbl));
 const moov=box('moov',mvhd,box('trak',tkhd,mdia));
 const len=chunks.reduce((sz,c)=>sz+c.data.length,8);
 return new Blob([fmt,u32(len),ascii('mdat'),...chunks.map(c=>c.data),moov],{type:'video/mp4'});
}
export async function openTake(w,h,fps){
 if(!window.VideoEncoder||!window.VideoFrame)throw Error('Open Launch Studio in a recent version of Chrome or Edge for MP4.');
 let conf;
 for(const codec of ['avc1.640033','avc1.4d4033','avc1.420033']){
  const proposal={codec,width:w,height:h,framerate:fps,bitrate:105000000,bitrateMode:'variable',latencyMode:'quality',avc:{format:'avc'}};
  if((await VideoEncoder.isConfigSupported(proposal)).supported){conf=proposal;break}
 }
 if(!conf)throw Error('This browser cannot encode 1080p AVC. Try Chrome or Edge on this computer.');
 const chunks=[];let problem=null,count=0,cfg;
 const encoder=new VideoEncoder({
  output:(chunk,metadata)=>{
   if(metadata?.decoderConfig?.description)cfg=new Uint8Array(metadata.decoderConfig.description).slice();
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
   chunks.push({index:Math.round(chunk.timestamp*fps/1e6),key:chunk.type==='key',data});
  },error:e=>{problem=e}
 });
 encoder.configure(conf);
 const stamp=i=>Math.round(i*1e6/fps);
 return {
  get count(){return count},
  get ready(){if(problem)throw problem;return encoder.encodeQueueSize<5},
  push(canvas){
   const frame=new VideoFrame(canvas,{timestamp:stamp(count),duration:stamp(count+1)-stamp(count)});
   try{encoder.encode(frame,{keyFrame:count%12===0});count++}finally{frame.close()}
  },
  close(){if(encoder.state!=='closed')encoder.close()},
  async save(title='Studio'){
   try{
    if(problem)throw problem;
    await encoder.flush();
    if(problem)throw problem;
    if(!cfg||!count||chunks.length!==count||!chunks[0]?.key||chunks.map(c=>c.index).sort((a,b)=>a-b).some((k,i)=>k!==i))throw Error('The encoder missed a frame. No partial clip saved.');
    const video=movie(chunks,cfg,w,h,fps);
    const a=document.createElement('a');a.href=URL.createObjectURL(video);
    const stamp=new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')+'Z';
    a.download=[title,'Take',w+'x'+h,fps+'fps','H264',count+'frames','Silent',stamp].join('_')+'.mp4';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   }finally{this.close()}
  }
 };
}
