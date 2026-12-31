// Optional project adapter. Static layers take the original drawing path.
// Offsets are in master units. Audio values come from the shared analysis.
const channel={peak:0,rms:1,bass:2,mid:3,high:4}
export function sampleLayer(binding,features,frame){
 const number=(v,max)=>Number.isFinite(v)?Math.max(-max,Math.min(max,v)):0
 const band=channel[binding.band]
 const index=Math.min(features?.N-1,Math.max(0,Math.floor(frame)))
 const value=Number.isInteger(band)?number(features?.levels?.[index*5+band],1):1
 return {
  x:number(binding.x,2048)*value,y:number(binding.y,2048)*value,
  scale:Math.max(.05,1+value*number(binding.scale,3))
 }
}
export function beginLayer(g,binding,features,frame,x,y){
 if(!binding)return false
 const p=sampleLayer(binding,features,frame)
 g.save();g.translate(x+p.x,y+p.y);g.scale(p.scale,p.scale);g.translate(-x,-y)
 return true
}
