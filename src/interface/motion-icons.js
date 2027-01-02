import {transfer} from '../engine/transfer.js'
import {poseAt,canvas,clamp,hash} from '../engine/scene.js'
import {presets} from '../engine/techniques.js'
import {drawType,markerPose} from '../modules/letter-motion.js'
import {simulate,easeRig,playerMotion} from './motion-physics.js'
const $=id=>document.getElementById(id),cap=x=>clamp(x,0,1),T=2*Math.PI
const cuts=Object.keys(presets)
const txt=['hold','scroll','crawl','step','karaoke','press']
const motions=['Original','Torque','Elastic','Flywheel'].map(v=>{
 const trajectory=simulate(v),index=trajectory.findLastIndex(x=>Math.abs(x-Math.round(trajectory.at(-1)))>.00035)
 return trajectory.slice(0,index+2)
})
let group=0,which=0,t=0,duration=1,raf=0,last=0,repeat=false,zoom=4,light=false,panels=false,picks={},results=false

const el=(tag,cls='',content='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=content;return e}
function btn(str,fn,cls=''){const b=el('button',cls,str);b.onclick=fn;return b}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function disc(c,col,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,T);c.fillStyle=col;c.fill()}
const ink=()=>light?'#232624':'#f3f2eb',bg=()=>light?'#fcfcfa':'#1c1d1c'
function poster(v,next){
 const can=canvas(256,256),c=can.getContext('2d')
 const dark='#1a2121',bone='#f7ecd1',orange='#f3592a',blue='#99cacc'
 const paper=v===1?(next?ink():bg()):v===2?bg():v===3?(next?'#909391':'#eeeae0'):(next?blue:orange)
 const pen=v===1?(next?bg():ink()):v===2?ink():v===3?'#292b2a':dark
 rect(c,paper,0,0,256,256)
 if(v===1||v===2){
  c.lineWidth=12;c.strokeStyle=pen
  if(next){for(let j=0;j<3;j++){c.beginPath();c.moveTo(39,84+45*j);c.lineTo(217,84+45*j);c.stroke()}}
  else{c.beginPath();c.arc(128,128,64,0,T);v===1?c.fillStyle=pen:c.lineWidth=19;v===1?c.fill():c.stroke()}
 }else if(next){
  disc(c,v?pen:orange,128,108,74)
  for(let j=0;j<15;j++){
   c.lineWidth=4;c.strokeStyle=v?paper:blue;c.beginPath()
   for(let i=0;i<=232;i++)c.lineTo(12+i,112+j*7+5*Math.sin(i*.055+j*.34));c.stroke()
   c.strokeStyle=pen;c.lineWidth=2;c.stroke()
  }
 }else{
  c.save();c.translate(129,136);c.rotate(.36)
  for(let i=0;i<25;i++){
   c.beginPath();c.ellipse(i*2-26,0,76-i*1.4,83,0,0,T);c.strokeStyle=pen;c.lineWidth=2.6;c.stroke()
  }
  disc(c,v?pen:bone,42,-56,21);c.restore()
 }
 if(!v){
  c.font='700 16px Studio, sans-serif';c.fillStyle=dark;c.fillText(next?'Still Water':'Phase Studies',13,23)
  c.font='10px DM, monospace';c.fillText(next?'02':'01',225,22)
  c.fillText(next?'LAKE ROOMS':'OFFSET SERVICE',14,242);c.fillText('LP',225,242)
 }
 const pixels=new Uint32Array(c.getImageData(0,0,256,256).data.buffer)
 return {v:can,pixels,xy:[0,0],a:null}
}
let pairs=[],paint=[]
const stock=canvas(256,256),paper=stock.getContext('2d'),noise=paper.createImageData(256,256),px=new Uint32Array(noise.data.buffer)
for(let i=0;i<px.length;i++)px[i]=0xff000000+0x10101*(143+(hash(i)%54))
paper.putImageData(noise,0,0)
function prepare(){
 pairs=[0,1,2,3].map(v=>[poster(v,0),poster(v,1)])
 paint=pairs.map((pair,v)=>transfer({art:{stock},plate:(i,id)=>pair[id%2]}))
}
function cover(c,n,u,x,y,size,idle){
 let [a,b]=pairs[n].map(q=>q.v)
 c.save();c.translate(x,y);c.scale(size/256,size/256)
 const rig=playerMotion[which===1?1:0],ms=u*945,onset=[345,190,270,0][which]
 let p=cap((ms-onset)/[585,545,610,650][which])
 p=which===3?1-(1-p)**2.45:easeRig(p,rig)
 const z=ms<355?1-easeRig(ms/355,rig,1):easeRig((ms-355)/590,rig,1)
 if(n===1){
  const cx=128+256*.64*(idle?1:z)
  disc(c,ink(),cx,128,122)
  disc(c,bg(),cx,128,111)
  c.save()
  c.strokeStyle=ink();c.lineWidth=5.6;c.globalAlpha=.38
  for(const r of [74,94]){c.beginPath();c.arc(cx,128,r,0,T);c.stroke()}
  c.restore()
  disc(c,ink(),cx,128,41)
  disc(c,bg(),cx,128,10)
 }
 c.beginPath();c.rect(0,0,256,256);c.clip()
 if(which===0){
  c.drawImage(b,0,0)
  const angle=p*Math.PI/2,cos=Math.cos(angle),depth=Math.sin(angle)/2100
  const w=256*cos/(1-256*depth)
  if(w>.2){
   c.beginPath();c.rect(0,0,w,256);c.clip()
   for(let i=0;i<256;i++){
    const left=i*cos/(1-i*depth),right=(i+1)*cos/(1-(i+1)*depth)
    const scale=1/(1-(i+.5)*depth)
    c.drawImage(a,i,0,1,256,left,128*(1-scale),right-left+1,256*scale)
   }
   rect(c,'rgba(0,0,0,'+p*.47+')',0,0,w,256)
  }
 }else if(which===1){
  c.drawImage(a,0,0);c.beginPath();c.arc(128,128,182*p,0,T);c.clip();c.drawImage(b,0,0)
 }else{
  let dx=Math.round(256*p);c.drawImage(b,which===2?0:256-dx,0);c.drawImage(a,-dx,0)
  if(which===2){const grad=c.createLinearGradient(256-dx,0,274-dx,0);grad.addColorStop(0,'rgba(0,0,0,'+.3*Math.sin(Math.PI*p)+')');grad.addColorStop(1,'transparent');c.fillStyle=grad;c.fillRect(256-dx,0,18,256)}
 }
 c.restore()
}
function drift(c,n,u){
 const pos=motions[which],where=pos[Math.round(u*(pos.length-1))]
 if(n===1){
  const end=Math.round(pos.at(-1)),pitch=150/end,x=25+where*pitch
  for(let i=0;i<=end;i++){c.strokeStyle=ink();c.lineWidth=5;c.globalAlpha=.32;c.strokeRect(12+i*pitch,86,27,28)}
  c.globalAlpha=1;rect(c,ink(),x-16,83,33,34)
 }else if(n===2){
  c.save();c.translate(18,152);c.lineWidth=5;c.lineJoin='round';c.strokeStyle=ink();c.beginPath()
  for(let i=0;i<pos.length;i+=2)c.lineTo(164*i/(pos.length-1),-pos[i]*25)
  c.globalAlpha=.85;c.stroke();c.globalAlpha=1;disc(c,ink(),u*164,-where*25,10);c.restore()
 }else{
  c.save();c.beginPath();c.rect(0,36,200,128);c.clip()
  for(let i=-3;i<8;i++){
   let x=100+(i-where)*76,scale=1-.28*Math.min(1,Math.abs(i-where)),w=71*scale
   c.globalAlpha=scale;c.drawImage(pairs[n][Math.abs(i)%2].v,x-w/2,100-w/2,w,w)
  }
  c.restore();rect(c,n?ink():'#fc6936',98,147,4,9)
 }
}
function material(c,v,i,u,size=174){
 const [old,next]=pairs[v].map(q=>q.v),key=cuts[i],from=(200-size)/2
 c.save();c.translate(from,from);c.scale(size/256,size/256)
 if(key==='step'){
  let values=poseAt([{frame:0,cut:'cut',values:[0,0,0,0,0,0]},{frame:10,cut:'step',values:[1,1,1,1,1,1],span:32,seed:53}],10+Math.floor(u*31),[1,4,3,2,0,5],80)
  for(let i=0;i<6;i++){
   let y=Math.floor(i%3*256/3),h=Math.floor((i%3+1)*256/3)-y,x=i<3?0:128
   c.drawImage(values[i]?next:old,x,y,128,h,x,y,128,h)
  }
 }else{
  const f=key==='cut'?+(u>=.5):Math.floor(u*32)/32
  let piece=f===0?old:f===1?next:paint[v]([v*2,0],[v*2+1,0],key,53,f,1,null,null,null,false)[0]
  c.drawImage(piece,0,0)
 }
 c.restore()
}
let lines=['Blue gold air','Soft clouds rise','Night falls slow','Light moves on'].map((text,i)=>({frame:i*48,end:i*48+48,text,starts:[0,.29,.73]}))
function lyric(c,n,u){
 const mode=txt[which],mid=100,stroke=5.55,half=12.5,offset=32,step=47
 const time=u*48,starts=[0,13.92,35.04,48],k=time<starts[1]?0:time<starts[2]?1:2
 const centers=[40,100,160],widths=[42,52,42]
 c.save();c.beginPath();c.rect(6,25,188,150);c.clip()
 c.lineWidth=stroke;c.lineJoin='miter';c.strokeStyle=c.fillStyle=ink()
 function word(x,w,alpha=1,rise=0){
  c.globalAlpha=alpha;c.strokeRect(x-w/2,mid+rise-half,w,2*half)
 }
 if(mode==='scroll'){
  let f=33+u*80,d=cap((f%48+.5-39)/9);d=d*d*(3-2*d)
  for(let j=-1;j<=2;j++){
   const z=j-d
   if(Math.abs(z)<1.45)word(mid,[108,154,86,139][(j+Math.floor(f/48)+4)%4],cap(1-Math.abs(z)*.69),step*z)
  }
 }else if(mode==='crawl'){
  for(let j=-1;j<11;j++)word(mid+55*j-u*305,[44,34,44][(3+j)%3])
 }else{
  for(let j=0;j<3;j++){
   const x=centers[j],w=mode==='hold'&&u<.5?[50,34,50][j]:widths[j]
   if((mode==='step'||mode==='press')&&j>k){word(x,w,.19);continue}
   if(mode==='press'&&j===k){
    let p=cap((time-starts[j]+1)/[4,6,4][j])
    word(x,w,.19);word(x-w*(1-p)/2,w*p)
   }else word(x,w)
  }
  if(mode==='karaoke'){
   const q=markerPose(time,starts[k],starts[k+1],centers[k],centers[k+1]??centers[k],40,110)
   c.globalAlpha=1
   disc(c,ink(),q.x,mid-offset-Math.min(33,1.36*q.y),8.5)
   c.fillRect(centers[k]-widths[k]/2,mid+offset-stroke/2,widths[k],stroke)
  }
 }
 c.restore()
}

