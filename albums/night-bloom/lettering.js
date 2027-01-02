import {artworkType} from '../../src/modules/type-ink.js'
// One piece of type per grapheme, shared by the sleeve, stage and full screen.
// The sign encodes direction from the square. Reversing the camera retraces
// the very same curves, including the small delay along each line.
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>x*x*(3-2*x)
const mix=(a,b,t)=>a+(b-a)*t
export const aspectPose=a=>a>=1?smooth(clamp((a-1.08)/.59)):-smooth(clamp((1/a-1.05)/.61))

// Format changes are editor-only. Sample the last painted pose on interruption.
// Export, thumbnails, and recording never read this wall clock.
export function reflow(last,id,goal,at,snap=false){
 const change=last?.goal!==goal
 const start=change?last?.value:last?.start
 const time=change?at:last?.time
 if(!last||last.id!==id||snap||!last.moving&&!change||start===goal)
  return {id,goal,value:goal,moving:false}
 const t=clamp((at-time)/(350+320*Math.sqrt(Math.abs(goal-start))))
 return {id,goal,start,time,value:mix(start,goal,smooth(t)),moving:t<1}
}

const serif='400 100px SerifItalic, Georgia, serif'
const mono='500 100px Recursive, monospace'
const segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
const cache=new Map()
globalThis.document?.fonts?.addEventListener?.('loadingdone',()=>cache.clear())
function measure(g,face,text){
 const key=face+'\n'+text
 if(cache.has(key))return cache.get(key)
 g.font=face
 // Keep joined scripts shaped together by the browser.
 const joined=/[\u0590-\u08ff\u0900-\u0dff]/u.test(text)
 const letters=joined?text.split(/( )/u):segment?Array.from(segment.segment(text),x=>x.segment):Array.from(text)
 let advance=0,prev='',width=0
 const items=letters.map(ch=>{
  const w=g.measureText(ch).width
  if(prev)advance+=g.measureText(prev+ch).width-width-w
  const item={ch,x:advance,w}
  advance+=w;prev=ch;width=w
  return item
 })
 if(cache.size>=96)cache.delete(cache.keys().next().value)
 cache.set(key,items)
 return items
}
// Align using advances at a common em size. Scale both axes for long names.
function line(items,first,end,size,spacing,limit,x,align){
 const left=items[first]?.x||0,right=items[end-1]
 if(end<=first)return null
 const em=size/100,w=(right.x+right.w-left)*em+spacing*(end-first-1)
 const fit=Math.min(1,limit/Math.max(1,w))
 return {first,left,scale:em*fit,tracking:spacing*fit,x:x-w*fit*align}
}
const center=(l,item,i)=>l.x+(item.x-l.left+item.w/2)*l.scale+(i-l.first)*l.tracking
function glyph(g,s,item,x,y,scale,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale)
 artworkType(g,s,item.ch,-item.w/2,0);g.restore()
}
export function letterpress(g,W,H,title,artist,pose,star,s){
 const u=clamp(-pose),t=clamp(pose),edge=W/2-57,footer=H*(.453-.05*u)
 const name=title.trim().replace(/\s+/g,' '),by=artist.trim().toUpperCase()
 g.textAlign='left';g.textBaseline='middle';g.fillStyle='#fff6dc'
 if('letterSpacing' in g)g.letterSpacing='0px'
 const main=measure(g,serif,name),n=main.length,breakAt=main.findIndex(c=>c.ch===' ')
 const split=breakAt===-1?n:breakAt
 const flat=line(main,0,n,111+u*29,-3.5,815,0,.5)
 const upper=line(main,0,split,135,-4,W*.27,-edge,0)
 const lower=line(main,split+1,n,135,-4,W*.265,-edge+31,0)
 g.font=serif
 for(let i=0;i<n;i++){
  const c=main[i]
  if(!c.ch.trim())continue
  const second=i>split,to=second?lower:upper
  const stride=second?(i-split-1)/Math.max(1,n-split-2):i/Math.max(1,split-1)
  const a=smooth(clamp((t-.046*stride)/.954))
  // Let the second word descend before it passes under the first.
  const dx=second?a*a:a*(2-a),dy=second?1-(1-a)**3:a
  const x=mix(center(flat,c,i),center(to,c,i),dx)
  const y=mix(-H*(.398-.05*u),-H/2+(second?231:100),dy)
  const lift=4*a*(1-a)
  glyph(g,s,c,x,y+lift*(second?8:-8),mix(flat.scale,to.scale,a),lift*(.025*stride-.012))
 }
 const credit=measure(g,mono,by),count=credit.length
 const base=line(credit,0,count,26+6*u,8,700,0,.5)
 const right=line(credit,0,count,31,5,W*.28,edge,1)
 g.font=mono
 for(let i=0;i<count;i++){
  const c=credit[i]
  if(!c.ch.trim())continue
  const a=smooth(clamp((t-.06*(1-i/Math.max(1,count-1)))/.94))
  glyph(g,s,c,mix(center(base,c,i),center(right,c,i),a),mix(footer,H/2-65,a)-26*a*(1-a),mix(base.scale,right.scale,a),0)
 }
 const mark=measure(g,mono,'SR   /   01')
 const stamp=line(mark,0,mark.length,17,2,Math.min(W*.16,176),-edge,0)
 for(const [i,c] of mark.entries())if(c.ch.trim())
  glyph(g,s,c,center(stamp,c,i),mix(footer-58,H/2-64,t),stamp.scale,0)
 star(g,mix(-407,-edge+12,t),mix(footer,H/2-111,t),19-5*t,'#ff965c')
 star(g,mix(407,edge-22,t)+13*Math.sin(t*Math.PI),mix(footer,-H/2+82,t),19+9*t,'#ff965c')
}
