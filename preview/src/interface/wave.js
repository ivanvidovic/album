// Reveal the cached spectrum through a tapered aperture. No changes to
// playback, hit testing, zoom, or the actual waveform's drawing buffer.
export function waveKey(t){
 const x=t*132
 const points=[]
 for(const side of [-1,1])for(let i=0;i<=12;i++){
  const p=side<0?1-i/12:i/12
  const extent=50*p*p*(3-2*p)
  points.push(Math.max(0,x-32*p)+'% '+(50-extent*side)+'%')
 }
 return {clipPath:'polygon(0 0,0 100%,'+points.join(',')+')'}
}
export function sweepWave(node){
 node.getAnimations().filter(a=>a.id==='wave').forEach(a=>a.cancel())
 node.animate(Array.from({length:31},(_,i)=>waveKey(i/30)),{id:'wave',duration:1050,easing:'cubic-bezier(.23,.43,.22,1)'})
}

// Glide B. The soft edge moves over eight line widths as the sleeve settles.
export function glidePose(u,role=0,dir=1,out=false){
 u=Math.min(1,Math.max(0,u))
 const curve=u*u*(3-2*u),f=1-(1-u)**(out?1.6:2.3)
 const slide=(out?-1:1)*dir*40*(1-curve*.55-f*.45)*(role?.8:1)
 const axis=(out?dir:-dir)>0?'right':'left',edge=-800+900*(.64*u+.36*curve)
 return {transform:'translate3d('+slide+'px,0,0)',maskImage:'linear-gradient(to '+axis+',#000 '+edge+'%,rgba(0,0,0,.9) '+(edge+184)+'%,rgba(0,0,0,.48) '+(edge+400)+'%,rgba(0,0,0,.09) '+(edge+624)+'%,transparent '+(edge+800)+'%)'}
}