const svgs={sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0',moon:'M20 14A9 9 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z',reset:'M4 5v6h6M4 11a8 8 0 1 1 1 5',down:'M6 9l6 6 6-6',link:'M9 14l6-5M9 8l4-4a5 5 0 0 1 7 7l-3 3M15 16l-4 4a5 5 0 0 1-7-7l3-3',unlink:'M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3M4 4l16 16',play:'M6 4l13 8-13 8Z',pause:'M7 5v14m10-14v14',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',sync:'M8 5h12v12M4 9h12v11H4Z',hover:'M4 3l15 7-7 2-3 7Z'}
function glyph(key,w=17){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',w);s.setAttribute('height',w);s.setAttribute('viewBox','0 0 24 24');s.innerHTML='<path d="'+svgs[key]+'" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(key==='pause'?3:1.65)+'" stroke-linecap="round" stroke-linejoin="round"/>';return s}
function ico(key,name,run){let b=btn('',run,'ico');b.title=name;b.setAttribute('aria-label',name);b.append(glyph(key));return b}
const rest=[[.665,.467,.581,.17],[.72,.72,.72,.72],[0,.47,.44,.44,.44,.44,.44,.44,.44,.36,.45,.44],[.28,.23,.18,.54,.4,.765]]
// Daylight specimens are drawn at device-independent resolution. Each
// process exposes the same three paper bars through a printed disc.
function daylightCut(i,u){
 const c=canvas(192,192),g=c.getContext('2d'),kind=cuts[i]
 const ink='#424540',paper='#faf9f5'
 g.scale(4,4)
 g.fillStyle=paper;g.fillRect(2,2,44,44)
 g.fillStyle=ink;g.beginPath();g.arc(24,24,12,0,T);g.fill()
 const seed=(x,y)=>{const t=Math.sin(x*135.7+y*32.9)*428.21;return t-Math.floor(t)}
 const line=(x,y,w,h)=>g.rect(x,y,w,h)
 const dot=(x,y,r)=>{g.moveTo(x+r,y);g.arc(x,y,r,0,T)}
 g.save();g.beginPath();line(2,2,44,44);g.clip()
 g.beginPath()
 const edge=-16+u*82
 if(kind==='cut'){
  if(u>.49)line(0,0,48,48)
 }else if(kind==='pixel'){
  for(let x=0;x<9;x++)for(let y=0;y<9;y++)if(x*5+seed(x,y)*16-7<edge)line(2+x*5,2+y*5,5.1,5.1)
 }else if(kind==='step'){
  for(let j=0;j<4;j++)line(0,2+j*11,Math.max(0,edge+12-7*j),11)
 }else if(kind==='ink'||kind==='spatter'||kind==='burn'){
  const burn=kind==='burn',spray=kind==='spatter',x=burn?23:9,y=burn?25:20
  dot(x,y,u*(burn?39:spray?53:43))
  for(let j=0;j<(spray?47:16);j++){
   const a=j*2.4,r=(burn?37:spray?74:42)*u*(.75+.46*seed(1,j))
   dot(x+r*Math.cos(a),y+r*Math.sin(a),(.6+seed(2,j)*(spray?2.1:4))*Math.min(1,u*6))
  }
 }else{
  for(let j=0;j<96;j++){
   const y=j/2,n=seed(j,1),ridge=seed(Math.floor(y/4),2)
   let x=edge
   if(kind==='tear')x+=(24-y)*.34+6*(ridge-.5)+3*(n-.5)
   if(kind==='brush')x+=14*(n-.5)+9*(ridge-.5)
   if(kind==='loaded')x+=4*Math.sin(y*.58)+2*n
   if(kind==='roller')x+=4*(n-.5)+Math.sin(y*.2)
   if(kind==='print')x+=((y/4|0)%2?7:-3)
   if(kind==='etch')x+=(24-y)*.58+(j%6<3?6:-4)
   line(0,y,Math.max(0,x),.55)
   if(kind==='roller'&&n>.5)line(x+2,y,1+3*ridge,.7)
  }
 }
 g.clip();g.fillStyle=kind==='burn'?'#865238':ink;g.fillRect(0,0,48,48)
 g.fillStyle=paper
 for(let j=0;j<3;j++)g.fillRect(10,14+j*8,28,4)
 g.restore()
 g.lineWidth=1.65;g.strokeStyle=ink;g.strokeRect(2,2,44,44)
 return c
}
const daylightFrames=new Map()
const themeObserver=new MutationObserver(()=>{
 for(const b of document.querySelectorAll('.motionTile.group2')){
  const i=cuts.indexOf(b.dataset.value)
  if(i>=0)showFrame([b],2,i,rest[2][i])
 }
})
themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})

