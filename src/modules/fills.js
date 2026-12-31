// Photos are immutable. Projects only own framing and a stable reference to a source.
import {canvas,clamp,imageId} from '../engine/scene.js'
import {panelIds} from '../../albums/american-fable/identity.js'
const base=new URL('../../albums/american-fable/library/',import.meta.url)
export const photoURL=(id,size='thumb')=>new URL(id+'-'+size+'.webp',base).href
export const plateKey=(i,n)=>'m'+imageId(panelIds,i,n)+'-'+i
export const initialCrop={scale:100,x:0,y:0,angle:0}
const entries=new Map(),pending=new Map()
let catalog=[],epoch=0
export async function readFills(){
 const r=await fetch(new URL('catalog.json',base))
 if(!r.ok)throw Error('Missing mountain catalog')
 catalog=await r.json()
 return catalog
}
export function loadPhoto(id){
 if(entries.has(id))return Promise.resolve(entries.get(id))
 if(!pending.has(id))pending.set(id,(async()=>{
  const img=new Image();img.src=photoURL(id,'view');await img.decode()
  entries.set(id,img);epoch++;return img
 })().finally(()=>pending.delete(id)))
 return pending.get(id)
}
const valid=v=>v&&Number.isInteger(v.id)&&catalog[v.id]&&(!v.hash||catalog[v.id].sha256===v.hash)
export async function prepareFills(fills){
 const items=Object.values(fills||{})
 if(!items.every(valid))throw Error('The saved photo is missing or has changed. Check the American Fable library.')
 await Promise.all(items.map(v=>loadPhoto(v.id)))
}
// Fit the rotated mask inside the photograph. Pan is normalized to the remaining margin.
export function fit(w,h,iw,ih,c){
 const a=clamp(+c.angle||0,-180,180)*Math.PI/180,u=Math.abs(Math.cos(a)),v=Math.abs(Math.sin(a))
 const rw=w*u+h*v+2,rh=w*v+h*u+2
 const z=Math.max(rw/iw,rh/ih)*clamp(+c.scale||100,100,500)/100
 return {a,z,x:(iw*z-rw)*clamp(+c.x||0,-100,100)/200,y:(ih*z-rh)*clamp(+c.y||0,-100,100)/200}
}
function place(mask,photo,c,k=1){
 const w=mask.width,h=mask.height,im=canvas(w*k,h*k),g=im.getContext('2d')
 const {x,y,a,z}=fit(w,h,photo.width,photo.height,c)
 g.imageSmoothingQuality='high';g.scale(k,k);g.drawImage(mask,0,0)
 g.globalCompositeOperation='source-in';g.translate(w/2,h/2);g.rotate(a);g.translate(x,y);g.scale(z,z)
 g.drawImage(photo,-photo.width/2,-photo.height/2)
 return im
}
export function photoLayers(art,masks){
 const original={...art},cache=new Map(),sharp=new Map()
 let revision=0,prior=null,lastEpoch=-1,proof=null
 function use(fills){
  if(prior===fills&&epoch===lastEpoch)return
  prior=fills;lastEpoch=epoch
  for(let i=0;i<6;i++)for(let n=0;n<5;n++){
   const key=plateKey(i,n),cfg=fills?.[key],image=valid(cfg)&&entries.get(cfg.id)
   const stamp=image?JSON.stringify(cfg):undefined
   if(stamp!==cache.get(key)){
    art[key]=image?place(original[key],image,cfg):original[key]
    masks.delete(key);cache.set(key,stamp);revision++
   }
   art['m'+n+'-'+i]=art[key]
  }
 }
 async function detail(fills,k){
  sharp.clear();proof=null
  await prepareFills(fills)
  // Decode one full image at a time and retain just the cropped pieces.
  for(const [key,cfg] of Object.entries(fills||{})){
   if(!/^m[0-4]-[0-5]$/.test(key))continue
   const r=await fetch(new URL(catalog[cfg.id].file,base))
   if(!r.ok)throw Error('Missing original photograph')
   const img=await createImageBitmap(await r.blob())
   try{sharp.set(key,place(original[key],img,cfg,k))}finally{img.close()}
  }
  proof=JSON.stringify(fills)
 }
 return {use,detail,get revision(){return revision},sharp:(i,n)=>sharp.size&&proof===JSON.stringify(prior)?sharp.get(plateKey(i,n)):null,release(){sharp.clear();proof=null}}
}
