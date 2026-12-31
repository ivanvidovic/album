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
export async function initFaces({deferDisplay=false}={}){
 await Promise.all(faces.map(async ([file,,,name,weight,,axes])=>{
  if(file==='local')return;
  if(file==='Lowdrag-Narrow')return deferDisplay?undefined:loadDisplayFace()
  const buf=await fetch(new URL('./'+file+'.woff2',import.meta.url)).then(r=>r.arrayBuffer());
  fonts.set(file,buf);
  const face=new FontFace(name,buf,{weight:axes?axes[0][2]+' '+axes[0][3]:String(weight)});
  await face.load();document.fonts.add(face)
 }))
}
// Slot 17 is reserved for local fonts in existing .avs files.
export const localIndex=faces.length;
export const lowdragIndex=localIndex+1;
faces[lowdragIndex]=['Lowdrag-Narrow','Lowdrag Narrow','Display','LowdragNarrow',400,1];
export async function localFont(file){
 const face=await new FontFace('UserFace',await file.arrayBuffer()).load();
 if(local)document.fonts.delete(local);local=face;document.fonts.add(face);
 faces[localIndex]=['local',file.name.replace(/\.[^.]+$/,''),'Local','UserFace',400,1];
}
export function axesAt(s,n=s.face){
 const f=faces[n]||faces[0];return (f[6]||[]).map(([k,label,min,max,step,d])=>[k,label,min,max,step,s.axes?.[n]?.[k]??d??f[4],d??f[4]]);
}
export function font(s,n=s.face){
 const f=faces[n]||faces[0],axes=axesAt(s,n);
 if(axes.length<2)return [f[3],axes[0]?.[5]??f[4],f[5]];
 const desc=axes.map(([k,,,,,v])=>'"'+k+'" '+(['MONO','CASL'].includes(k)?v/100:v)).join(', ');
 const key=n+desc;
 if(!variants.has(key)&&fonts.has(f[0])){
  const face=new FontFace('CustomAxis'+(++serial),fonts.get(f[0]),{variationSettings:desc,weight:String(axes[0][5])});
  document.fonts.add(face);variants.set(key,face);
  if(variants.size>22){const first=variants.keys().next().value;document.fonts.delete(variants.get(first));variants.delete(first)}
 }
 return [variants.get(key)?.family||f[3],axes[0][5],f[5]]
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