const cache=new Map()
function iconFrame(k,i,u,idle=true){
 const key=k+'-'+i+'-'+u+'-'+idle
 if(k===2&&document.documentElement.dataset.theme==='light'){
  if(!daylightFrames.has(key)){
   if(daylightFrames.size>=52)daylightFrames.delete(daylightFrames.keys().next().value)
   daylightFrames.set(key,daylightCut(i,u))
  }
  return daylightFrames.get(key)
 }
 if(cache.has(key))return cache.get(key)
 let y=[0,35,0,25][k],can=canvas(k===0?320:192,Math.round(192*(1-y/100))),g=can.getContext('2d')

 if(k===2){
  if(!artwork.atlas.naturalWidth)return can
  let j=rest[k][i]===u?33:Math.round(u*32)
  g.drawImage(artwork.atlas,j%17*144,(i*2+(j/17|0))*144,144,144,0,0,192,192)
  cache.set(key,can);return can
 }
 which=i;g.scale(.96,.96);g.translate(0,-y)
 if(k===0){g.save();g.translate(-16,-16);g.scale(1.16,1.16);cover(g,1,u,17,17,166,idle);g.strokeStyle=ink();g.lineWidth=7.2;g.strokeRect(17.6,17.6,164.8,164.8);g.restore()}
 if(k===1)drift(g,2,u)
 if(k===3)lyric(g,2,u)
 if(rest[k][i]===u||k===2)cache.set(key,can)
 return can
}
function showFrame(nodes,k,i,u,idle=true){const f=iconFrame(k,i,u,idle);for(const b of nodes){let c=b.firstChild,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.drawImage(f,0,0)}}
function stopPreview(){if(!current)return;const {nodes,k,i}=current;cancelAnimationFrame(frame);showFrame(nodes,k,i,rest[k][i]);nodes.forEach(b=>b.classList.remove('seen'));current=null}
function preview(b,k,i,manual=false){
 if(!manual&&reduced.matches)return
 stopPreview()
 let nodes=sync?[...document.querySelectorAll('[data-id="'+k+'-'+i+'"]')]:[b]
 nodes.forEach(a=>a.classList.add('seen'));current={nodes,k,i}
 let start=performance.now(),len=[945,1420,1270,1950][k],lastU=-1
 function run(ms){
  let progress=Math.max(0,(ms-start)/len)
  if(progress>=1.23){stopPreview();return}
  let u=progress<=1?progress:1
  if(k===2)u=Math.round(u*32)/32
  if(progress>1.09){
   let mix=.5-.5*Math.cos(Math.PI*cap((progress-1.09)/.14))
   const end=iconFrame(k,i,1),idle=iconFrame(k,i,rest[k][i])
   for(const n of nodes){
    let c=n.firstChild,g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.globalAlpha=1-mix;g.drawImage(end,0,0)
    g.globalAlpha=mix;g.globalCompositeOperation='lighter';g.drawImage(idle,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1
   }
  }else if(u!==lastU)showFrame(nodes,k,i,u,false);lastU=u;frame=requestAnimationFrame(run)
 }
 frame=requestAnimationFrame(run)
}
import {editions,colors} from '../modules/editions.js'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let sync=false,frame=0,current=null,boards=[],words=[],library=[]
const loopIndex=i=>((i%library.length)+library.length)%library.length
const album=i=>library[loopIndex(i)]
const makeArt=(c,i)=>c.getContext('2d').drawImage(album(i).art,0,0,c.width,c.height)
function renderer(table,jacket,artwork){
 const $=id=>({table,jacket}[id]),s={index:0},wrap=loopIndex,draw=makeArt,host={clock:{frames:1}},track={currentTime:0},TAU=2*Math.PI
 function irisComposite(index,rig){
 const w=artwork.width,h=artwork.height,source=document.createElement('canvas'),incoming=document.createElement('canvas');
 source.width=w;source.height=h;source.getContext('2d').drawImage(artwork,0,0);
 const out=artwork.getContext('2d'),radius=Math.hypot(w,h)/2+1;
 let last=-1,done=false;
 return function render(u){
 if(done)return;
 const f=s.index===wrap(index)?Math.min(host.clock.frames-1,Math.floor(track.currentTime*24)):0;
 if(last!==f){draw(incoming,wrap(index),f,w,h,true);last=f}
 out.save();out.resetTransform();out.globalCompositeOperation='source-over';
 if(u<1){
 out.drawImage(source,0,0);
 out.beginPath();out.arc(w/2,h/2,radius*easeRig(u,rig),0,TAU);out.clip()
 }else done=true;
 out.drawImage(incoming,0,0);out.restore()
 }
}
function swapRecord(index,kind,rig,variant,direction){
 if(variant===3){
  // Two adjacent prints in one clipped raster. An integer seam prevents a
  // hairline between CSS layers at fractional device scales and zoom.
  const prev=document.createElement('canvas'),mask=document.createElement('canvas')
  const n=prev.width=prev.height=mask.width=mask.height=artwork.width
  const dir=direction||Math.sign(index-s.index)||1
  prev.getContext('2d').drawImage(artwork,0,0)
  const c=mask.getContext('2d')
  c.drawImage(prev,0,0);mask.className='echo';$('jacket').append(mask)
  return u=>{
   if(u>=1||!mask.isConnected){mask.remove();return}
   const x=-dir*Math.round(n*u)
   c.drawImage(prev,x,0);c.drawImage(artwork,x+dir*n,0, n,n)
  }
 }
 if(variant===1)return irisComposite(index,rig);
 const j=$('jacket'),mask=document.createElement('canvas'),src=document.createElement('canvas');
 mask.className='echo';mask.width=mask.height=src.width=src.height=Math.min(1700,artwork.width);
 const n=mask.width,c=mask.getContext('2d'),dir=wrap(index-s.index)===1?1:-1;
 src.getContext('2d').drawImage(artwork,0,0,n,n);j.append(mask);
 const vertical=$('table').clientWidth<$('table').clientHeight;
 const hinge=variant===0;
 if(hinge){mask.style.transformOrigin=vertical?(dir>0?'top':'bottom'):(dir>0?'left':'right');c.drawImage(src,0,0)}
 return function frame(u){
 if(u===1||!mask.isConnected){mask.remove();return}
 let p=easeRig(u,rig);
 if(hinge){mask.style.transform='perspective(2100px) rotate'+(vertical?'X':'Y')+'('+(vertical?dir:-dir)*90*p+'deg)';mask.style.filter='brightness('+(1-.42*p)+')';return}
 c.setTransform(n,0,0,n,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,1,1);c.save();
 if(vertical){c.transform(0,1,1,0,0,0)}
 if(dir<0){c.translate(1,0);c.scale(-1,1)}
 function piece(x,w,a,b){
 if(w<=0||b<=0)return;
 const sx=dir<0?1-x-w:x;
 c.save();c.translate(a,0);if(dir<0){c.translate(b,0);c.scale(-1,1)}
 if(vertical){c.transform(0,1,1,0,0,0);c.drawImage(src,0,sx*n,n,w*n,0,0,1,b)}
 else c.drawImage(src,sx*n,0,w*n,n,0,0,b,1);c.restore()
 }
 function shade(x,w,strength){
 const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,0,w,1)
 }
 piece(0,1,-p,1);shade(1-p,.07,.26*Math.sin(Math.PI*p));
 c.restore()
 }
}


 return (from,to,type)=>{
  s.index=from
  const rig=playerMotion[+(type===1)],reveal=swapRecord(to,type,rig,type,Math.sign(to-from))
  if(type!==1)makeArt(artwork,to)
  return reveal
 }
}
function targets(b){return sync?(b.lyric?words:boards):[b]}
function recordPanel(b){
 let {i,stage,inner,size}=b,idx=0,activeFrame=0,settle=null,gesture=null,shelf=canvas(1,1),g=shelf.getContext('2d')
 shelf.className='shelf'
 const deck=el('div','deck'),jacket=el('div','jacket'),discEl=el('div','disc'),label=el('i'),art=canvas(384,384),meta=el('div','meta'),artist=el('span'),song=el('b')
 discEl.append(label);jacket.append(art);deck.append(discEl,jacket);stage.append(shelf,deck)
 if(i===2){meta.append(song,artist);stage.append(meta)}
 const change=renderer(deck,jacket,art)
 const right=ico('right','Next record',()=>targets(b).forEach(q=>q.flip(1))),left=ico('left','Previous record',()=>targets(b).forEach(q=>q.flip(-1)))
 left.classList.add('arrow');right.classList.add('arrow','next');stage.append(left,right)
 function credit(k){
  const a=album(k),inks=colors(a.edition);label.style.background=inks[0];label.style.color=inks[1];artist.textContent=a.by;song.textContent=a.title
  stage.setAttribute('aria-label',a.title+' by '+a.by+'. Drag to browse.')
 }
 function drawShelf(x,live=false){
  const W=stage.clientWidth,H=stage.clientHeight
  if(!W)return
  if(shelf.width!==2*W||shelf.height!==2*H){shelf.width=2*W;shelf.height=2*H}
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,W,H)
  if(i===2&&!live)return
  let center=W/2
  if(i===1)center+=21
  if(i===2)center=deck.offsetLeft+size*.82
  g.save()
  if(i===2){g.beginPath();g.rect(center-size*.82,0,size*1.64,H);g.clip()}
  const prev=Math.round(x),items=[]
  for(let j=prev-5;j<=prev+5;j++){
   const d=j-x,m=Math.abs(d),k=Math.min(1,m),bias=k*k*(3-2*k)
   if(!live&&m<.005)continue
   let X,Y=H/2,f=1,a=1,rot=0
   if(i===0){
    const pitch=Math.min(98,(W-80)/3.55)
    X=center+d*pitch-(1-bias)*size*.32+Math.sign(d)*bias*30
    f=1-.24*bias;a=1-.48*bias
   }else if(i===1){
    X=center-size*.32+d*30;rot=d*.085;Y+=Math.min(8,m*2)
    f=1-.17*bias-.06*Math.max(0,m-1);a=1-.17*bias-.13*Math.max(0,m-1)
    a*=cap(3-m)
   }else{
    X=center-size*.32+d*(size+3);a=1-.68*bias;f=1-.18*bias
   }
   if(!live&&m<1)a*=cap((m-.18)/.82)
   if(a>.001)items.push({X,Y,f,a,rot,m,j})
  }
  items.sort((a,b)=>b.m-a.m)
  for(let o of items){
   let w=size*o.f;g.save();g.globalAlpha=o.a;g.translate(o.X,o.Y);g.rotate(o.rot);g.shadowColor='#0009';g.shadowBlur=8;g.shadowOffsetY=3;g.drawImage(album(o.j).art,-w/2,-w/2,w,w);g.restore()
  }
  g.restore()
 }
 function finish(){
  cancelAnimationFrame(activeFrame);activeFrame=0
  if(settle){const done=settle;settle=null;done()}
 }
 function show(n){
  idx=loopIndex(n);jacket.querySelectorAll('.echo').forEach(a=>a.remove())
  makeArt(art,idx);credit(idx);deck.style.visibility='';discEl.style.translate='0 0';drawShelf(idx)
 }
 function animate(ms,fn,done){
  const start=performance.now()
  settle=done
  function run(now){
   const d=Math.max(0,now-start)
   if(d>=ms){finish();return}
   fn(d);activeFrame=requestAnimationFrame(run)
  }
  run(start)
 }
 b.flip=dir=>{
  finish();const type=b.indices[0],to=idx+dir,rig=playerMotion[+(type===1)]
  const onset=[345,190,270,0][type],len=[585,545,610,650][type]
  let reveal=null,changed=false
  animate(945,t=>{
   if(t>=onset){reveal??=change(idx,to,type);const u=cap((t-onset)/len);reveal(type===3?1-(1-u)**2.45:u)}
   if(t>=355&&!changed){changed=true;credit(to)}
   if(i!==2&&t>45&&t<850)drawShelf(idx+dir*easeRig(cap((t-45)/765),rig))
   const r=t<355?easeRig(t/355,rig,1):1-easeRig((t-355)/590,rig,1)
   discEl.style.translate=(-64*r)+'% 0'
  },()=>{if(reveal)reveal(1);show(to)})
 }
 function slide(x){
  deck.style.visibility='hidden';drawShelf(x,true);credit(Math.round(x))
 }
 function coast(path){
  const end=Math.round(path.at(-1)),n=Math.max(12,path.findLastIndex(z=>Math.abs(z-end)>.001)+1)
  const tMax=n*1000/240
  animate(tMax+325,t=>{
   if(t<tMax){
    let z=t*.24,j=Math.floor(z);slide(idx+path[j]+(z-j)*(path[j+1]-path[j]))
   }else{
    if(deck.style.visibility==='hidden'){makeArt(art,idx+end);credit(idx+end);deck.style.visibility='';drawShelf(idx+end)}
    discEl.style.translate=(-64*(1-easeRig(cap((t-tMax)/325),playerMotion[0],1)))+'% 0'
   }
  },()=>show(idx+end))
 }
 const character=()=>['Original','Torque','Elastic','Flywheel'][b.indices[1]]
 b.browse=dir=>{
  finish();const path=simulate(character(),0,dir*10.5)
  const start=performance.now()
  settle=()=>show(idx)
  const retract=t=>{let u=cap((t-start)/175);discEl.style.translate=(-64*easeRig(u,playerMotion[0],1))+'% 0';if(u===1){settle=null;coast(path)}else activeFrame=requestAnimationFrame(retract)}
  activeFrame=requestAnimationFrame(retract)
 }
 b.halt=finish
 b.drag=x=>slide(idx+x)
 b.release=(x,v)=>coast(simulate(character(),x,v))
 stage.onpointerdown=e=>{
  if(e.button||e.target.closest('button'))return
  stage.setPointerCapture(e.pointerId);gesture={start:e.clientX,prev:e.clientX,t:performance.now(),velocity:0,drag:false,targets:targets(b),pitch:i===1?58:94}
 }
 stage.onpointermove=e=>{
  let a=gesture;if(!a)return
  if(!a.drag&&Math.abs(e.clientX-a.start)<4)return
  if(!a.drag){a.targets.forEach(q=>q.halt());a.drag=true}
  const t=performance.now(),dx=e.clientX-a.prev
  a.x=(a.start-e.clientX)/a.pitch;a.velocity=.48*a.velocity-.52*dx*1000/Math.max(10,t-a.t)/a.pitch;a.t=t;a.prev=e.clientX
  a.targets.forEach(q=>q.drag(a.x))
 }
 function release(e){const a=gesture;if(!a)return;gesture=null
  if(a.drag)a.targets.forEach(q=>q.release(a.x,performance.now()-a.t>85?0:clamp(a.velocity,-13,13)))
  else if(e.type==='pointerup'){let x=e.clientX-stage.getBoundingClientRect().left;a.targets.forEach(q=>q.flip(x<stage.clientWidth*.27?-1:1))}
 }
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
 
 b.reset=()=>{finish();show(0)};b.reset()
 new ResizeObserver(()=>{if(!activeFrame&&!gesture)drawShelf(idx)}).observe(stage)
}

