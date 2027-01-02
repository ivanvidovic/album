// All inputs are CSS pixels in viewport coordinates. Avoid scrolling a page to fit a popup.
export function fitBox(x,y,w,h,r={left:0,top:0,right:innerWidth,bottom:innerHeight},pad=7){
 const fit=(n,a,b)=>Math.round(Math.max(a+pad,Math.min(b-pad,n)))
 return {left:fit(x,r.left,r.right-w),top:fit(y,r.top,r.bottom-h)}
}
export function pointBox(x,y,w,h,gap=6,r={left:0,top:0,right:innerWidth,bottom:innerHeight}){
 const left=x+w+gap<=r.right-7||x<(r.left+r.right)/2?x+gap:x-gap-w
 const up=y+h+gap>r.bottom-7&&y>(r.top+r.bottom)/2
 return {...fitBox(left,up?y-h-gap:y+gap,w,h,r),up}
}
export function beside(anchor,w,h,prefer='right',avoid=[]){
 const a=anchor,g=12,X=(a.left+a.right-w)/2,Y=(a.top+a.bottom-h)/2
 const spots={right:[a.right+g,Y],left:[a.left-g-w,Y],bottom:[X,a.bottom+g],top:[X,a.top-g-h]}
 return Object.entries(spots).map(([key,[x,y]])=>{
  const p=fitBox(x,y,w,h)
  const cover=[a,...avoid].reduce((n,b)=>n+Math.max(0,Math.min(b.right,p.left+w)-Math.max(b.left,p.left))*Math.max(0,Math.min(b.bottom,p.top+h)-Math.max(b.top,p.top)),0)
  return {...p,cost:cover*10+Math.hypot(x-p.left,y-p.top)+(key===prefer?0:25)}
 }).sort((a,b)=>a.cost-b.cost)[0]
}
export function moveBox(el,p){el.style.left=p.left+'px';el.style.top=p.top+'px'}

// Capture before an edit can replace its trigger. Retain a point for large
// surfaces like the timeline and a live rectangle for buttons in scrollers.
export function contextSheet(dialog){
 let recent,anchor,origin,dragged=false
 function remember(e){
  const target=e.target.closest?.('button,[data-cue],.event,[role=button]')||e.target
  if(!target?.getBoundingClientRect)return
  const r=target.getBoundingClientRect()
  const point=e.type!=='keydown'&&(e.detail||e.type==='pointerdown'||e.type==='contextmenu')
  const x=point?e.clientX:r.left+r.width/2,y=point?e.clientY:r.top+r.height/2
  const link=r.width>0&&r.width<=148&&r.height<90&&!dialog.contains(target)
  recent={el:link?target:null,box:link?r:{left:x-3,right:x+3,top:y-3,bottom:y+3},time:performance.now()}
 }
 for(const name of ['pointerdown','contextmenu','keydown','click'])document.addEventListener(name,e=>{
  if(name==='click'&&!e.detail&&recent&&performance.now()-recent.time<400)return
  remember(e)
 },true)
 function place(){
  if(!anchor||!dialog.open)return
  const w=dialog.offsetWidth,h=dialog.offsetHeight
  if(dragged){moveBox(dialog,fitBox(dialog.offsetLeft,dialog.offsetTop,w,h));return}
  const live=anchor.el?.isConnected&&anchor.el.getBoundingClientRect()
  const rect=live?.width&&live.bottom>0&&live.top<innerHeight?live:anchor.box
  if(!origin||origin.x!==rect.left||origin.y!==rect.top)origin={x:rect.left,y:rect.top,...beside(rect,w,h,rect.left>innerWidth/2?'left':'right')}
  moveBox(dialog,fitBox(origin.left,origin.top,w,h))
 }
 new ResizeObserver(place).observe(dialog)
 document.addEventListener('scroll',e=>{if(!dialog.contains(e.target)&&!dragged)place()},true)
 return {
  open(use){
   origin=null;anchor=use&&recent&&performance.now()-recent.time<1600?recent:null
   dragged=false;dialog.classList.toggle('context47',!!anchor)
   if(anchor)queueMicrotask(place)
  },
  drag(){dragged=true},
  reset(){origin=null;dragged=false;dialog.removeAttribute('style');place()},
  resize(){if(anchor)place();else dialog.removeAttribute('style')}
 }
}
