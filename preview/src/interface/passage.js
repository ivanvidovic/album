// Sleeve. All tracks sample one clock, including the tracks inside Records.
import {waveKey,glidePose} from './wave.js'
const mix=(a,b,t)=>a+(b-a)*t
const unit=t=>Math.min(1,Math.max(0,t))
export const travelDuration=1040,gridDuration=1400
export function travelCurve(t,a=0,b=1){
 const u=unit((t-a)/(b-a))
 return u*u*(3-2*u)+u*u*(1-u)*(1-u)*(.48*(2*u-1))
}
// Reusable tracks for the footer, regardless of which view it arrives from.
export function playerTracks(doc,sample){
 const add=(selector,inAt,endAt,distance,mask=false)=>{
  const node=doc.querySelector(selector)
  sample(node,t=>{
   const d=1-travelCurve(t,inAt,endAt)
   const key={translate:shift(0,distance*d)}
   if(mask)return glidePose(1-d,Number(selector==='#album'))
   return key
  })
 }
 add('footer',.32,.91,doc.querySelector('footer').offsetHeight+18)
 add('#song',.36,.82,0,true)
 add('#album',.529,1,0,true)
 add('footer .transport',.39,.84,26)
 add('footer .opts',.46,.93,21)
 add('#rail',.48,.96,11)
}
export const railProgress=t=>travelCurve(t*.68,.065,.68)
const ease=travelCurve
const cx=r=>r.left+r.width/2,cy=r=>r.top+r.height/2
const px=n=>n+'px'
const shift=(x,y)=>px(x)+' '+px(y)
const rect=node=>node.getBoundingClientRect()
// Both the first print and live renderer expose exactly the centered square.
// Extra backing pixels increase sampling density only, never the camera zoom.
export function sleeveTransform(aspect){
 return 'scale('+Math.max(1,aspect)+','+Math.max(1,1/aspect)+')'
}
export function mountSleeve(source){
 source.style.transformOrigin='50% 50%'
 source.style.transform=sleeveTransform(source.width/source.height)
}
export function copySleeve(ctx,src,w,h=w){
 const edge=Math.min(src.width,src.height)
 ctx.drawImage(src,(src.width-edge)/2,(src.height-edge)/2,edge,edge,0,0,w,h)
}
export function passage(frame,origin,finish,station,prepare){
 const doc=frame.contentDocument,el=id=>doc.getElementById(id),get=id=>document.getElementById(id)
 const jacket=el('jacket'),disc=el('disc'),editor=get('stage'),stage=el('stage')
 // Borrow the actual render surface. Leave its layout slot in the editor
 // so that zoom, hit testing and responsive sizing still have a reference.
 let slot,source,id,style
 function mount(){
  if(slot&&slot.isConnected)return
  source=origin();id=source.id;style=source.getAttribute('style')
  slot=document.createElement('div')
  slot.id=id;slot.width=source.width;slot.height=source.height
  slot.setAttribute('aria-hidden','true')
  source.replaceWith(slot);source.id='live37';source.removeAttribute('style')
  jacket.prepend(source);jacket.classList.add('live37')
  mountSleeve(source)
 }
 function release(){
  if(!slot)return
  slot.parentElement?.classList.remove('carrying34')
  jacket.classList.remove('live37')
  source.id=id
  if(style==null)source.removeAttribute('style');else source.setAttribute('style',style)
  if(slot.isConnected)slot.replaceWith(source);else source.remove()
  slot=source=null
 }
 let ms=travelDuration

 let p=0,goal=1,group=[],closed=false,active=false,stamp=null,samples=[],low=false
 const stop=()=>{for(const a of group)a.cancel();group=[]}
 function sample(node,fn,n=40){
  if(!node)return
  const a=node.animate(Array.from({length:n+1},(_,i)=>fn(i/n)),{duration:ms,fill:'both'})
  a.pause();a.currentTime=p*ms;group.push(a)
 }
 function layout(){
  stop()
  const side=document.querySelector('main>aside')
  side.style.removeProperty('--tray')
  if(getComputedStyle(side.parentElement).display==='grid'&&side.offsetWidth){
   side.style.setProperty('--tray',px(Math.max(0,innerHeight-rect(side).bottom)))
  }
  const from=rect(slot),to=rect(jacket),vinyl=rect(disc),crop=rect(editor)
  const turn=parseFloat(stage.style.getPropertyValue('--rot'))||0
  const angle=((turn%360+540)%360)-180,cos=Math.cos(angle*Math.PI/180),sin=Math.sin(angle*Math.PI/180)
  const w=Math.max(1,from.width),h=Math.max(1,from.height)
  // The cover grows under a moving crop. Reserve both endpoints (and the
  // small lift in between) before sampling any transforms, in either direction.
  prepare(from,to)
  const css=node=>doc.defaultView.getComputedStyle(node)
  const end=css(jacket).transform
  const project=(x,y)=>shift(x*cos+y*sin,y*cos-x*sin)
  const ratio=source.width/source.height
  mountSleeve(source)
  // Original Sleeve path. Keep the artwork uniformly scaled under its crop.
  function box(t){
   const r=ease(t,0,.87),bend=Math.sin(Math.PI*r),growth=1+.012*bend
   const width=mix(w,to.width,r)*growth,height=mix(h,to.height,r)*growth
   const x=mix(cx(from),cx(to),r),y=mix(cy(from),cy(to),r)-bend*Math.min(23,to.width*.04)
   const clip=[crop.top-from.top,from.right-crop.right,from.bottom-crop.bottom,crop.left-from.left]
    .map((d,i)=>100*Math.max(0,d)*(1-ease(t,0,.42))/(i%2?w:h)-12*ease(t,.42,.69)+'%')
   return {x,y,r,clip,width,height}
  }
  // The jacket itself is the crop. Compensate for its aspect change on
  // the artwork so the image never stretches on the way to the square.
  sample(jacket,t=>{
   const {x,y,r,clip,width,height}=box(t),k=ease(t,.21,.9)
   return {translate:project(x-cx(to),y-cy(to)),
    transform:end+' rotate('+angle*(r-1)+'deg) scale('+width/to.width+','+height/to.height+')',
    clipPath:'inset('+clip.join(' ')+')',
    boxShadow:'0 2px 4px rgb(0 0 0 / '+k*.10+'),0 14px 26px -10px rgb(0 0 0 / '+k*.28+')'}
  },60)
  sample(source,t=>{
   const {r,width,height}=box(t)
   const a=mix(w/h,ratio,r)
   return {transform:sleeveTransform(a*height/width)}
  },60)
  sample(jacket,t=>({'--binding':String(ease(t,.32,.88))}))
  // Scale after the disc's native translation so its center stays registered.
  const base=doc.defaultView.getComputedStyle(disc).transform
  sample(disc,t=>{
   const {x,y,width,height}=box(t),k=1-ease(t,.42,.985)
   const dx=(x-cx(vinyl))*k,dy=(y-cy(vinyl))*k
   const factor=mix(1,Math.min(1,Math.min(width,height)*.975/Math.max(1,vinyl.width)),k)
   return {translate:shift(dx*cos+dy*sin,dy*cos-dx*sin),transform:base+' scale('+factor+')',visibility:t<.42?'hidden':'visible'}
  },60)
  const slide=(node,x,y,b)=>sample(node,t=>({translate:shift(x*ease(t,0,b),y*ease(t,0,b))}))
  const bar=document.querySelector('.bar'),deck=get('deck'),panel=document.querySelector('main>aside')
  for(const item of bar.querySelectorAll('.signature,nav,#recLeft,#recRight')){
   const player=item.id.startsWith('rec')
   const distance=bar.offsetHeight+4
   sample(item,t=>{
    const v=player?1-ease(t,.29,.78):ease(t,.01,.41)
    return {translate:shift(0,(player?1:-1)*distance*v)}
   })
  }
  slide(deck,0,innerHeight-rect(deck).top+10,.60)
  const narrow=rect(panel).top>=crop.bottom-2
  const pr=rect(panel)
  const exit=narrow?innerHeight-pr.top+12:innerWidth-pr.left+12
  sample(panel,t=>{
   const offset=exit*railProgress(t/.68)
   return {translate:narrow?shift(0,offset):shift(offset,0)}
  })
  for(const node of editor.querySelectorAll('#viewportTools,#formats,.boardTitle,#scopeLine')){
   const b=rect(node);slide(node,0,node.id==='scopeLine'?crop.bottom-b.top+8:crop.top-b.bottom-8,.42)
  }
  const screens=get('screens'),zoom=rect(screens).width/Math.max(1,screens.offsetWidth)
  for(const other of screens.querySelectorAll(':scope > div')){
   if(other===slot.parentElement)continue
   const o=rect(other)
   if(!o.width)continue
   const right=cx(o)>cx(from),distance=right?innerWidth-o.left+32:-o.right-32
   sample(other,t=>{
    const u=ease(t,.012,right ? .67 : .685)
    return {translate:shift(distance*u/Math.max(.01,zoom),0),scale:String(1-.052*u)}
   })
  }
  sample(get('wave'),t=>waveKey(1-ease(t,0,.54)))
  playerTracks(doc,sample)
  if(stage.classList.contains('direct')){
   const grid=el('shelves').classList.contains('wall'),wall=rect(el('shelves'))
   for(const b of el('shelves').children){
    if(b.hidden||b.style.visibility==='hidden')continue
    const o=rect(b),dir=(cx(o)-innerWidth/2)*cos+(cy(o)-innerHeight/2)*sin
    if(grid){
     if(o.bottom<=wall.top||o.top>=wall.bottom||o.right<=wall.left||o.left>=wall.right){
      sample(b,()=>({opacity:0}),1);continue
     }
     const far=Math.min(1,Math.hypot(cx(o)-cx(to),cy(o)-cy(to))/Math.hypot(innerWidth,innerHeight))
     sample(b,t=>{
      const u=1-ease(t,.46,.79+far*.12),r=box(t)
      return {translate:project((r.x-cx(o))*u,(r.y-cy(o))*u),scale:String(mix(1,.94*Math.min(r.width,r.height)/o.width,u)),opacity:ease(t,.42,.5)}
     },32)
    }else{
     const distance=(dir<0?-1:1)*(stage.clientWidth+Math.max(o.width,o.height))*.62
     sample(b,t=>({translate:shift(distance*(1-ease(t,.32,1)),0)}),24)
    }
   }
   if(!grid){
    const b=el('browseStrip')
    const distance=stage.clientHeight-b.offsetTop+36
    sample(b,t=>({translate:shift(0,distance*(1-ease(t,.57,1)))}),24)
   }
  }

 }
 function begin(){
  const wall=stage.classList.contains('direct')&&el('shelves').classList.contains('wall')
  ms=matchMedia('(prefers-reduced-motion:reduce)').matches?1:wall?gridDuration:travelDuration
  active=true;frame.inert=true;stamp=null;samples=[];low=false
  mount();station(goal,true)
  frame.style.visibility='visible'
  document.body.classList.add('passing34');doc.body.classList.add('passing34')
  slot.parentElement.classList.add('carrying34')
  layout();requestAnimationFrame(move)
 }
 function move(now){
  const dt=stamp===null?0:now-stamp
  if(stamp!==null)samples.push(dt)
  stamp=now
  if(!low&&samples.length>=3)low=samples.slice(-8).filter(x=>x>22).length>=3
  p=unit(p+(goal?1:-1)*Math.min(65,dt)/ms)
  for(const a of group)a.currentTime=p*ms
  frame.contentWindow.sweepPosition?.(p)
  window.recordsBridge?.follow()
  if(p!==goal){requestAnimationFrame(move);return}
  active=false;stop();station(goal,false)
  const sorted=samples.slice().sort((a,b)=>a-b)
  window.lastPassage={direction:goal?'in':'out',duration:ms,frames:samples.length,median:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],adaptive:low}
  if(!goal)release()
  document.querySelector('main>aside').style.removeProperty('--tray')
  document.body.classList.remove('passing34');doc.body.classList.remove('passing34')
  if(goal){frame.inert=false;frame.focus();frame.contentWindow.refreshSleeve?.()}
  else{closed=true;removeEventListener('click',click,true);removeEventListener('resize',resized);removeEventListener('keydown',key,true);finish()}
 }
 function reverse(){
  if(closed)return
  goal=1-goal
  if(!active)begin();else station(goal,true)
 }
 function key(e){if(active&&e.key==='Escape'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();reverse()}}
 function resized(){if(active)layout()}
 addEventListener('keydown',key,true);addEventListener('resize',resized)
 function click(e){
  if(!active||e.target.closest('.bar'))return
  const r=rect(jacket)
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
   e.preventDefault();e.stopImmediatePropagation();reverse()
  }
 }
 addEventListener('click',click,true)
 return {begin,reverse,mount,release,get surface(){return source},get target(){return goal},get active(){return active},get progress(){return p},get adaptive(){return active&&low}}
}
