// Placement is relative to the musical cut, which is always stationary.
// Older projects store no placement and begin their effect on the cut.
export function portions(q){
 if(!q?.frame||q.gap||!q.cut||q.cut==='cut')return [0,0]
 const n=Math.max(1,Math.round(q.span||32))
 const left=q.placement==='end'?n:q.placement==='center'?Math.floor(n/2):0
 return [left,n-left]
}
// Share a short block equally when both sides need the room. Return spare frames
// to the longer effect between the adjacent strokes. Each
// boundary asks the same question, so the two results never overlap.
function split(a,b,n){
 if(a+b<=n)return [a,b]
 if(!a||!b)return [a?n:0,b?n:0]
 const k=Math.min(a,Math.max(n-b,Math.ceil(n/2)))
 return [k,n-k]
}
export function boundary(cues,i,frames){
 const q=cues[i],prev=cues[i-1],after=cues[i+1]
 const [a,b]=portions(q)
 const left=a&&prev&&!prev.gap?split(portions(prev)[1],a,q.frame-prev.frame)[1]:0
 const right=b?split(b,portions(after)[0],(after?.frame??frames)-q.frame)[0]:0
 return {start:q.frame-left,end:q.frame+right,left,right,span:left+right}
}
export function strokeAt(cues,i,f,frames){
 const next=cues[i+1]
 if(next&&next.placement&&next.placement!=='start'&&f>=boundary(cues,i+1,frames).start)i++
 return {i,...boundary(cues,i,frames)}
}

// Give both edges a fair first allocation, then reclaim space that a
// transition constrained on its other side can't use. Keep the cut fixed.
export function spanLimits(cues,ids,frames){
 const active=new Set(ids.filter(i=>i>0&&cues[i]&&!cues[i].pin&&!cues[i].gap&&cues[i].cut!=='cut'))
 const caps=new Map()
 const reserve=(i,k,half)=>{
  if(!active.has(i)){
   const fixed=cues[i]
   if(!fixed||!portions(fixed)[k])return 0
   const b=boundary(cues,i,frames)
   return k?b.right:b.left
  }
  return Math.min(half,portions({...cues[i],span:caps.get(i)??frames})[k])
 }
 function size(i){
  const q=cues[i],prev=cues[i-1],l=q.frame-prev.frame,r=(cues[i+1]?.frame??frames)-q.frame
  const a=prev.gap?0:l-reserve(i-1,1,Math.ceil(l/2))
  const b=r-reserve(i+1,0,Math.floor(r/2))
  const room=q.placement==='center'?Math.min(2*a,2*b):q.placement==='end'?a:b
  return Math.max(2,Math.min(room,frames))
 }
 // Process the most constrained transitions first. Their neighbours can
 // use any spare frames without taking another transition's allocation.
 const queue=[...active].map(i=>[i,size(i)]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])
 for(const [i] of queue)caps.set(i,size(i))
 for(const [i] of queue)caps.set(i,size(i))
 return caps
}
export function maximumSpan(cues,ids,frames){
 const caps=spanLimits(cues,ids,frames)
 return caps.size?Math.max(...caps.values()):Math.max(2,frames)
}
