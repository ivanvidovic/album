// Player Study 05, Tide. Time is normalized to the length of the visual change.
// Integrate in fixed steps so an irregular presentation rate cannot change the springs.
import {createBand,heldPalette} from './threads.js'
const limit=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
const ease=t=>{t=limit(t);return t*t*(3-2*t)}
const duration=2200,swipeInfluence=150
const impulse=150,elasticity=150,recovery=0,ribbonLag=150

function phaseFor(i,n,out){
 const x=i/n,group=Math.sin(x*47+Math.sin(x*17)*1.8)
 const swell=Math.sin(x*Math.PI*6-.8)
 const lean=(Math.floor(i/11)%2?1:-1)*(.78+.22*swell)
 const way=.17*x+.83*ease(x)
 const offset=.128*(.5+.42*lean+.08*swell)
 // At 100% overlap there is no delay between the two fronts.
 return {at:(out?.337:.4)*way+offset,group,alternate:lean,rate:.94+.14*swell,stroke:1.46}
}
export function tideFlow(out,push=1,carry=null){
 const strength=.67*impulse*.01*push,friction=limit(.79+(76-elasticity)*.004,.32,1.04)
 const follow=.090*ribbonLag*.01,speed=31,echo=.12
 let nodes=[],frame=0
 function seed(n){
  frame=0
  const base=out?1:0
  nodes=Array.from({length:n},(_,i)=>{
   const x=i/n,phase=phaseFor(i,n,out)
   const prev=carry?.length===n?carry[i]:null,start=prev?.y??base
   return {...phase,x,start,y:start,height:start,r:prev?.r??base,v:0,vr:0,dx:0,rx:0,ry:0,mid:0,tip:0,factor:1,amp:.65}
  })
 }
 const state={t:0,get nodes(){return nodes},bar(j,n,amp){
   if(n!==nodes.length)seed(n)
   const b=nodes[j];b.amp=amp
   if(!j)advance(state.t)
   return b
 }}
 function advance(t){
  const dt=1/180
  while(frame+dt<=t){
   frame+=dt
   for(let i=0;i<nodes.length;i++){
    const b=nodes[i],u=frame-b.at-(b.amp-.35)*.03
    if(u<-.075)continue
    const freq=speed*b.rate*(.81+recovery*.0026)*(1.09-.16*b.amp)
    const pull=Math.sin(Math.PI*limit((u+.073)/.076))
    const target=out?b.start*(1-ease(u/(.113*b.stroke))+pull*.16*strength):b.start+(1-b.start)*ease(u/(.095*b.stroke))
    const diff=(nodes[i-1]?.height??b.height)+(nodes[i+1]?.height??b.height)-2*b.height
    b.v+=dt*(freq*freq*(target-b.height+.11*diff)-2*freq*friction*b.v)
    b.height+=b.v*dt
    const ribbonTarget=out?b.start*(1-ease((u-follow)/(.085*b.stroke))):b.start+(1-b.start)*ease((u-follow)/(.096*b.stroke))
    b.vr+=dt*(freq*freq*(ribbonTarget-b.r)-2*freq*.69*b.vr)
    b.r+=b.vr*dt
   }
  }
  state.done=out;const settle=ease((t-.83)/.17)
  for(const b of nodes){
   const u=t-b.at
   const pulse=u<0?0:Math.sin(u*39+b.x*7)*Math.exp(-u*7)*echo
   const force=(b.v*.058+pulse)*strength*b.alternate*(1-settle)
   if(out&&b.height<=.008)b.gone=true
   b.y=b.gone?0:limit(b.height*(1-settle)+(out?0:settle),0,1.33)
   if(b.y>.008)state.done=false; b.dx=force*(-5.7+1.3*b.group)
   b.mid=-3*force
   b.tip=force*(5+10*b.amp)
   b.rx=b.dx*.73
   b.ry=force*(1.25+1.55*b.group)
  }
 }
 return state
}

// The Player owns the frame loop. Retain only the outgoing envelope inputs,
// never a reference to its audio buffer, project renderer or live canvas.
export function createTide(layer,head){
 let run=null,oldBand=null
 function capture(clock,song,style){
  if(!clock.peaks?.length||!song)return null
  const {peaks,duration,frames,time}=clock
  return {clock:{peaks,duration,frames},song:{lines:song.lines,settings:{lyricMode:song.settings.lyricMode}},style:heldPalette(style),time}
 }
 function stop(){
  if(!run)return false
  run=null;layer.hidden=true;head.style.removeProperty('opacity')
  oldBand=null
  return true
 }
 function begin(previous,swipe=0,theme=false,styled=true){
  const prior=run?.theme&&theme?run:null
  stop()
  if(!previous)return
  if(!previous.style.styled&&!styled&&!theme){
   // A broad crest passes from left to right through both envelopes.
   const envelope=out=>({tip:0,mid:0,dx:0,bar(j,n){
    const x=j/Math.max(1,n-1),local=this.t-.49*x
    const u=limit((local-(out?0:.145))/(out?.34:.365))
    this.y=(out?1-ease(u):ease(u))*(1+.045*Math.sin(Math.PI*u))
    return this
   }})
   run={previous,plain:true,start:null,length:600,incoming:envelope(false),out:envelope(true)}
   return
  }
  const boost=limit(Math.abs(swipe)*swipeInfluence*.006,0,.78)
  run={previous,theme,start:null,length:duration/(1+.32*boost),
   incoming:tideFlow(false,1+boost,prior?.out.nodes),out:tideFlow(true,1+boost,prior?.incoming.nodes)}
 }
 function step(now,canvas,w,h,dark,color,at,position){
  const r=run
  // A texture upload or decode must not consume the entire reveal while
  // no bars are presented. Audio and the playhead keep their own clock.
  r.elapsed=(r.elapsed||0)+limit(now-(r.last??now),0,64)
  r.last=now
  const t=limit(r.elapsed/r.length)
  if(t>=1){stop();return 1}
  r.incoming.t=t
  if(r.plain){
   r.out.done=t>=.83
   head.style.opacity=ease((t-.49*position-.145)/.365)
  }else if(!r.theme)head.style.opacity=ease((t-position*.57)/.2)
  if(!r.out.done){
   const {clock,song,style,time}=r.previous
   if(layer.width!==canvas.width||layer.height!==canvas.height){
    layer.width=canvas.width;layer.height=canvas.height
   }
   layer.hidden=false
   const g=layer.getContext('2d')
   g.setTransform(layer.width/w,0,0,layer.height/h,0,0)
   r.out.t=t
   oldBand??=createBand()
   oldBand.render(g,w,h,clock,song,style,dark,color,r.out,-1,null,null,true,r.theme?at:time)
  }else if(!layer.hidden){
   layer.hidden=true;oldBand=null;r.previous=null
  }
  return r.incoming
 }
 return {capture,begin,step,stop,get active(){return run!==null}}
}
