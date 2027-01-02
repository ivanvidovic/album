// Shared geometry for search, coaching, validation, and timeline selection.
// All coordinates are read from the rendered content, never from a divider.
export function frameTarget(ring,el,group=false){
 const doc=el.ownerDocument,w=doc.defaultView
 const bounds=el.getBoundingClientRect()
 let {left,top,right,bottom}=bounds
 if(group&&el.matches('h3')){
  const style=w.getComputedStyle(el)
  top+=parseFloat(style.paddingTop)+parseFloat(style.borderTopWidth)
  for(let n=el.nextElementSibling;n&&!n.matches('h3,hr');n=n.nextElementSibling){
   const b=n.getBoundingClientRect()
   if(b.height)bottom=Math.max(bottom,b.bottom)
  }
 }
 const pad=group?10:el.closest('#deck')?5:6
 const rack=el.closest('.rack,#outputDock,#sheetContent,aside')?.getBoundingClientRect()
 const l=Math.max(2,rack?rack.left+1:0,left-pad),t=Math.max(2,rack?rack.top+1:0,top-pad)
 const r=Math.min(w.innerWidth-2,rack?rack.right-1:Infinity,right+pad),b=Math.min(w.innerHeight-2,rack?rack.bottom-1:Infinity,bottom+pad)
 ring.hidden=!bounds.width||!bounds.height||r<=l||b<=t
 ring.classList.add('attention23')
 Object.assign(ring.style,{left:l+'px',top:t+'px',width:Math.max(0,r-l)+'px',height:Math.max(0,b-t)+'px',borderRadius:group?'10px':'8px'})
}
let release
export function spotlight(target,{group=false,scroll=true}={}){
 if(!target?.isConnected)return
 release?.()
 const doc=target.ownerDocument,win=doc.defaultView
 const ring=doc.createElement('i')
 ring.setAttribute('aria-hidden','true')
 const el=group?target:target.closest('.dial,.inkRow,.localRow')||target
 const reduced=win.matchMedia('(prefers-reduced-motion:reduce)').matches
 if(scroll)(group&&el.matches('h3')?el.nextElementSibling||el:el).scrollIntoView({block:'center',inline:'nearest',behavior:reduced?'instant':'smooth'})
 ;(el.closest('dialog[open]')||doc.body).append(ring)
 let frame,timer
 function end(){clearTimeout(timer);cancelAnimationFrame(frame);ring.remove();if(release===end)release=null}
 release=end
 function align(){
  if(!el.isConnected||!doc.defaultView)return end()
  frameTarget(ring,el,group)
  frame=requestAnimationFrame(align)
 }
 align()
 if(!reduced)ring.animate([{opacity:0},{opacity:1,offset:.13},{opacity:1,offset:.7},{opacity:0}],{duration:2150,fill:'forwards'})
 timer=setTimeout(end,2200)
}
