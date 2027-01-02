// Canvas engines without FontFace variation descriptors need an instantiated
// font. Pin coordinates in memory, preserving all scripts and layout features.
let engine
const source=new WeakMap()
export async function prepareInstance(buf){
 const [hb,raw]=await Promise.all([
  engine??=fetch(new URL('./instance.wasm',import.meta.url)).then(r=>r.arrayBuffer()).then(bytes=>WebAssembly.instantiate(bytes)).then(r=>r.instance.exports),
  unpack(buf)
 ])
 source.set(buf,{hb,raw})
}
async function unpack(buf){
 const bytes=new Uint8Array(buf),type=String.fromCharCode(...bytes.subarray(0,4))
 if(type==='wOF2'){
  const decoder=await (await import('./woff.js')).ready
  const raw=decoder.decompress(bytes)
  if(!raw)throw Error('Unable to expand variable font')
  return raw.slice()
 }
 if(type!=='wOFF')return bytes
 const d=new DataView(buf),count=d.getUint16(12),out=new Uint8Array(d.getUint32(16)),v=new DataView(out.buffer)
 v.setUint32(0,d.getUint32(4));v.setUint16(4,count)
 const n=Math.floor(Math.log2(count)),range=16*2**n
 v.setUint16(6,range);v.setUint16(8,n);v.setUint16(10,count*16-range)
 let offset=12+count*16
 for(let i=0;i<count;i++){
  const j=44+i*20,k=12+i*16,len=d.getUint32(j+12)
  let data=new Uint8Array(buf,d.getUint32(j+4),d.getUint32(j+8))
  if(data.length<len)data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
  v.setUint32(k,d.getUint32(j));v.setUint32(k+4,d.getUint32(j+16));v.setUint32(k+8,offset);v.setUint32(k+12,len)
  out.set(data,offset);offset+=(len+3)&~3
 }
 return out
}
export function instance(buf,desc,chars){
 const data=source.get(buf)
 if(!data)return buf
 const {hb:h,raw}=data,p=h.malloc(raw.length)
 if(!p)throw Error('Unable to allocate typeface')
 let blob,face,input,result,out
 try{
  new Uint8Array(h.memory.buffer,p,raw.length).set(raw)
  blob=h.hb_blob_create(p,raw.length,1,0,0);face=h.hb_face_create(blob,0)
  input=h.hb_subset_input_create_or_fail()
  if(chars){
   const set=h.hb_subset_input_unicode_set(input)
   for(const c of chars)h.hb_set_add(set,c.codePointAt(0))
  }else h.hb_subset_input_keep_everything(input)
  for(const match of desc.matchAll(/"(.{4})" ([^,]+)/g)){
   const tag=[...match[1]].reduce((n,c)=>n*256+c.charCodeAt(0),0)
   h.hb_subset_input_pin_axis_location(input,face,tag,Number(match[2]))
  }
  result=h.hb_subset_or_fail(face,input)
  if(!result)throw Error('Unable to instantiate typeface')
  out=h.hb_face_reference_blob(result)
  return new Uint8Array(h.memory.buffer,h.hb_blob_get_data(out,0),h.hb_blob_get_length(out)).slice().buffer
 }finally{
  if(out)h.hb_blob_destroy(out)
  if(result)h.hb_face_destroy(result)
  if(input)h.hb_subset_input_destroy(input)
  if(face)h.hb_face_destroy(face)
  if(blob)h.hb_blob_destroy(blob)
  h.free(p)
 }
}
