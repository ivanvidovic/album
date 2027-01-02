// A single toggle doubles as the anchor for its settings and status label.
// Records runs in an embedded document. Measure in the parent viewport.
export function anchorTo(node,button,compact=false){
 const doc=button.ownerDocument,frame=doc.defaultView.frameElement
 let home
 const place=()=>{
  const b=button.getBoundingClientRect(),r=frame?.getBoundingClientRect()
  const x=b.left+(r?.left||0),y=b.top+(r?.top||0)
  const top=y-16,bottom=innerHeight-y-b.height-16
  const above=top>=bottom||compact&&top>44
  const available=above?top:bottom
  if(!compact)node.style.maxHeight=Math.min(670,Math.max(Math.min(innerHeight-20,245),available))+'px'
  const w=node.offsetWidth,h=node.offsetHeight
  const clamp=(v,max)=>Math.max(8,Math.min(max-8,v))
  const left=compact?x+(b.width-w)/2:x+b.width/2>innerWidth/2?x+b.width-w:x
  if(!home||home.x!==x||home.y!==y)home={x,y,left,top:above?y-h-7:y+b.height+7}
  node.style.left=clamp(home.left,innerWidth-w)+'px'
  node.style.top=clamp(home.top,innerHeight-h)+'px'
 }
 const observer=new ResizeObserver(place)
 observer.observe(node);observer.observe(button)
 window.addEventListener('resize',place)
 const scroll=e=>{if(!node.contains(e.target))place()}
 doc.addEventListener('scroll',scroll,true)
 place()
 return ()=>{observer.disconnect();window.removeEventListener('resize',place);doc.removeEventListener('scroll',scroll,true)}
}
export function configureButton(button,{toggle,open,hint}){
 let timer,x,y,held=false
 const clear=()=>clearTimeout(timer)
 button.title=hint;button.setAttribute('aria-label',hint)
 button.setAttribute('aria-haspopup','dialog')
 button.addEventListener('pointerdown',e=>{
  clear();held=false
  if(e.button!==0||!e.isPrimary)return
  x=e.clientX;y=e.clientY
  timer=setTimeout(()=>{held=true;open(button)},420)
 })
 button.addEventListener('pointermove',e=>{if(e.buttons&&Math.hypot(x-e.clientX,y-e.clientY)>9){held=true;clear()}})
 for(const name of ['pointerup','pointerleave','pointercancel'])button.addEventListener(name,clear)
 button.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();clear();if(!held)open(button);held=true})
 button.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'||e.key==='ContextMenu'||e.shiftKey&&e.key==='F10'){
   e.preventDefault();e.stopPropagation();open(button)
  }
 })
 button.addEventListener('click',e=>{clear();if(!held||!e.detail)toggle(button,e);held=false})
}
