// Geometry belongs to the existing two buttons. Their shared face is the
// only thing that travels. Reversals use the same animation and time axis.
export function recordsSwitch(rail){
 const [browse,player]=rail.querySelectorAll('button')
 const plate=document.createElement('span'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 plate.className='viewFace';plate.setAttribute('aria-hidden','true');rail.prepend(plate)
 let left=browse.ariaPressed==='true',motion,at=''
 function measure(){
  const box=rail.getBoundingClientRect(),a=browse.getBoundingClientRect(),b=player.getBoundingClientRect()
  const x=a.left-box.left,y=b.left-box.left,w=a.width,h=b.width
  const key=[x,y,w,h].join()
  if(!w||!h||key===at)return
  at=key
  const moving=motion?.playState==='running',position=motion?.currentTime
  motion?.cancel()
  plate.style.width=w+'px'
  const point=(t,stretch)=>{
   const width=w+(h-w)*t,start=x+(y-x)*t
   return {transform:'translateX('+(start-width*stretch/2)+'px) scaleX('+width*(1+stretch)/w+')'}
  }
  const frames=Array.from({length:25},(_,i)=>{
   const t=i/24,s=t*t*(3-2*t)
   return point(s,.043*Math.sin(Math.PI*t)**2-.014*Math.sin(2*Math.PI*t)**2)
  })
  motion=plate.animate(frames,{duration:240,fill:'both'})
  motion.pause()
  if(moving&&position>0&&position<240&&!reduce.matches){
   motion.currentTime=position;motion.playbackRate=left?-1:1;motion.play()
  }else motion.currentTime=left?0:240
 }
 const observer=new ResizeObserver(measure)
 for(const b of [rail,browse,player])observer.observe(b)
 rail.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!reduce.matches)rail.style.setProperty('--lean',(left?1.5:-1.5)+'px')
 })
 function relax(){rail.style.removeProperty('--lean')}
 rail.addEventListener('pointerleave',relax)
 rail.addEventListener('pointercancel',relax)
 rail.addEventListener('click',e=>{if(e.target===rail)browse.click()})
 reduce.addEventListener('change',()=>{relax();if(motion){motion.pause();motion.currentTime=left?0:240}})
 measure()
 return isBrowse=>{
  if(left===isBrowse)return
  relax();left=isBrowse
  browse.setAttribute('aria-pressed',String(left))
  player.setAttribute('aria-pressed',String(!left))
  if(!motion)return
  if(reduce.matches||document.hidden||rail.inert||!document.body.classList.contains('records36')){
   motion.pause();motion.currentTime=left?0:240
   return
  }
  const endpoint=left?0:240
  if(Math.abs(motion.currentTime-endpoint)<.2){motion.pause();motion.currentTime=endpoint;return}
  motion.updatePlaybackRate(left?-1:1);motion.play()
 }
}
export function turnGlyph(n){
 const glyph=document.querySelector('#recRotate svg')
 if(!glyph||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 glyph.getAnimations().forEach(a=>a.cancel())
 glyph.animate([{transform:'rotate('+(-90*Math.sign(n))+'deg)'},{transform:'rotate(0deg)'}],
  {duration:275,easing:'cubic-bezier(.2,.68,.28,1)'})
}
