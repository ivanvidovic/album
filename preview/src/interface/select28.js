// Area selection works on visible tiles only. Plain clicks keep the native action.
export function area(root,selector,read,write,paint='',pair=i=>[i]){
 let anchor=0,skip=false
 const cells=()=>[...root.querySelectorAll(selector)]
 const range=i=>cells().map((_,j)=>j).filter(j=>j>=Math.min(i,anchor)&&j<=Math.max(i,anchor))
 root.tabIndex=0
 root.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea'))return
  if(e.key==='Escape'||(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='a'){
   e.stopPropagation();e.preventDefault();write(e.key==='Escape'?[]:cells().map((_,i)=>i))
  }
 },true)
 root.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return
  skip=false
  const list=cells(),i=list.indexOf(e.target.closest(selector)),brush=paint&&e.target.closest(paint),ctrl=e.ctrlKey||e.metaKey
  if(i>=0&&!brush&&!e.shiftKey&&!ctrl){anchor=i;return}
  if(i<0&&e.target!==root)return
  e.stopPropagation();e.preventDefault();root.focus({preventScroll:true})
  const base=new Set(read()),on=!base.has(i),x=e.clientX,y=e.clientY
  let result=new Set(base),box,prev=[x,y]
  const mark=k=>pair(k).forEach(j=>on?result.add(j):result.delete(j))
  if(i>=0){if(e.shiftKey)range(i).forEach(j=>pair(j).forEach(v=>result.add(v)));else{mark(i);anchor=i}}
  else if(!ctrl)result.clear()
  const show=()=>list.forEach((el,j)=>el.classList.toggle('swept28',result.has(j)))
  show()
  const move=v=>{
   if(v.pointerId!==e.pointerId)return
   const a=v.clientX,b=v.clientY
   if(i<0){
    if(!box){box=document.createElement('div');box.className='rect28';document.body.append(box)}
    const l=Math.min(x,a),t=Math.min(y,b),r=Math.max(x,a),d=Math.max(y,b)
    Object.assign(box.style,{left:l+'px',top:t+'px',width:r-l+'px',height:d-t+'px'})
    result=new Set(ctrl?base:[])
    list.forEach((el,j)=>{const q=el.getBoundingClientRect();if(q.left<r&&q.right>l&&q.top<d&&q.bottom>t)pair(j).forEach(n=>result.add(n))})
   }else if(!e.shiftKey){
    const n=Math.ceil(Math.hypot(a-prev[0],b-prev[1])/8)||1
    for(let k=1;k<=n;k++){
     const j=list.indexOf(document.elementFromPoint(prev[0]+(a-prev[0])*k/n,prev[1]+(b-prev[1])*k/n)?.closest(selector))
     if(j>=0)mark(j)
    }
    prev=[a,b]
   }
   show()
  }
  const end=v=>{
   if(v.pointerId!==e.pointerId)return
   for(const k of ['pointerup','pointercancel'])window.removeEventListener(k,end,true)
   window.removeEventListener('pointermove',move,true);box?.remove()
   list.forEach(el=>el.classList.remove('swept28'))
   skip=true;if(v.type==='pointerup')write([...result].sort((a,b)=>a-b))
  }
  window.addEventListener('pointermove',move,true)
  for(const k of ['pointerup','pointercancel'])window.addEventListener(k,end,true)
 },true)
 root.addEventListener('click',e=>{if(skip&&e.detail){skip=false;e.stopImmediatePropagation();e.preventDefault()}},true)
}
