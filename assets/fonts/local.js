// Read untrusted local fonts only after FontFace validation. Decode just the
// SFNT tables needed for named variable controls. No font leaves the browser.
const keys='cmap head hhea hmtx maxp name OS/2 post cvt_ fpgm glyf loca prep CFF_ VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG_ sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ')
const tag=(v,p)=>String.fromCharCode(...new Uint8Array(v.buffer,v.byteOffset+p,4))
async function tables(buf){
 const d=new DataView(buf),type=tag(d,0),map={}
 if(type==='wOF2'){
  let p=48,offset=0
  const len=()=>{let n=0;for(let i=0;i<5;i++){const b=d.getUint8(p++);n=n*128+(b&127);if(!(b&128))return n}throw Error('Invalid table')}
  for(let i=0;i<d.getUint16(12);i++){
   const flags=d.getUint8(p++),code=flags&63
   const k=code===63?tag(d,p):keys[code];if(code===63)p+=4
   let size=len()
   if((k==='glyf'||k==='loca')?(flags>>6)===0:(flags>>6)!==0)size=len()
   if(k==='fvar'||k==='name')map[k]=[offset,size]
   offset+=size
  }
  if(!map.fvar||offset>48000000)return {}
  const {unpack}=await import('./decode.js')
  const bytes=unpack(new Uint8Array(buf,p,d.getUint32(20)),offset)
  for(const k in map)map[k]=new DataView(bytes.buffer,bytes.byteOffset+map[k][0],map[k][1])
 }else{
  const zip=type==='wOFF'
  for(let i=0;i<d.getUint16(zip?12:4);i++){
   const p=(zip?44:12)+i*(zip?20:16),k=tag(d,p)
   if(k!=='name'&&k!=='fvar')continue
   const start=d.getUint32(p+(zip?4:8)),size=d.getUint32(p+12)
   if(size>2000000)continue
   if(zip&&d.getUint32(p+8)<size){
    const bytes=new Uint8Array(buf,start,d.getUint32(p+8))
    const raw=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
    map[k]=new DataView(raw)
   }else map[k]=new DataView(buf,start,size)
  }
 }
 return map
}
export async function detect(buf){
 const {fvar:f,name:n}=await tables(buf)
 if(!f)return []
 const names=new Map()
 if(n)for(let i=0;i<n.getUint16(2);i++){
  const p=6+i*12,platform=n.getUint16(p),id=n.getUint16(p+6)
  if(![0,3].includes(platform)||names.has(id)&&n.getUint16(p+4)!==1033)continue
  const bytes=new Uint8Array(n.buffer,n.byteOffset+n.getUint16(4)+n.getUint16(p+10),n.getUint16(p+8))
  names.set(id,new TextDecoder('utf-16be').decode(bytes))
 }
 const out=[]
 for(let i=0;i<f.getUint16(8);i++){
  const p=f.getUint16(4)+i*f.getUint16(10),t=tag(f,p)
  if(!/^[a-zA-Z0-9 ]{4}$/.test(t))continue
  out.push([t,names.get(f.getUint16(p+18))||t,...[4,8,12].map(j=>f.getInt32(p+j)/65536)])
 }
 return out
}
