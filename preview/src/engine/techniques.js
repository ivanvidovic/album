// One ordered catalog for Motion, Auto, the quick menu and timeline badges.
// Full name, compact label, material property, min, max, increment, default, suffix.
export const presets={
 cut:['Cut','Cut'],
 step:['Stagger','Stagger','Irregularity',0,100,1,50,'%'],
 pixel:['Pixel','Pixel','Block size',2,40,1,5,' px'],
 tear:['Torn paper','Tear','Roughness',0,100,1,50,'%'],
 ink:['Ink bloom','Ink','Bleed',0,100,1,50,'%'],
 spatter:['Spatter','Spatter','Drop size',0,100,1,50,'%'],
 brush:['Dry brush','Dry','Bristle gaps',0,100,1,50,'%'],
 loaded:['Loaded brush','Loaded','Ink load',0,100,1,50,'%'],
 roller:['Ink roller','Roller','Pressure',0,100,1,50,'%'],
 print:['Overprint','Print','Plate offset',0,18,1,4,' px'],
 etch:['Engraving','Etch','Line spacing',2.5,14,.25,4.75,' px'],
 burn:['Film Burn','Burn','Heat',0,100,1,50,'%']
};
export const techniques=Object.fromEntries(Object.entries(presets).map(([k,[name]])=>[k,name]));
// An older cue keeps its rendering and symbol without occupying a new preset.
export const known=id=>id==='peel'||Object.hasOwn(techniques,id);
export const titleOf=id=>id==='peel'?'Peel · legacy':techniques[id]||'Mixed';
export const isImprint=id=>id==='print'||id==='etch'||id==='burn';
// tear retains the existing saved roughness. tearMix is independent of it.
export const tearMix=q=>Number.isFinite(q?.tuning?.tearMix)?Math.max(0,Math.min(100,q.tuning.tearMix)):50;
export function strength(q){
 const d=presets[q?.cut];
 if(!d?.[2])return 0;
 const v=q.tuning?.[q.cut];
 return Number.isFinite(v)?Math.max(d[3],Math.min(d[4],Math.round(v/d[5])*d[5])):d[6]
}
// Shape changes never advance the arrangement generator or alter another preset.
export function shapeSeed(q){return ((q.seed??q.frame??0)^(q.variants?.[q.cut]||0))>>>0}
export function copyTuning(to,from){
 for(const key of ['tuning','variants']){
  if(from?.[key])to[key]={...from[key]};else delete to[key]
 }
 return to
}
