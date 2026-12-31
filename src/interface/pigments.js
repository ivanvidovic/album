// Both the worker and the local fallback produce the same two opaque inks.
const {min,floor}=Math,lerp=(a,b,t)=>a+(b-a)*t,clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export function prepareInks({v,d,filter,cuts},src,sheet){
 const w=src.width,h=src.height
 const lit=sheet(w,h),quiet=sheet(w,h),g=lit.getContext('2d',{willReadFrequently:true}),q=quiet.getContext('2d')
 g.filter=filter;g.drawImage(src,0,0)
 // Weld the tail to an identically oriented lead-in. The final 48px
 // are continuation for the last column even on a tall, short viewport.
 const overlap=Math.round(w*.15),offset=overlap+48
 const lead=sheet(offset,h),ctx=lead.getContext('2d')
 ctx.drawImage(g.canvas,0,0)
 const ramp=ctx.createLinearGradient(0,0,overlap,0)
 for(const u of [0,.2,.4,.6,.8,1])ramp.addColorStop(u,'rgba(0,0,0,'+(u*u*(3-2*u))+')')
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=ramp;ctx.fillRect(0,0,offset,h)
 g.filter='none';g.drawImage(lead,w-offset,0)
 const tint=d?'#f5f0ce':'#211e34'
 g.filter='none';g.fillStyle=tint;g.globalAlpha=d?.055:.19;g.fillRect(0,0,w,h)
 // Remap into a second opaque ink range before playback. No opacity changes at the playhead.
 const img=g.getImageData(0,0,w,h),b=img.data
 const lut=new Uint8Array(768),strength=clamp(v.presence*.01,0,1.3)

 const tintAmount=[.13,.13,.56,.055,.12,.19,.27][v.method]
 const level=[.78,.76,.68,.74,.43,.68,.76][v.method]
 for(let i=0;i<256;i++){
  const n=i/51,j=min(4,floor(n)),t=n-j
  for(let k=0;k<3;k++)lut[3*i+k]=lerp(cuts[j][k],cuts[j+1][k],t)
 }
 // Derive the second print just once, in the texture worker.
 const lum=v.method===8?new Uint8Array(w*h):null
 if(lum)for(let j=0;j<b.length;j+=4)lum[j>>2]=.25*b[j]+.60*b[j+1]+.15*b[j+2]
 const order=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 for(let j=0;j<b.length;j+=4){
  const y=Math.round(.25*b[j]+.6*b[j+1]+.15*b[j+2])
  if(v.method>=7){
   const p=j>>2,x=p%w,row=floor(p/w),sign=d?1:-1,ground=d?27:244,u=d?y:255-y
   const edge=lum?min(1,(Math.abs(y-lum[x>2?p-3:p])+Math.abs(y-lum[row>2?p-w*3:p]))/87):0
   const fleck=order[((row>>1)&3)*4+((x>>1)&3)]<u/16
   // Reserve ink for pale scale highlights on light paper. Preserve the
   // dither phase, texture coordinates and the original dark-room contrast.
   const lift=(lum?22+u*.21+edge*72:v.method===7?22+u*.23+(fleck?55:0):14+u*.46)+(d?0:31)
   for(let i=0;i<3;i++){
    const dye=lum?lerp(cuts[2][i],cuts[5][i],edge):b[j+i]
    const chroma=lum?(dye-lerp(.25*cuts[2][0]+.60*cuts[2][1]+.15*cuts[2][2],.25*cuts[5][0]+.60*cuts[5][1]+.15*cuts[5][2],edge)):(dye-y)*(v.method===7?fleck?.68:.35:.067)
    b[j+i]=ground+strength*(sign*lift+chroma*(d?1:1.21))
   }
   continue
  }
  for(let i=0;i<3;i++){
   if(v.method===2||v.method===5){
    const accent=v.method===5&&Math.max(b[j],b[j+1],b[j+2])-Math.min(b[j],b[j+1],b[j+2])>86
    const pattern=((j/4)%2+Math.floor(j/(4*w))%2)%2?3:-3
    const l=(d?32:58)+y*(accent?.63:.51)
    b[j+i]=lerp(d?27:244,l+(b[j+i]-y)*(accent?.75:.43)*(d?1:1.32)+pattern,strength)
    continue
   }
   const tone=lerp(lut[3*y+i],b[j+i],tintAmount)
   b[j+i]=(d?28:244)+strength*level*(tone-(d?28:244))
  }
 }
 q.putImageData(img,0,0)
 return [quiet,lit].map(image=>{
  const result=sheet(w-overlap,h)
  result.getContext('2d').drawImage(image,-overlap,0)
  return result
 })
}
