// Display-only motion. The transport owns the destination, including snapped frames.
const {min,max,abs,exp,ceil,floor}=Math
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const mix=(a,b,t)=>a+(b-a)*t
export const controls={
 weight:[44,0,100,'Weight','%'],follow:[81,0,160,'Follow Time',' ms'],damping:[86,0,100,'Damping','%'],
 lag:[48,0,80,'Max Lag',' px'],releaseTime:[155,0,400,'Release Time',' ms'],speedEffect:[100,0,100,'Speed Effect','%'],
 barMotion:[75,0,150,'Bar Motion','%'],resinPull:[25,0,48,'Resin Pull',' px'],drift:[.5,0,2,'Vertical Drift',' px',.1],
 pull:[25,0,48,'Center Pull',' px'],offset:[-65,-200,200,'Ribbon Offset',' ms'],
 tension:[36,6,95,'Tension Spread',' px'],falloff:[22,4,90,'Anchor Falloff',' px'],
 recovery:[36,0,100,'Elastic Recovery','%'],sensitivity:[40,0,100,'Island Sensitivity','%'],
 influence:[100,0,100,'Center Influence','%'],tipLag:[61,15,180,'Tip Lag',' ms'],rebound:[51,0,100,'Rebound','%'],
 inertia:[0,0,100,'Height Inertia','%'],neighbor:[0,0,100,'Neighbor Pull','%']
}
export const defaults=Object.fromEntries(Object.entries(controls).map(([k,a])=>[k,a[0]]))
export const responses=[
 ['Rooted',100,61,51,0,0],['Elastic',100,52,88,15,10],['Current',100,44,56,20,100],
 ['Fronds',100,70,55,100,24],['Suspension',100,139,33,18,5],['Hybrid',72,58,55,44,28]
]
export const feels=[['Direct',0,0,100,0,0,0],['Silk',12,17,95,9,45,35],['Tape',30,40,90,20,80,65],['Fader',55,42,98,28,115,24],['Viscous',44,81,86,48,155,100],['Flywheel',92,99,43,65,245,48]]
export const surfaces=[['Membrane',36,36],['Gelatin',29,76],['Filament',20,24]]
export function readMotion(src){
 const result={...defaults}
 for(const [k,[,lo,hi]] of Object.entries(controls))if(Number.isFinite(src[k]))result[k]=clamp(src[k],lo,hi)
 return result
}

export function playhead(){
 let x=0,to=0,last=0,speed=0,v=0,t=0,width=1,profile,tail=null,active=false
 function begin(at,w,style){
  active=true;tail=null;x=last=to=at;v=speed=0;width=max(w,1);t=performance.now()
  profile=style?.styled&&!matchMedia('(prefers-reduced-motion: reduce)').matches?style:null
 }
 function sample(now=performance.now()){
  if(!active||!profile?.lag||!profile.follow)return x=to
  const dt=clamp(now-t,.1,60);t=now
  speed=mix(speed,abs(to-last)*width*1000/dt,1-exp(-dt/32))
  const f=profile,limit=f.lag/width
  const response=mix(1,.38+1.56*speed/(speed+470),f.speedEffect*.01)
  const omega=min(365,2000/(f.follow*(.47+f.weight*.0175)*response))
  const count=ceil(dt/3),step=dt*.001/count,d=omega*step
  for(let j=1;j<=count;j++){
   const target=mix(last,to,j/count),gap=target-x
   v=(v+step*omega*omega*gap)/(1+2*(.46+.0062*f.damping)*d+d*d)
   let y=x+v*step
   if(gap*(target-y)<=0){v=0;y=target}
   const z=clamp(y,max(0,target-limit),min(1,target+limit))
   if(z!==y)v=(z-x)/step
   x=z
  }
  last=to
  if(abs(x-to)*width<.01&&abs(v)*width<.5){x=to;v=0}
  return x
 }
 function end(at){
  if(!active)return
  active=false
  const length=profile?.releaseTime,dist=at-x
  if(length&&profile.lag&&profile.follow&&abs(dist)*width>.02)
   tail={at,dist,length,start:performance.now(),slope:clamp(v*length*.001/dist,0,2.9)}
 }
 function display(at){
  if(active)return x
  if(!tail)return at
  const {start,length,dist,slope}=tail,u=clamp((performance.now()-start)/length)
  if(u>=1||abs(at-tail.at)>.08){tail=null;return at}
  return clamp(at-dist*(1-u)*(1-u)*(1+(2-slope)*u))
 }
 return {begin,move(at){to=clamp(at);if(!profile)x=to},sample,end,display,cancel(){active=false;tail=null},get pending(){return active&&to!==x},get settling(){return !!tail},get direct(){return !profile}}
}

