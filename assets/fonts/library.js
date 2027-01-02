import {prepareInstance,instance} from "./instance.js"
const needsInstance=axes=>axes?.some(a=>a[0]!=="wght")&&!("variationSettings" in FontFace.prototype)
const wt=(lo,hi)=>['wght','Weight',lo,hi,1],wd=(lo,hi)=>['wdth','Width',lo,hi,1,100],op=(lo,hi)=>['opsz','Optical size',lo,hi,1,48];
export const faces=[
 ['asul','Asul Bold','Flared','Asul',700,.87],
 ['fraunces-r','Fraunces','Serif','Fraunces',650,1,[wt(100,900),op(9,144),['SOFT','Softness',0,100,1,35],['WONK','Wonk',0,1,1,1]]],
 ['instrumentserif-r','Instrument Serif','Serif','InstrumentSerif',400,1],
 ['instrumentserif-i','Instrument Serif Italic','Italic','SerifItalic',400,1],
 ['instrumentsans-r','Instrument Sans','Sans','InstrumentSans',530,1,[wt(400,700),wd(75,100)]],
 ['instrumentsans-i','Instrument Sans Italic','Italic','SansItalic',500,1,[wt(400,700),wd(75,100)]],
 ['archivo-r','Archivo','Grotesk','Archivo',620,1,[wt(100,900),wd(63,125)]],
 ['bricolagegrotesque-r','Bricolage Grotesque','Display','Bricolage',570,1,[wt(200,800),op(12,96),wd(75,100)]],
 ['recursive-r','Recursive','Mono','Recursive',520,1,[wt(300,1000),['MONO','Mono',0,100,1,100],['CASL','Casual',0,100,1,0],['slnt','Slant',-15,0,1,0]]],
 ['doto-r','Doto','Matrix','Doto',650,1,[wt(100,900),['ROND','Roundness',0,100,1,0]]],
 ['albertsans','Albert Sans','Thin','Albert',250,1,[wt(100,900)]],
 ['dm-mono','DM Mono','Mono','DM',400,1],
 ['barlow-condensed','Barlow Condensed','Narrow','Barlow',700,1],
 ['rye','Rye','Decorative','Rye',400,1],
 ['orbitron','Orbitron','Digital','Orbitron',600,1,[wt(400,900)]],
 ['silkscreen','Silkscreen','Pixel','Pixel',400,1],
 ['caveat','Caveat','Hand','Caveat',700,1]
];
let variants=new Map(),fonts=new Map(),local=null,serial=0;
// Register the older display face on demand. A clean botanical project
// should never preload the font that belongs to the landscape sleeve.
let legacyFace
export function loadDisplayFace(){
 if(!legacyFace)legacyFace=(async()=>{
  const [file,,,name,weight]=faces[lowdragIndex]
  const url=new URL('./'+file+'.otf',import.meta.url)
  const face=await new FontFace(name,'url("'+url.href+'")',{weight:String(weight)}).load()
  document.fonts.add(face)
 })().catch(e=>{legacyFace=null;throw e})
 return legacyFace
}
// Slot 17 is reserved for local fonts in existing .avs files.
export const localIndex=faces.length;
export const lowdragIndex=localIndex+1;
faces[lowdragIndex]=['Lowdrag-Narrow','Lowdrag Narrow','Display','LowdragNarrow',400,1];
// The original numbered slots are permanent project IDs. Only the browser sorts.
import {catalog} from './collection/catalog.js'
export const libraryInfo=new Map(catalog.map(f=>[f.index,f]))
const loading=new Map()
export const axisKey=(i,k)=>'axis'+i+'_'+k
function controls(axes,settings={}){
 return axes.map(([k,label,min,def,max])=>[k,label,min,max,max-min<=2?.01:.1,Math.max(min,Math.min(max,settings[k]??def))])
}
for(const item of catalog){
 const {index:i,name,file,axes,weight,category}=item
 if(file)faces[i]=['collection/'+file.slice(0,-6),name,category,'Atlas'+i,weight,1,controls(axes,item.settings)]
 else if(i!==lowdragIndex){
  const f=faces[i]
  f[6]=controls(axes).map(axis=>{
   const old=f[6]?.find(a=>a[0]===axis[0])
   if(!old)return axis
   if(i===8&&['MONO','CASL'].includes(axis[0]))return [...old.slice(0,4),.1,old[5]]
   axis[5]=old[5]??f[4];return axis
  })
 }
}
// The same two catalog entries are used in the chrome and on canvas.
// Keep their first result even on failure so editor startup cannot trigger
// a second download and replace the fallback after the controls are visible.
const uiFaces=new Set([10,11]) // Albert Sans, DM Mono
function weightRange(face){
 const wt=face[6]?.find(a=>a[0]==='wght')
 return wt?wt[2]+' '+wt[3]:String(face[4])
}
async function loadUIFace(i){
 const [file,name,,family]=faces[i]
 // Studio and Records get both faces in their first stylesheet. Reuse that
 // exact face for controls, previews, glyph measurement and canvas output.
 const declared=[...document.fonts].find(face=>face.family===family)
 if(declared)return declared.load()
 // Standalone renderers and older shells may not have the shared sheet.
 const url=new URL('./'+file+'.woff2',import.meta.url)
 const face=new FontFace(family,'url("'+url.href+'") format("woff2")',{weight:weightRange(faces[i])})
 let timer
 try{
  // Don't install a late response after a stalled request has timed out.
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(name+' is unavailable')),4000)})
  await Promise.race([face.load(),timeout])
  document.fonts.add(face)
 }finally{clearTimeout(timer)}
}
export const initFacesForUI=()=>Promise.allSettled([...uiFaces].map(ensureFace))
export function ensureFace(i){
 const f=faces[i];if(!f)return Promise.resolve()
 if(i===lowdragIndex)return loadDisplayFace()
 if(uiFaces.has(i)){
  if(!loading.has(i))loading.set(i,loadUIFace(i))
  return loading.get(i)
 }
 if(fonts.has(f[0]))return Promise.resolve()
 if(!loading.has(i))loading.set(i,(async()=>{
  const response=await fetch(new URL('./'+f[0]+'.woff2',import.meta.url))
  if(!response.ok)throw Error(f[1]+' is unavailable')
  const buf=await response.arrayBuffer()
  const face=await new FontFace(f[3],buf,{weight:weightRange(f)}).load()
  if(needsInstance(f[6]))await prepareInstance(buf)
  document.fonts.add(face);fonts.set(f[0],buf)
 })().finally(()=>loading.delete(i)))
 return loading.get(i)
}
export async function initFaces({deferDisplay=false}={}){
 const results=await Promise.allSettled(faces.map((f,i)=>i<localIndex||!deferDisplay&&i!==localIndex?ensureFace(i):null))
 const missing=results.find(result=>result.status==='rejected')
 if(missing)throw missing.reason
}
export async function localFont(file){
 const buf=await file.arrayBuffer()
 const base='UserFace'+(++serial)
 const ready=await new FontFace(base,buf).load()
 const list=await import('./local.js').then(m=>m.detect(buf)).catch(()=>[])
 const wt=list.find(a=>a[0]==='wght')
 if(wt)ready.weight=wt[2]+' '+wt[4]
 if(needsInstance(list))await prepareInstance(buf)
 if(local)document.fonts.delete(local)
 local=ready;document.fonts.add(ready);fonts.set('local',buf)
 faces[localIndex]=['local',file.name.replace(/\.[^.]+$/,''),'Local',base,wt?.[3]??400,1,controls(list)]
}
export function axesAt(s,n=s.face){
 const f=faces[n]||faces[0]
 return (f[6]||[]).map(([k,label,min,max,step,d])=>{
  const def=d??f[4],v=s[axisKey(n,k)]??s.axes?.[n]?.[k]??def
  return [k,label,min,max,step,Math.min(max,Math.max(min,Number.isFinite(v)?v:def)),def]
 })
}
export const variation=(axes,n)=>axes.map(([k,,,,,v])=>'"'+k+'" '+(n===8&&['MONO','CASL'].includes(k)?v/100:v)).join(', ')
export function font(s,n=s.face,phrase=''){
 const f=faces[n]||faces[0],axes=axesAt(s,n)
 const weight=axes.find(a=>a[0]==='wght')?.[5]??f[4]
 if(!axes.length||axes.length===1&&axes[0][0]==='wght')return [f[3],weight,f[5]]
 // Handjet combines thousands of points per letter. On browsers that
 // need a static instance, limit the work to the requested repertoire.
 const chars=f[1]==='Handjet'&&phrase&&needsInstance(axes)
  ?[...new Set((' '+phrase+phrase.normalize('NFC')+phrase.toLocaleUpperCase()+phrase.toLocaleLowerCase()).normalize('NFC'))].sort().join(''):''
 const desc=variation(axes,n),key=f[3]+desc+'|'+chars
 if(!variants.has(key)&&fonts.has(f[0])){
  const face=new FontFace('CustomAxis'+(++serial),instance(fonts.get(f[0]),desc,chars),{variationSettings:desc,weight:String(weight)})
  document.fonts.add(face);variants.set(key,face)
  if(variants.size>28){const first=variants.keys().next().value;document.fonts.delete(variants.get(first));variants.delete(first)}
 }
 return [variants.get(key)?.family||f[3],weight,f[5]]
}
export const cases=['Original','Caps','Lower','Title','Sentence','Letters','Words'];
export const shortCase=['Aa','AA','aa','Aa','Aa','aA','Aa'];
const lower=s=>s.toLocaleLowerCase(),capital=s=>s.toLocaleUpperCase();
export function patterned(s,j){
 if(j===0)return s;
 if(j===1)return capital(s);
 const str=lower(s);
 if(j===2)return str;
 if(j===3)return str.replace(/\p{L}[\p{L}\p{M}’']*/gu,w=>w.replace(/\p{L}/u,capital));
 if(j===4)return str.replace(/(^|[.!?]\s+)([^\p{L}]*)(\p{L})/gu,(_,a,b,c)=>a+b+capital(c));
 let n=0;
 if(j===5)return str.replace(/\p{L}/gu,w=>n++%2?w:capital(w));
 return str.replace(/\p{L}[\p{L}\p{M}’']*/gu,w=>n++%2?w:capital(w));
}
