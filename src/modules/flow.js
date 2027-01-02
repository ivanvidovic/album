// The lyric performance is immutable here. All distances are master pixels.
// The timing solver runs once on the whole strip, including when exporting a trim.
import {clamp} from '../engine/scene.js'
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const table=[
 ['adaptive','Adaptive',52,1.25,88,.45,80],
 ['relaxed','Relaxed',58,1.65,98,.65,90],
 ['precise','Precise',16,.25,45,.16,40],
 ['steady','Steady',54,0,100,0,25],
 ['anticipation','Anticipation',45,1.9,62,.1,45],
 ['hold','Hold & Recover',42,.15,65,.9,100]
]
export const flows=table.map(([id,name,zone,ahead,ease,hold,rest])=>({id,name,zone,ahead,ease,hold,rest,tracking:0,scale:100}))
export const dials=[
 ['zone','Sync Window',12,58,1,'°'],['ahead','Look Ahead',0,2.5,.05,' s'],
 ['ease','Smoothing',0,100,1,'%'],['hold','Reading Hold',0,1,.05,' s'],
 ['rest','Pause Recovery',0,100,1,'%'],['tracking','Tighten Tracking',0,2,.1,' px'],
 ['scale','Minimum Scale',90,100,1,'%']
]
export function recipe(v){
 const p={...(flows.find(t=>v?.id===t.id)||flows[0])}
 for(const [k,,lo,hi] of dials)if(Number.isFinite(v?.[k]))p[k]=clamp(v[k],lo,hi)
 return p
}
export function flowSpec(state,id){
 const root=state.lyricFlow
 if(!root)return null
 const sections=(state.sections||[]).filter(p=>root.sections?.[p.id]).map(p=>[p.from,p.to,root.sections[p.id]])
 return {base:root.formats?.[id]||root.master,sections,take:state.lines?.[0]?.id==='take6b-0'}
}
function atSection(spec,f){
 return spec.sections.find(([a,b])=>f>=a&&f<b)?.[2]||spec.base
}
function adjustType(strip,spec){
 let saved=0
 const shifts=new Map()
 for(const r of strip.rows){
  const p=recipe(atSection(spec,r.start)),q=r.q
  const amount=smooth((r.l.text.trim().length*24/(r.end-r.start)-8)/8)
  const zoom=1-(100-p.scale)*amount/100,tracking=p.tracking*amount*q.scale
  if(zoom<1||tracking){
   const old=q.at.slice(),len=q.chars.length+q.at.length-1,first=q.chars[0].k
   const delta=q.width-(q.width-tracking*(len-1))*zoom
   const words=[]
   q.chars.forEach((c,i)=>{
    const j=c.k-first
    c.x=(c.x-(i+j-(len-1)*.5)*tracking)*zoom
    c.enter*=zoom;c.leave*=zoom
    const w=words[j]??={a:c.x-.5*c.width*q.scale*zoom}
    w.b=c.x+.5*c.width*q.scale*zoom
   })
   r.x-=delta*.5
   q.width-=delta;q.leading-=delta*.5;q.trailing-=delta*.5;q.scale*=zoom
   q.at=words.map(w=>(w.a+w.b)/2)
   shifts.set(r.index,{first,d:old.map((x,i)=>(q.at[i]??x)-x-saved-delta*.5)})
   saved+=delta
   r.x-=saved-delta
  }else{r.x-=saved;shifts.set(r.index,{shift:-saved})}
 }
 for(const a of strip.anchors){
  const v=shifts.get(a.index);a.x+=v.shift??(v.d[a.word-v.first]||0)
 }
 return saved
}
// Solve on half frames. The recorded master retains the study's phrase windows.
// Other songs use the same envelope constraints on their own vocal sections.
function solve(strip,s,degree,spec,saved){
 const endFrame=strip.finish,room=s.zone*degree,step=2
 const begin=Math.floor(strip.begin*step)/step
 const end=Math.ceil((endFrame-begin)*step),seconds=step*24
 const list=[{f:0,x:strip.path.at(strip.begin),room:0}]
 for(const p of strip.anchors){
  const f=Math.round((p.f-begin)*step)/step
  if(f>list.at(-1).f&&f<end/step)list.push({f,x:p.x,room})
 }
 list.push({f:end/step,x:strip.path.at(endFrame)-saved,room:0})
 const n=end+1,arr=()=>new Float64Array(n)
 const lower=arr().fill(-Infinity),upper=arr().fill(Infinity),goal=arr(),velocity=arr()
 const ease=s.ease/100
 // Tightest feasible speed in each verse, with sufficient runway before and
 // after each entrance. Extend the analysis beyond both section boundaries.
 const length=Math.ceil(end/seconds)
 const breaks=spec.take&&length<=300?[0,16,55,84,121,148,178,300]:Array.from({length:Math.ceil(length/25)+1},(_,k)=>25*k)
 for(let k=1;k<breaks.length;k++){
  const start=breaks[k-1],stop=breaks[k]
  const local=list.filter(p=>p.f>=(start-5)*24&&p.f<=(stop+5)*24)
  let peak=160
  for(let j=1;j<local.length;j++){
   const b=local[j]
   for(let i=0;i<j;i++){
    const a=local[i]
    peak=Math.max(peak,(b.x-a.x-b.room-a.room)*24/(b.f-a.f))
   }
  }
  velocity.fill((peak+1+175*(1-ease)**2)/seconds,start*seconds,stop*seconds)
 }
 let j=0
 for(let i=0;i<=end;i++){
  const f=i/step
  if(f===list[j+1].f)j++
  const a=list[j],b=list[j+1]
  if(f===a.f){lower[i]=a.x-a.room;upper[i]=a.x+a.room}
  const t=b?(f-a.f)/(b.f-a.f):0
  const x=b?a.x+(b.x-a.x)*t:a.x
  const shoulder=b?smooth((b.f-a.f-7)/25):0
  // Linger across a gap, then recover before the next pickup.
  const recovery=s.rest/100*shoulder*(smooth((t-.2)/.6)-.5)
  goal[i]=x+room*recovery
 }
 // Look ahead and hold use real time windows of the unadjusted delivery.
 const prefix=arr()
 for(let i=1;i<=end;i++)prefix[i]=prefix[i-1]+goal[i]
 for(let i=0;i<=end;i++){
  const l=Math.max(0,i-Math.round(s.hold*seconds)),r=Math.min(end,i+Math.round(s.ahead*seconds))
  const lead=r>i?(prefix[r]-prefix[i])/(r-i)-goal[i]:0
  const trail=l<i?goal[i]-(prefix[i]-prefix[l])/(i-l):0
  goal[i]+=.58*lead-.83*trail
 }
 // Compute all positions from which future and past word windows remain
 // reachable. The two envelopes are monotone. Their average is feasible.
 for(let i=end-1;i>=0;i--){
  lower[i]=Math.max(lower[i],lower[i+1]-velocity[i+1]);upper[i]=Math.min(upper[i],upper[i+1])
 }
 for(let i=1;i<=end;i++){
  lower[i]=Math.max(lower[i],lower[i-1]);upper[i]=Math.min(upper[i],upper[i-1]+velocity[i])
 }
 const tmp=arr()
 function blur(a,w){
  const half=Math.max(1,Math.round(w*seconds))
  let sum=0
  for(let i=-half;i<=half;i++)sum+=a[Math.max(0,i)]
  for(let i=0;i<=end;i++){
   tmp[i]=sum/(2*half+1)
   sum+=a[Math.min(end,i+half+1)]-a[Math.max(0,i-half)]
  }
  a.set(tmp)
 }
 const x=arr()
 blur(goal,.08+ease*.73)
 for(let i=0;i<=end;i++){
  const mid=(lower[i]+upper[i])*.5
  const lead=clamp((s.ahead*.28-s.hold*.45),-.48,.48)
  const preferred=mid+lead*(upper[i]-lower[i])
  const u=.70*ease**3
  x[i]=clamp(goal[i]*(1-u)+preferred*u,lower[i],upper[i])
 }
 for(let k=0;k<3;k++){
  blur(x,.05+ease*ease*(1.05-.26*k))
  for(let i=0;i<=end;i++)x[i]=clamp(x[i],lower[i],upper[i])
 }
 for(let i=1;i<=end;i++)x[i]=clamp(x[i],x[i-1],x[i-1]+velocity[i])
 // Round the corners of the feasible speed envelope, then project any
 // outlying anchor back with a smooth, localized correction. Never reverse.
 const spread=.22+.36*ease
 blur(x,spread);blur(x,spread*.76)
 const reach=Math.round(seconds*spread*2.1),kernel=new Float64Array(reach*2+1)
 for(let i=-reach;i<=reach;i++)kernel[i+reach]=smooth(1-Math.abs(i)/reach)
 for(let k=0;k<14;k++){
  let err=0
  for(let j=0;j<list.length;j++){
   const p=list[k%2?list.length-j-1:j],i=p.f*step
   const diff=clamp(x[i],p.x-p.room,p.x+p.room)-x[i]
   if(Math.abs(diff)<.00001)continue
   err=Math.max(err,Math.abs(diff))
   for(let z=Math.max(0,i-reach);z<=Math.min(end,i+reach);z++)x[z]+=diff*kernel[z-i+reach]
  }
  if(err<.0001)break
 }
 for(let i=1;i<=end;i++)x[i]=Math.max(x[i-1],x[i])
 for(let p of list){const i=p.f*step;x[i]=clamp(x[i],p.x-p.room,p.x+p.room)}
 for(let i=end-1;i>=0;i--)x[i]=Math.min(x[i+1],x[i])
 for(let p of list){const i=p.f*step;x[i]=clamp(x[i],p.x-p.room,p.x+p.room)}
 for(let i=1;i<=end;i++)x[i]=Math.max(x[i-1],x[i])
 function at(f){
  const h=clamp((f-begin)*step,0,end),i=Math.floor(h)
  return x[i]+(h-i)*(x[Math.min(end,i+1)]-x[i])
 }
 return {at,x,begin}
}
export function planFlow(strip,gate,spec){
 if(!strip||!spec||strip.finish-strip.begin<2||strip.finish-strip.begin>24*7200)return strip
 const degree=gate/90,saved=adjustType(strip,spec)
 const main=solve(strip,recipe(spec.base),degree,spec,saved)
 // Crossfade the curves in position space, clamped to forward travel. Every
 // alternative uses the same physical strip, even with section type overrides.
 if(spec.sections.length){
  const {x,begin}=main
  const shared=x.slice()
  for(const [a,b,v] of spec.sections){
   if(b<=begin||a>=strip.finish||a>=b)continue
   const alt=solve(strip,recipe(v),degree,spec,saved).x
   for(let i=Math.max(0,Math.floor((a-begin-16)*2));i<Math.min(x.length,(b-begin+16)*2);i++){
    const f=i/2+begin,w=smooth(.5+Math.min(f-a,b-f)/32)
    x[i]+=(alt[i]-shared[i])*w
   }
  }
  for(let i=1;i<x.length;i++)x[i]=Math.max(x[i-1],x[i])
 }
 strip.path=main
 return strip
}
export function difficult(lines,strip,gate=552){
 const rows=[],map=new Map()
 if(strip)for(const a of strip.anchors){
  const diff=(a.x-strip.path.at(a.f))/gate
  const s=map.get(a.index)||{early:0,late:0}
  s.late=Math.max(s.late,diff);s.early=Math.max(s.early,-diff)
  map.set(a.index,s)
 }
 for(const [i,l] of lines.entries()){
  const secs=Math.max(1,l.end-l.frame)/24,why=[],w=l.text.trim().split(/\s+/)
  const risk=map.get(i)
  if(l.text.length/secs>17||w.length/secs>3.2)why.push('Dense phrasing')
  if(secs<.65)why.push('Short reading time')
  if(lines[i+1]?.frame<l.end)why.push('Overlapping lines')
  let peak=0,acc=0
  if(strip&&risk){
   const at=strip.path.at
   for(let f=l.frame;f<l.end;f+=2){
    peak=Math.max(peak,(at(f+1)-at(f))*24*90/gate)
    acc=Math.max(acc,Math.abs(at(f+3)-2*at(f)+at(f-3))*64*90/gate)
   }
   if(peak>60)why.push('Fast travel')
   if(acc>55)why.push('Sharp speed change')
   if(risk.late>.59)why.push('Late entrance')
   if(risk.early>.59)why.push('Early exit')
   if(peak>55&&lines[i+1]?.frame-l.end<3&&w.length/secs>3)why.push('Little recovery time')
  }
  if(why.length)rows.push({i,why,peak})
 }
 return rows
}

// Reading pressure is sampled at the cue, never integrated over playback.
// Only the visual envelope may occupy an unused gap. Vocal anchors stay fixed.
export function phrasePace(spec,lines,index,f,range){
 const line=lines[index]
 if(!spec||!line||f<line.frame||range&&(f<range[0]||f>=range[1]||line.end<=range[0]))return null
 const p=recipe(atSection(spec,line.frame)),span=Math.max(1,line.end-line.frame)
 const density=smooth((line.text.trim().length*24/span-7)/14)
 const near=lines[index+1],gap=(near?.frame??Infinity)-line.end
 const lead=near?smooth(1-Math.max(0,gap)/(1+p.ahead*24)):0
 const pressure=p.id==='steady'?0:density*.35+lead*p.ahead*.16
 const rate=clamp(1.42-p.ease*.005-p.zone*.004-p.hold*.2+pressure,.57,1.72)
 const tail=line.locked||p.id==='steady'&&p.hold===0?0:Math.min(20,Math.max(0,gap),Math.round(24*p.hold*(.45+.55*density)+p.rest*.06*density))
 return {line:f<line.end+tail?line:null,rate,tail,tracking:p.tracking*density,scale:1-(100-p.scale)*density/100}
}