// Detect gaps once per decoded peak array and sensitivity, independently of zoom.
// Peaks are normalized with exponent .62. Preserve quiet material unless it
// remains below the chosen floor for a sustained interval.
const analysis=new WeakMap()
export function soundRegions(peaks,duration,sensitivity){
 const key=duration+':'+sensitivity
 if(analysis.get(peaks)?.key===key)return analysis.get(peaks).regions
 const n=peaks.length,regions=[],threshold=.046*(sensitivity/100)**2
 const hold=max(1,ceil(n*(.22-.16*sensitivity/100)/max(.001,duration)))
 let start=-1,gap=-1
 for(let i=0;i<n;i++){
  if(peaks[i]>threshold){
   if(start<0)start=i
   gap=-1
  }else if(start>=0){
   if(gap<0)gap=i
   if(i-gap+1>=hold){regions.push([start/n,gap/n]);start=gap=-1}
  }
 }
 if(start>=0)regions.push([start/n,gap<0?1:gap/n])
 analysis.set(peaks,{key,regions})
 return regions
}

// Each island owns two pinned ends and one continuous pressure field.
// Only the disturbed part is integrated. Samples between islands have no links.
export function resinField(data,width,height,clock,cfg){
 const n=data.length,pitch=width/n
 const regions=soundRegions(clock.peaks,clock.duration,cfg.sensitivity)
 const nodes=Array(n)
 let lo=n,hi=-1,tick=0,elapsed=0,rest=0,previous=0,aim=0,lastTime=-1
 for(const [start,end] of regions){
  const l=max(0,ceil(start*n-.5)),r=min(n-1,ceil(end*n-.5)-1)
  if(l>r)continue
  const group={l,r,start,end}
  const short=clamp((r-l)*pitch/115,.24,1)
  for(let i=l;i<=r;i++){
   const u=clamp(min(i-l,r-i)*pitch/cfg.falloff)
   let mean=0
   for(let j=-2;j<=2;j++)mean+=data[clamp(i+j,l,r)].amp*(3-abs(j))
   nodes[i]={group,edge:u*u*(3-2*u)*short,size:clamp((.28*data[i].amp+.72*mean/9)/.84),
    a:0,b:0,v:0,k:0,r:0,rv:0,dx:0,rx:0,ry:0,tip:0,mid:0,hinge:0,hv:0,end:0,ev:0,tail:new Float32Array(32)}
  }
 }
 const layer=cfg.layer,inf=cfg.influence*.01,level=cfg.barMotion/100
 const coupling=[4200,1950,800][layer]+inf*(cfg.neighbor*.01)**2*39500
 const stiffness=[150,183,128][layer],drag=30-.24*cfg.recovery
 const delay=abs(cfg.offset)*.12,ratio=1.02-.0087*cfg.rebound
 // Tip stiffness and damping only depend on this bar's size and the
 // chosen response. Compute once instead of at every simulation substep.
 const bend=level/.75,tipMix=[.42,.69,.045][layer],midMix=[.82,.96,.22][layer]
 const hingeDamping=2*(.36+.64*ratio)
 for(const b of nodes)if(b)b.omega=1/max(.013,cfg.tipLag*.001*mix(1,.26+1.85*b.size*b.size,cfg.inertia*.01))
 const radius=clamp(width*.035,14,24),spread=cfg.tension
 function order(field){
  const bound=pitch*.365
  for(let i=lo;i<=hi;i++)if(nodes[i]?.edge)nodes[i][field]=max(nodes[i][field],nodes[i-1][field]-bound)
  for(let i=hi;i>=lo;i--)if(nodes[i]?.edge)nodes[i][field]=min(nodes[i][field],nodes[i+1][field]+bound)
 }
 function orderCenter(){
  const bound=pitch*.365
  for(let i=lo;i<=hi;i++){
   const b=nodes[i];if(!b?.edge)continue
   const left=nodes[i-1]
   b.dx=max(b.dx,left.dx-bound);b.rx=max(b.rx,left.rx-bound)
  }
  for(let i=hi;i>=lo;i--){
   const b=nodes[i];if(!b?.edge)continue
   const right=nodes[i+1]
   b.dx=min(b.dx,right.dx+bound);b.rx=min(b.rx,right.rx+bound)
  }
 }
 function impulse(old,next,dt){
  const dx=(next-old)*width
  if(abs(dx)<.00001)return
  const x=(next+old)*.5,range=(3*max(radius,spread)+abs(dx)*.5)/width
  const a=max(0,floor((x-range)*n)),b=min(n-1,ceil((x+range)*n))
  for(let i=a;i<=b;i++){
   const p=nodes[i]
   if(!p?.edge)continue
   const left=max(min(old,next),p.group.start),right=min(max(old,next),p.group.end)
   if(right<=left)continue
   const dist=max(0,abs((data[i].x-x)*width)-abs(dx)*.5)
   if(inf<1){
    const shove=exp(-((dist/radius)**2))*clamp(dx/radius,-1,1)
    p.v=clamp(p.v+shove*level*(4.8+6.5*min(1,abs(dx)/(dt*1000))),-16,16)
   }
   const push=exp(-((dist/spread)**2))*clamp((right-left)*width/spread)*Math.sign(dx)
   p.rv=clamp(p.rv+push*11*(1-.7*p.r*Math.sign(dx)),-18,18)
   lo=min(lo,i);hi=max(hi,i)
  }
 }
 function step(dt){
  if(hi<lo)return
  if(lo>0&&abs(nodes[lo]?.r)>.00002)lo--
  if(hi<n-1&&abs(nodes[hi]?.r)>.00002)hi++
  for(let i=lo;i<=hi;i++){
   const b=nodes[i];if(!b?.edge)continue
   const l=nodes[i-1],r=nodes[i+1]
   if(inf<1){
    b.v+=dt*(840*(l.a+r.a-2*b.a)-b.a*270-14*b.v)
    b.k+=dt*((b.a-b.b)*265-b.k*15)
   }
   b.rv+=dt*((l.r+r.r-2*b.r)*coupling-stiffness*b.r-b.rv*drag)
  }
  elapsed+=dt
  const sample=elapsed>=1/120
  if(sample){elapsed-=1/120;tick=(tick+1)&31}
  const t=clamp(delay-elapsed*120,0,29),m=floor(t)
  let energy=0
  for(let i=lo;i<=hi;i++){
   const b=nodes[i];if(!b?.edge)continue
   if(inf<1){b.a=clamp(b.a+dt*b.v,-.76,.76);b.b=clamp(b.b+dt*b.k,-.77,.77)}
   b.r=clamp(b.r+dt*b.rv,-1,1)
   if(sample)b.tail[tick]=b.r
   const past=t<1?mix(b.r,b.tail[tick],t):mix(b.tail[(tick-m+1)&31],b.tail[(tick-m)&31],t-m)
   const line=(cfg.offset>0?past:b.r)*b.edge
   b.dx=(cfg.offset<0?past:b.r)*b.edge*cfg.pull;b.rx=line*cfg.resinPull;b.ry=line*cfg.drift
   energy=max(energy,abs(b.a),abs(b.b),abs(b.r),abs(past),abs(b.rv)*.05,abs(b.v)*.05,abs(b.k)*.05)
  }
  orderCenter()
  for(let i=lo;i<=hi;i++){
   const b=nodes[i];if(!b?.edge)continue
   const w=b.omega,fast=1.75*w
   b.hv+=dt*((b.dx-b.hinge)*fast*fast-fast*hingeDamping*b.hv)
   b.hinge+=dt*b.hv
   b.ev+=dt*((b.hinge-b.end)*w*w-2*w*ratio*b.ev)
   b.end+=dt*b.ev
   b.tip=mix(b.dx,b.end,bend)
   b.mid=mix(b.dx,b.hinge,bend)
   if(inf<1){
    const root=height*.42*b.edge
    b.tip=mix(root*(b.a*.38+b.b*.62)+b.dx*tipMix,b.tip,inf)
    b.mid=mix(root*b.a*.48+b.dx*midMix,b.mid,inf)
   }
   energy=max(energy,.04*abs(b.hinge),.04*abs(b.end),.0014*abs(b.hv),.0014*abs(b.ev))
  }
  rest=energy<.0006?rest+dt:0
  if(rest>.21){
   for(let i=lo;i<=hi;i++){
    const b=nodes[i];if(!b)continue
    b.a=b.v=b.b=b.k=b.r=b.rv=b.dx=b.rx=b.ry=b.mid=b.tip=b.hinge=b.hv=b.end=b.ev=0;b.tail.fill(0)
   }
   lo=n;hi=-1;rest=0
  }
 }
 function advance(now){
  if(lastTime<0)lastTime=now
  const dt=clamp(now-lastTime,0,.066);lastTime=now
  if(previous===aim&&hi<lo)return
  const count=max(1,ceil(dt/.003)),delta=max(.0001,dt/count)
  for(let i=1;i<=count;i++){
   impulse(mix(previous,aim,(i-1)/count),mix(previous,aim,i/count),delta)
   step(delta)
  }
  previous=aim
  order('mid');order('tip')
 }
 return {nodes,advance,get active(){return hi>=lo||aim!==previous},
  get bounds(){return hi>=lo?[lo*pitch,(hi+1)*pitch]:null},
  touch(x,kind,now){
   if(kind===1){previous=x;lastTime=now}
   aim=x
  }}
}
