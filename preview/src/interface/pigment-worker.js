import {prepareInks} from './pigments.js'
const art=new Map()
async function decode(url){
 const response=await fetch(url)
 if(!response.ok)throw Error('Unavailable pattern')
 return createImageBitmap(await response.blob())
}
self.onmessage=async({data})=>{
 const {url,key}=data
 try{
  if(!art.has(url))art.set(url,decode(url))
  const src=await art.get(url)
  const pair=prepareInks(data,src,(w,h)=>new OffscreenCanvas(w,h)).map(c=>c.transferToImageBitmap())
  self.postMessage({key,pair},pair)
 }catch{
  art.delete(url)
  self.postMessage({key})
 }
}