function lyricPanel(b){
 const {i,stage,inner}=b,c=canvas(800,192),g=c.getContext('2d')
 c.className='lyricPaper';stage.append(c)
 let anim=0,progress=.5
 function render(u){
  progress=u
  const w=stage.clientWidth,h=stage.clientHeight;if(!w)return
  if(c.width!==w*2||c.height!==h*2){c.width=w*2;c.height=h*2}
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h)
  const mode=txt[b.indices[3]],sz=Math.max(11,Math.min([32,27,23][i],(w-78)/Math.max(7,lines[1].text.length*.52))),x=mode==='scroll',crawl=mode==='crawl',ball=mode==='karaoke'
  const baseline=h/2+sz*(ball?.65:.34),f=mode==='hold'?24+u*47:x?38+u*64:crawl?25+u*85:48+u*47.9
  let settings={lyricMode:true,caption:true,lyricMotion:mode,place:'flat',size:sz,face:b.face||0,pattern:0,spacing:0,hop:53,ball:100,lyricSpeed:100,lyricGap:118,marqueeSpeed:118,marqueeGap:1.25,lift:baseline-(x||crawl?.77:mode==='hold'?.9:.87)*h,letterColor:ink(),normalizeLyrics:true}
  g.save();g.translate(37,0);drawType(g,{settings,lines},f,w-74,h,true,lines[Math.floor(f/48)],null);g.restore()
  if(crawl||x){let fade=x?g.createLinearGradient(0,0,0,h):g.createLinearGradient(35,0,w-35,0)
  fade.addColorStop(0,'transparent');fade.addColorStop(.15,'black');fade.addColorStop(.85,'black');fade.addColorStop(1,'transparent');g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
 }
 function stop(){cancelAnimationFrame(anim);anim=0;control.replaceChildren(glyph('play',14));control.title='Replay line';control.setAttribute('aria-label',control.title)}
 const control=ico('play','Play line',()=>{if(anim)targets(b).forEach(q=>q.stop());else targets(b).forEach(q=>q.play())})
 control.classList.add('play');stage.append(control)
 b.play=()=>{
  stop();control.replaceChildren(glyph('pause',14));control.title='Stop preview';control.setAttribute('aria-label',control.title)
  let st=performance.now()
  function step(t){let p=cap((t-st)/2350);render(p);if(p<1)anim=requestAnimationFrame(step);else stop()}
  anim=requestAnimationFrame(step)
 }
 b.stop=stop;b.reset=()=>{stop();render(.47)};b.redraw=()=>render(progress)
 b.reset();new ResizeObserver(b.redraw).observe(stage)
}
const symbols=[
 '<g class="wind"><path d="M14 30a7 7 0 0 1 0-14 9 9 0 0 1 10-5 11 11 0 0 1 20 6h1a6.5 6.5 0 0 1 0 13Z"/><path d="M24 11q3 1 4 4M44 17q-3 0-5 2"/></g>',
 '<path class="far" d="M31 21 40 10 56 32H4L22 7l18 25M15 17l5 2 3-4 4 3 2-1M35 16l5 3 4-3"/>',
 '<path d="M7 34 25 6M53 34 35 6"/><path class="lane" stroke-dasharray="4 6" d="M30 6v28"/>',
 '<g class="body"><path d="M10 25H5l-2-7 18-1 4-7h9l9 7 11 2 3 3-1 3h-5M18 25h24M21 17h22M26 17l1-7M3 20h8M53 22h3"/></g><circle cx="14" cy="25" r="4"/><circle cx="46.5" cy="25" r="4"/>'
]
function layerSymbol(i){return '<svg aria-hidden="true" viewBox="0 0 60 40" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">'+symbols[i]+'</svg>'}
function animateLayer(b,i){
 if(reduced.matches)return
 let path=b.querySelector('svg').querySelector('.wind,.far,.lane,.body')
 path.getAnimations().forEach(a=>a.cancel())
 if(i===2){path.animate([{strokeDashoffset:0},{strokeDashoffset:-30}],{duration:940,easing:'ease-in-out'});return}
 const motion=[['none','translateX(-3px)','translateX(4px)','none'],['none','translate(1px,-1px)','translate(-1px,1px)','translate(1px,0)','none'],[],['none','translateY(-1.6px) rotate(-2deg)','translateY(.5px) rotate(1deg)','translateY(-.6px)','none']]
 path.style.transformOrigin='30px 22px'
 path.animate(motion[i].map(transform=>({transform})),{duration:[1300,610,0,910][i],easing:'ease-in-out'})
}
prepare()
const artwork={atlas:new Image()}
artwork.atlas.src=new URL('./motion-atlas.webp',import.meta.url).href
function bind(b,k,i){
 const name=b.querySelector('span')?.textContent||b.textContent
 const f=iconFrame(k,i,rest[k][i])
 b.replaceChildren(canvas(f.width,f.height),el('span','',name))
 delete b.dataset.tip;b.classList.add('motionTile','group'+k)
 const draw=()=>showFrame([b],k,i,rest[k][i])
 draw()
 if(k===2&&!artwork.atlas.naturalWidth)artwork.atlas.addEventListener('load',draw,{once:true})
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')preview(b,k,i)})
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))preview(b,k,i)})
}
export function decorate(host,k,over,apply){
 Array.from(host.children).forEach((b,i)=>{
  bind(b,k,i)
  let timer
  const cancel=()=>clearTimeout(timer)
  const audition=()=>{cancel();timer=setTimeout(()=>{if(b.isConnected)over(b.dataset.value)},95)}
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'&&!e.buttons)audition()})
  b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))audition()})
  for(const event of ['pointerdown','pointerleave','pointercancel','blur','click'])b.addEventListener(event,cancel)
  b.addEventListener('click',()=>apply?.(i))
 })
}
export function elements(buttons){
 buttons.forEach((b,i)=>{
  const text=b.textContent;b.innerHTML=layerSymbol(i);b.append(el('span','',text))
  b.onpointerenter=()=>animateLayer(b,i)
  b.onfocus=()=>{if(b.matches(':focus-visible'))animateLayer(b,i)}
 })
}
export function inlineLyrics(stage,get){
 const b={i:1,stage,indices:[0,0,0,0]}
 const refresh=()=>{
  const {line,face,mode}=get()
  b.face=face
  b.indices[3]=Math.max(0,txt.indexOf(mode))
  lines=lines.map((l,i)=>{
    const text=line(i-1)||line(0)||'Lyric Motion'
    const n=text.trim().split(/\s+/).length
    return {...l,text,starts:Array.from({length:n},(_,j)=>j/n)}
  })
 }
 refresh();lyricPanel(b)
 decorate($('lyricMotion'),3,key=>{refresh();b.indices[3]=txt.indexOf(key);b.play()},i=>{b.indices[3]=i})
 return ()=>{refresh();b.reset()}
}
window.studioRail=doc=>{
 const stage=doc.getElementById('sampleRail')
 if(!stage)return
 if(!library.length){const all=editions();library=[0,1,3,4,5,18,6,2].map(j=>({...all[j],art:all[j].proof(384)}))}
 const b={i:0,stage,size:96,indices:[3,0]}
 recordPanel(b)
 const rail=doc.querySelectorAll('#swaps button'),motion=doc.querySelectorAll('#moods button')
 ;[rail,motion].forEach((buttons,k)=>buttons.forEach((button,i)=>{
  bind(button,k,i)
  button.addEventListener('click',()=>{b.indices[k]=i;k?b.browse(1):b.flip(1)})
 }))
 return {sync(){[rail,motion].forEach((list,k)=>b.indices[k]=Math.max(0,[...list].findIndex(t=>t.classList.contains('on'))))}}
}
