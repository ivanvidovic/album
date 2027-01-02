import {withTitleStyle} from './brand.js'
import {beginLayer} from './layers.js'
import {isBloom} from '../../albums/night-bloom/project.js'
import {aspectPose} from '../../albums/night-bloom/lettering.js'
import {drawBloom} from '../../albums/night-bloom/scene.js'
import {plate} from './editions.js'
import {registration} from '../engine/registration.js';
import {drawType} from './letter-motion.js';
import {closing,sample,impressions} from '../engine/cycle.js';
import {warmTransition,strokeQueue} from '../engine/transfer.js';
import {clamp,canvas,levelAt,mod,imageKey} from '../engine/scene.js';
import {exposure,cpuSurface,surfaces,mapping} from '../engine/surface.js';
import {compositor} from '../engine/compositor.js';

import {album} from './project-defaults.js';
import {plot,loopFeatures} from './analysis.js';
import {sectionAt} from './sequence.js';
export function framing(s,tall){
 const [W,H]=tall?[1080,1920]:[1920,1080],key=tall?'tall':'wide';
 const area=s.board||{x:0,y:0,width:W,height:H};
 const z=s[key+'Zoom']/100,dx=(1-z)*(area.x+area.width*(.5-s[key+'X']/200)),dy=(1-z)*(area.y+area.height*(.5-s[key+'Y']/200));
 return {W,H,z,dx,dy,ox:tall?-420:0,oy:tall?426:0}
}
export function lineAt(state,f){
 if(!state.lines?.length)return null;
 const l=state.lines[levelAt(state.lines,f)];return f>=l.frame&&f<l.end?l:null
}
// Locate the same point of the artwork in either print layout. The CSS
// jacket crops the outer edges, so just the short dimension sets scale.
export function sleeveCamera(s,width,height){
 const b=s.board,{z,dx,dy,ox,oy}=framing(s,b.tall)
 const k=Math.min(width,height)/Math.min(b.width,b.height)
 return {scale:k*z,x:width/2+k*(dx+ox*z-b.x-b.width/2),
  y:height/2+k*(dy+oy*z-b.y-b.height/2)}
}
// A single live sky sample can feed both apertures in Compare. Offscreen
// renders use their own plate so thumbnail clocks never evict the live sky.
const liveSkies=new WeakMap()
// Warm the same immutable plate cache used by the print pass. Even a
// straight cut needs decoded pixels. Yield after each new mask.
const pendingPlates=new WeakMap()
function warmPlates(scene,cues,index,at){
 const next=cues[index+1]
 if(!next||!scene.plate)return
 const key=[index,next.values,scene.photos?.revision].join('/')
 if(pendingPlates.get(scene)===key)return
 pendingPlates.set(scene,key)
 const jobs=[]
 for(let i=index+1;i<=index+3&&cues[i]&&cues[i].frame-at<=288;i++){
  const values=cues[i].values
  values.forEach((value,j)=>{if(value!==cues[i-1].values[j])jobs.push([j,value])})
 }
 function run(){
  if(pendingPlates.get(scene)!==key||!jobs.length)return
  const [i,n]=jobs.shift()
  scene.plate(i,n)
  if(jobs.length)schedule()
 }
 function schedule(){
  if(globalThis.requestIdleCallback)requestIdleCallback(run,{timeout:120})
  else setTimeout(run,24)
 }
 schedule()
}
export function output(dest,scene,nativeTall,forceCPU=false){
 let tall=nativeTall
 const {art,grain}=scene,drive=art.createDrive?.(art),imprintBrand=art.imprintBrand;let W=dest.width,H=dest.height;
 let logicalW=tall?1080:1920,logicalH=tall?1920:1080;
 let px,left,top;
 let [stock,press,film]=surfaces(art,grain,Math.max(W/logicalW,H/logicalH));
 const base=canvas(W,H),mask=canvas(logicalW,logicalH),mg=mask.getContext('2d',{willReadFrequently:true});
 let gpu=null,g=null,prior='',mode='Canvas 2D',device='Software',lost=false;
 if(!forceCPU){
  try{gpu=compositor(dest);gpu.warm(base,mask,stock,press,film);mode=gpu.name;device=gpu.device;
   dest.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true})
  }catch(e){if(!dest.getContext('2d'))throw e}
 }
 // Run the CPU compositor on the same offscreen raster target in the
 // viewer and during export. Screen presentation is a single 1:1 blit.
 const display=!gpu&&dest.isConnected?dest.getContext('2d',{alpha:false,willReadFrequently:true}):null;
 g=(gpu||display?base:dest).getContext('2d',{alpha:false,willReadFrequently:!gpu||/swiftshader|llvmpipe|software/i.test(device)});
 let cpu=cpuSurface(stock,press,film);
 function resize(w,h){
  if(W===w&&H===h)return false
  endTravel()
  const previous=[stock,press,film]
  W=w;H=h
  base.width=dest.width=W;base.height=dest.height=H
  ;[stock,press,film]=surfaces(art,grain,Math.max(W/logicalW,H/logicalH))
  if(gpu)gpu.resize(base,previous,[stock,press,film])
  else cpu=cpuSurface(stock,press,film)
  return true
 }
 const print=registration(scene),labels=dest.isConnected?[]:null;
 const paint=impressions(scene,1),strokes=strokeQueue(scene);
 const livePlate=dest.isConnected
 const sky=livePlate&&liveSkies.get(scene)||{}
 if(livePlate)liveSkies.set(scene,sky)
 function orient(value){
  if(value===tall)return
  tall=value
  logicalW=tall?1080:1920;logicalH=tall?1920:1080

  mask.width=logicalW;mask.height=logicalH;prior=''
  gpu?.reallocate(mask)
 }
 // One master plate. Only the aperture, sun and horizon move. The paper
 // extends with a central strip clear of the artist and title lockups.
 function landscape(s,u,seconds,k,caption,layer,density,ahead){
  if(k){
   g.drawImage(art.paper,422,0,1076,420,422,-420,1076,420)
   g.drawImage(art.paper,422,630,1076,450,422,1080,1076,450)
  }
  scene.mount(g,'paper')
  const key=[u,seconds,s.sky,s.motion,s.skySeed,s.skyOffset,s.evolution,density].join('/')
  if(key!==sky.key){
   sky.tile??=canvas(1018,422)
   const ctx=sky.tile.getContext('2d')
   ctx.setTransform(1,0,0,1,-452,-36)
   const begun=performance.now()
   scene.banks(ctx,u,seconds,s.sky*s.motion*.01,false,s,density,ahead)
   // Cost at full sampling density. A slow single frame cannot trigger
   // repeated quality changes. Only adaptive playback uses this estimate.
   if(livePlate&&!ahead){
    const measured=Math.min(65,(performance.now()-begun)*density*density)
    sky.cost=sky.cost==null?measured:.91*sky.cost+.09*measured
    if(sky.cost>12)sky.lighter=true
    else if(sky.cost<5)sky.lighter=false
   }
   sky.key=key
  }
  const width=1018,height=422+256*k,top=36-256*k
  const skyPose=layer('sky',962,267)
  g.save();g.translate(452,top);g.scale(width/1018,height/422)
  g.translate(-452,-36);g.clip(scene.clip)
  const portion=width*422/height
  g.drawImage(sky.tile,(1018-portion)/2,0,portion,422,452,36,1018,422)
  g.restore()
  if(skyPose)g.restore()
  const sunPose=layer('sun',962,471.5)
  g.drawImage(art.sun,626,139,674,316)
  if(caption){
   const bounds=[g.getTransform(),452,top,width,height]
   g.save();g.beginPath();g.rect(452,top,width,height);g.clip()
   if(tall)g.translate(420,-426)
   const typePose=layer('lyrics',962,471.5)
   caption(bounds)
   if(typePose)g.restore()
   g.restore()
  }
  if(sunPose)g.restore()
 }
 let imprint=null,under=null,over=null,refresh=null,inkKey=''
 function releaseType(){under=over=refresh=null}
 let inkJob=null,inkMix=1
 function endTravel(){inkJob=null;inkMix=1;imprint=null;inkKey='';releaseType();strokes.release()}
 // Artwork stays on the edit clock. Between its frames only update the
 // lettering, retaining the original sky clip and the foreground occlusion.
 function updateType(frame){
  if(!refresh||lost)return false
  refresh(frame);return true
 }
 function plateContext(ctx,alpha){
  if(ctx?.canvas.width===W&&ctx.canvas.height===H)return ctx
  return canvas(W,H).getContext('2d',{alpha,willReadFrequently:!gpu})
 }
 function surface(s,f,values,view,enabled,length,hold,job=null){
  const exp=mapping(exposure(f,s,24,length),s,px*view.z,left+px*view.dx,top+px*view.dy,tall);
  const key=imageKey(values,album.panelIds);
  exp.material.on=!!(enabled&&s.independent);
  if(exp.material.on&&prior!==key){
   const {ox,oy}=view;prior=key;
   mg.resetTransform();mg.fillStyle='black';mg.fillRect(0,0,logicalW,logicalH);mg.imageSmoothingEnabled=false;
   mg.translate(ox,oy);mg.drawImage(scene.mapFor(values),0,0);
   if(gpu)gpu.changed(mask);
   else{let d=mg.getImageData(0,0,logicalW,logicalH).data;mask.ids??=new Uint8Array(logicalW*logicalH);for(let i=0;i<mask.ids.length;i++)mask.ids[i]=d[i*4]>>5}
  }
  if(gpu&&livePlate){
   gpu.present(base,stock,press,film,exp,mask)
  }else if(gpu){
   gpu.begin(mask);gpu.changed(base);gpu.drawImage(base,0,0,W,H);gpu.end(stock,press,film,exp,mask);
  }else cpu(g,exp,exp.material.on?mask:null,display,hold,job);
 }
 function draw(f,state,clock,provided=null,local=null,overrideText=null){
  if(lost)throw Error('Graphics context lost');
  const masterLoop=state.settings.board?.id==='canvas'
  if(masterLoop)provided=null
  const pose=state.sleevePose
  orient(pose?state.settings.board.tall:nativeTall)
  const between=pose&&pose.progress<1
  const shifting=between&&pose.from.board.tall!==tall
  scene.photos?.use(state.settings.fills)
  const lens=state.immersion
  const portraitMix=lens!=null?+tall+(clamp((1-W/H)*2.3,0,1)-Number(tall))*lens:shifting?(tall?pose.progress:1-pose.progress):+tall
  const s=between?{...state.settings}:state.settings
  if(between)for(const key of ['plateX','plateY','motifScale','amount','carX','carY','carSize','skyOffset','sky','markWidth','taper','paint','drift','ride','roll','evolution','scatter','interval','pace','motion','phase','odometer','wiggle']){
   const a=pose.from[key],b=s[key]
   if(Number.isFinite(a)&&Number.isFinite(b))s[key]=a+(b-a)*pose.progress
  }
  const view=framing(s,tall),{W:w,H:h,z,dx,dy,ox,oy}=view;
  const board=s.board,loop=board?board.loop:tall;
  px=Math.max(W/logicalW,H/logicalH);
  left=(W-logicalW*px)*.5;top=(H-logicalH*px)*(board&&tall?.25:.5);
  if(pose){
   const a=sleeveCamera(pose.from,W,H),b=sleeveCamera(s,W,H),u=pose.progress
   px=(a.scale+(b.scale-a.scale)*u)/z
   left=a.x+(b.x-a.x)*u-px*(dx+z*ox)
   top=a.y+(b.y-a.y)*u-px*(dy+z*oy)
  }
  if(lens!=null){
   // A square expands from exactly the jacket crop, including its binding.
   // Keep a uniform world scale and extend the paper beyond the print edges.
   let scale=1
   if(state.cover||s.signal)scale*=1+lens*(Math.max(W/board.width,H/board.height)/Math.min(W/board.width,H/board.height)-1)
   px*=scale;left=W/2+(left-W/2)*scale;top=H/2+(top-H/2)*scale
  }
  const [lo,hi]=state.renderRange||state.skyRange||clock.range||state.range||[0,clock.frames];
  const start=clamp(s.canvasStart||0,0,Math.max(0,clock.frames-1)),duration=Math.round(s.seconds*24);
  const phase=mod(local??f-start,duration),p=phase/duration;
  const inside=f>=lo&&f<=hi||lo===0&&hi===clock.frames;
  const live=state.motionFrame!=null
  const period=live?clock.frames:loop?duration:inside?Math.max(1,hi-lo):0;
  const physical=live?mod(state.motionFrame,clock.frames):loop?phase:inside?f-lo:f;
  const at=masterLoop?clamp(state.coverFrame??0,0,clock.frames-1):loop?clamp(start+(s.cycleLooks?phase:0),0,clock.frames-1):clamp(f,0,clock.frames-1);
  const flower=isBloom(state)
  const layout=flower?{order:[2,1,0,3,4,5]}:album
  const now=sample(state.cues,at,clock.frames,layout,provided),{idx,cue}=now;
  const tail=loop&&s.cycleLooks&&!provided?closing(state.cues,start,duration,phase,clock.frames):null;
  const head=tail&&(tail.mix||dest.isConnected&&phase>=duration-tail.span-48)?sample(state.cues,start,clock.frames,layout,null,duration-phase):null;
  if(!flower&&state.edition==null&&dest.isConnected&&!provided&&!s.signal&&!state.cover&&(!loop||s.cycleLooks)){
   const next=state.cues[idx+1];
   if(next&&next.frame-at<=(live?216:96)){
    warmTransition(scene,cue,next,undefined,1)
    if(live)warmPlates(scene,state.cues,idx,at)
   }
  }
  const values=tail?.mix===1?head.values:now.values;
  const span=Math.max(1,hi-lo)
  const skyPhase=live?physical/clock.frames:loop?p:mod(f-lo,span)/span
  const skySeconds=live?clock.frames/24:loop?s.seconds:span/24
  let opening=null,join=null
  if(between){
   const old=pose.from.board,frames=old.count
   const a=mod((old.loop?clock.elapsedFrame:f)-old.start,frames)
   const pos=old.loop?clamp(old.start+(pose.from.cycleLooks?a:0),0,clock.frames-1):f
   if(!masterLoop&&pos!==at&&!provided){
    opening=sample(state.cues,pos,clock.frames,layout,null)
    join={mix:pose.progress,kind:'step',seed:19,stroke:0}
   }
  }
  if(!state.thumbnail&&(!tall||state.soloCanvas))scene.show(values);
  g.resetTransform();g.fillStyle='#e5d9b6';g.fillRect(0,0,W,H);g.save();g.translate(left,top);g.scale(px,px);g.translate(dx,dy);g.scale(z,z);
  const special=flower||!!s.signal||!!state.cover||state.edition!=null;
  if(labels)labels.length=0;
  const behind=!special&&s.place!=='flat'&&s.lyricMode&&s.lyricMotion==='crawl'&&overrideText==null;
  let when=state.typeFrame??at,clip=null,letterMatrix=null,region=null
  // A crawl repaints only the transformed sky aperture. Retain the original
  // clipping path for rotated layers and bleed two pixels for antialiasing.
  function aperture([m,x,y,w,h]){
   const cx=m.a*x+m.c*y+m.e,cy=m.b*x+m.d*y+m.f
   const l=Math.max(0,Math.floor(cx+Math.min(0,m.a*w)+Math.min(0,m.c*h))-2)
   const t=Math.max(0,Math.floor(cy+Math.min(0,m.b*w)+Math.min(0,m.d*h))-2)
   const r=Math.min(W,Math.ceil(cx+Math.max(0,m.a*w)+Math.max(0,m.c*h))+2)
   const b=Math.min(H,Math.ceil(cy+Math.max(0,m.b*w)+Math.max(0,m.d*h))+2)
   return r>l&&b>t?[l,t,r-l,b-t,l,t,r-l,b-t]:null
  }
  function copyInk(ctx,pic){
   if(region)ctx.drawImage(pic,...region)
   else ctx.drawImage(pic,0,0)
  }
  const interpolate=!(s.surfaceInk>=0&&behind)&&livePlate&&state.liveLetters&&state.subframes!==false&&s.caption&&s.lyricMode&&
   (behind||!loop||state.listening)&&!between&&!overrideText&&W*H<=6400000
  refresh=null
  if(!interpolate)releaseType()
  function lettering(bounds){
   if(interpolate){
    clip=bounds;letterMatrix=g.getTransform()
    region=bounds?aperture(bounds):null
    under=plateContext(under,false);copyInk(under,g.canvas)
   }
   paintLetters()
  }
  // Resolve the aperture once for the illustration and the lyric baseline.
  let bloomBox
  if(flower&&!s.signal&&!state.cover){
   const origin=between?pose.from.board:board
   const width=origin?.width??w,height=origin?.height??h
   const k=board?Math.min(board.width,board.height):Math.min(width,height)
   const reveal=state.bloomOpen??(state.listening||state.thumbnail&&state.sleevePose?0:1)
   const w0=k+(width-k)*reveal,h0=k+(height-k)*reveal
   const mix=lens??0
   // Express both centers in the common camera space before interpolating.
   const offset=origin?origin.y+height/2-(origin.tall?426:0)-540:0
   const cy=oy+540+offset*reveal
   bloomBox={layout:state.bloomLayout??(lens!=null?aspectPose(W/H)*mix:aspectPose(width/height)*reveal),w:w0+(W/px/z-w0)*mix,h:h0+(H/px/z-h0)*mix,
    x:ox+960+((W*.5-left)/px/z-dx/z-ox-960)*mix,
    y:cy+((H*.5-top)/px/z-dy/z-cy)*mix}
  }
  function paintLetters(){
   if(s.lyricMode&&sectionAt(state,when)?.tags?.some(t=>t.toLowerCase()==='no lyrics'))return;
   // A temporary editing loop never changes a file's lyric timing.
   const range=state.lyricFlow?[0,clock.frames]:state.renderRange||state.marqueeRange||(board?[board.start,board.start+board.count]:[0,clock.frames]);
   const arc=tall?{...album.typeArc,top:206,x:album.typeArc.x-420,y:album.typeArc.y+426,floor:album.typeArc.floor+426}:album.typeArc;
   const flat=board&&(special||s.place==='flat'||s.lyricMotion==='scroll');
   if(flat){
    g.save()
    const inset=state.edition!=null&&!state.cover&&!s.signal
    const width=bloomBox?.w??(inset?Math.min(board.width,board.height):board.width),height=bloomBox?.h??(inset?width:board.height)
    const left=bloomBox?bloomBox.x-width/2:inset?ox+960-width/2:board.x,top=bloomBox?bloomBox.y-height/2:inset?oy+540-height/2:board.y
    g.translate(left,top)
    const from=labels?.length;
    drawType(g,state,when,width,height,special,lineAt(state,when),arc,overrideText,labels,scene,range);
    if(labels)for(let i=from;i<labels.length;i++){const r=labels[i];r.y+=top
     if(r.circle){r.circle.x+=left;r.circle.y+=top}
     else{r.left+=left;r.right+=left;if(r.center!=null)r.center+=left;for(const stop of r.stops||[])stop.x+=left}}
    g.restore()
   }else drawType(g,state,when,w,h,special,lineAt(state,when),arc,overrideText,labels,scene,range)
  }
  if(bloomBox){
   const dim=bloomBox
   const features=loop&&!live?loopFeatures(clock.features,start,duration):clock.features
   const index=clamp(Math.floor(loop&&!live?phase:f),0,(features?.N||1)-1)
   const gain=s.gain*.01
   let beat=0
   if(features)for(let j=0;j<5;j++){
    const k=loop&&!live?mod(index-j,features.N):Math.max(0,index-j)
    beat+=(features.levels[5*k+1]||0)*(5-j)/15
   }
   const closingNow=tail?.mix>0
   const last=closingNow?state.cues[levelAt(state.cues,Math.min(start+duration,clock.frames)-1)]:cue
   const effect=closingNow?{...last,cut:last.cut||tail.kind,seed:tail.seed,variants:null}:cue
   let bloomTo=closingNow?head.values:values
   if(closingNow&&effect.cut==='cut'&&tail.mix<1)bloomTo=now.values
   if(closingNow&&effect.cut==='step'){
    const span=tail.span
    bloomTo=poseAt([{frame:0,values:now.values},{...effect,values:head.values,placement:'start',frame:span,span}],span+phase-(duration-span),layout.order,3*span)
   }
   // Stagger resolves the layer indices in poseAt without a mask. Keep
   // the cue interval available for the corolla's independent movement.
   const bloomFrom=closingNow?now.values:!provided&&idx>0&&effect.cut==='step'?state.cues[idx-1].values:now.before
   const period=loop&&!live?1:Math.max(1,Math.round(clock.frames/480))
   g.save();g.translate(dim.x,dim.y)
   drawBloom(g,{dim,s,layout:dim.layout,phase:loop&&!live?p:mod(live?physical:f,clock.frames)*period/clock.frames,
    features,index,beat:Math.min(1.5,beat*gain*1.65),title:state.name||'Night Bloom',artist:state.artist||'Soft Relay',
    from:bloomFrom,to:bloomTo,mix:closingNow?tail.mix:now.progress,kind:effect.cut,transition:effect})
   g.restore()
  }else if(state.edition!=null&&!s.signal&&!state.cover){
   const scale=Math.min(board?.width??w,board?.height??h)/1000
   const cycles=loop?1:Math.max(1,Math.round(clock.frames/288))
   let moment=live?physical/clock.frames*Math.max(1,Math.round(clock.frames/288)):loop?p:f/clock.frames*cycles
   if(between&&!live){
    const prev=pose.from.board,from=prev.loop?mod(clock.elapsedFrame-prev.start,prev.count)/prev.count:f/clock.frames*Math.max(1,Math.round(clock.frames/288))
    moment=from+(mod(moment-from+.5,1)-.5)*pose.progress
   }
   g.save();g.translate(ox+960,oy+540)
   g.scale(scale,scale);g.translate(-500,-500);
   const levels=clock.features?.levels,at=loop&&!live?start+phase:f
   let energy=0
   if(s.response&&levels){
    for(let j=0;j<5;j++)energy+=(levels[Math.max(0,Math.floor(at)-j)*5+1]||0)*(5-j)/5
    energy=Math.min(1,energy)*(loop&&!live?Math.min(1,p*16,(1-p)*16):1)
   }
   plate(g,state.edition,s,moment,state.name,state.artist,energy);g.restore()
  }else if(state.cover&&clock.cover){
   const pic=clock.cover,area=board||{width:w,height:h,x:0,y:0},sc=Math.max(area.width/pic.width,area.height/pic.height);
   // A custom cover fills this output, including nonstandard aspect ratios.
   g.save();
   g.drawImage(pic,area.x+(area.width-sc*pic.width)/2,area.y+(area.height-sc*pic.height)/2,pic.width*sc,pic.height*sc);g.restore();
  }else if(!s.signal){
   g.save();g.translate(ox,oy);
   if(lens!=null){
    const x=(-left/px-dx)/z-ox,y=(-top/px-dy)/z-oy
    const right=x+W/(px*z),bottom=y+H/(px*z)
    // Extend only the surrounding unprinted stock on unusual device ratios.
    if(x<0||y<0||right>1920||bottom>1080){
     g.save();g.beginPath();g.rect(x,y,right-x,bottom-y);g.rect(0,0,1920,1080);g.clip('evenodd')
     g.fillStyle=g.createPattern(art.paper,'repeat');g.fillRect(x,y,right-x,bottom-y);g.restore()
    }
   }
   const layer=(name,x,y)=>beginLayer(g,state.layerMotion?.[name],clock.features,loop&&!live?start+phase:f,x,y)
   const ahead=livePlate&&live&&state.skyAhead?period:0
   const density=ahead&&state.previewSky?state.previewSky:livePlate&&state.previewSky?Math.min(state.previewSky,Math.max(sky.lighter?2:1,Math.floor(1/(px*view.z)))):1
   landscape(s,skyPhase,skySeconds,portraitMix,behind&&s.caption?lettering:null,layer,density,ahead)
   const back=g
   if(interpolate&&behind){
    over=plateContext(over,true)
    over.resetTransform();over.clearRect(0,0,W,H);over.setTransform(g.getTransform())
    g=over
   }
   const landPose=layer('landscape',960,620)
   g.save()

   let ready
   if(livePlate&&live&&clock.playing&&!provided&&!loop&&!opening&&!tail)ready=strokes.read(state.cues,now,at,clock.frames)
   else strokes.release()
   const patches=ready||(opening?paint(opening,now,join,false):paint(now,head,tail,dest.isConnected))
   print.draw(g,values,patches,physical,s,period)
   g.restore()
   if(landPose)g.restore()
   const roadPose=layer('drive',960,817)
   scene.mount(g,'road')
   const travel=s
   drive.draw(g,(live?physical:loop?phase:f)/24,travel,live||loop?0:lo/24,period/24);
   if(roadPose)g.restore()
   if(s.brand??!tall){
    const brandPose=layer('brand',960,540)
    const area=board?{...board,x:board.x-ox,y:board.y-oy}:{x:0,y:0,width:w,height:h}
    withTitleStyle(g,s,()=>{
     if(lens!=null&&W/H>=1.34){
      const width=W/(px*z),height=H/(px*z)
      imprintBrand(g,{x:960-width/2,y:540-height/2,width,height},art.paper.seal,lens,true)
     }else if(lens==null)imprintBrand(g,area,art.paper.seal,board&&board.id!=='youtube'?(pose?1-pose.progress:1):0)
    })
    if(brandPose)g.restore()
   }
   if(g!==back){
    g=back;g.save();g.resetTransform();g.drawImage(over.canvas,0,0);g.restore()
   }
   g.restore();
  }
  if(s.signal){
   g.save();g.translate(board?.x||0,board?.y||0);
   const features=loop?loopFeatures(clock.features,start,duration):clock.features;
   plot(g,board?.width||w,board?.height||h,s.signal,features,loop?phase:f,s.gain,s.lightInk,flower,s);g.restore()
  }
  if(s.surfaceInk>=0){
   g.save();g.resetTransform();g.globalCompositeOperation='soft-light'
   g.fillStyle='#'+s.surfaceInk.toString(16).padStart(6,'0')
   g.globalAlpha=(s.surfaceAlpha??25)/100;g.fillRect(0,0,W,H);g.restore()
  }
  if((!loop||state.listening)&&s.caption&&!behind)lettering();
  g.restore();
  function style(cue,frame){
   const material=cue.surface?{...s,...cue.surface,...state.localStyle}:s;
   const section=sectionAt(state,frame);
   return section?{...material,texture:material.texture*(section.settings?.mix??100)/100*(section.tags?.some(t=>t.toLowerCase()==='heavy texture')?1.25:1)}:material
  }
  let tone=style(cue,at);
  if(tail?.mix){
   const into=style(head.cue,start);
   if(tone!==into){
    const v=tail.mix;
    const before=tone;
    tone={...(v<.5?tone:into)};
    for(const k of ['texture','grain','flecks','fiber','print','fleckSize','paperSize','inkSize','grainSize'])
     tone[k]=(1-v)*before[k]+v*into[k]
   }
  }
  // A paused Auto frame also prepares the software print for playback.
  // Both apertures keep their own fitted plate, including Canvas without
  // lyrics. A changed crop, material, look or output invalidates it.
  const proof=display&&livePlate&&state.studioPreview
  const rolling=state.travelPrint==='rolling'||interpolate&&state.fastPrint||proof&&state.fastPrint
  if(display&&(proof||interpolate&&state.fastPrint)){
   const id=[idx,px,z,dx,dy,left,top,tall,tone.texture,tone.fiber,tone.grain,tone.flecks,tone.print,tone.inkSize,tone.paperSize,tone.fleckSize,tone.grainSize,tone.independent?JSON.stringify(tone.parts):'',values].join('/')
   if(id!==inkKey){imprint=null;inkJob=null;inkKey=id}
  }
  // Leave the audio clock and the moving jacket free while a software
  // renderer prepares a fresh plate. No partial rows reach the display.
  const split=display&&rolling&&clock.playing&&!state.thumbnail&&
   (state.travelPrint==='rolling'||proof&&state.fastPrint)
  if(!split)inkJob=null
  if(split&&!imprint&&!inkJob){
   const pending=canvas(W,H)
   const job=inkJob={current:()=>inkJob===job,publish(){
    if(inkJob!==job)return
    inkJob=null;imprint=pending;inkMix=0
   }}
   surface(tone,physical,values,view,!special,period,pending.getContext('2d'),job)
  }
  function addPaper(partial=false){
   if(!imprint)return
   display.save();display.globalAlpha=inkMix
   if(partial)copyInk(display,imprint)
   else display.drawImage(imprint,0,0)
   display.restore()
  }
  if(display&&(inkJob||imprint&&(state.travelPrint==='use'||rolling))){
   display.drawImage(g.canvas,0,0)
   inkMix=split?Math.min(1,inkMix+.25):1
   addPaper()
  }else{
   inkMix=1
   if(!state.travelPrint&&!rolling&&!proof)imprint=null
   const hold=display&&(state.travelPrint==='press'||rolling||interpolate||proof)
   if(hold){
    if(!imprint)imprint=canvas(W,H)
    else imprint.getContext('2d').clearRect(0,0,W,H)
   }
   surface(tone,physical,values,view,!special,period,hold?imprint.getContext('2d'):null)
  }
  if(letterMatrix)refresh=frame=>{
   when=frame
   if(labels)labels.length=0
   g.save();g.resetTransform();copyInk(g,under.canvas)
   if(clip){
    const [matrix,x,y,w,h]=clip
    g.setTransform(matrix);g.beginPath();g.rect(x,y,w,h);g.clip()
   }
   g.setTransform(letterMatrix);paintLetters();g.restore()
   if(behind)copyInk(g,over.canvas)
   if(display){
    copyInk(display,g.canvas)
    addPaper(true)
   }else surface(tone,physical,values,view,!special,period,null)
  }
 }
 // The first upload or readback can change the raster backend.
 // Warm that path once before delivering frame zero.
 let warmed=false;
 function present(...args){
  if(!warmed){if(!livePlate&&!args[1].thumbnail)draw(...args);warmed=true}
  draw(...args)
 }
 return {resize,endTravel,updateType,releaseType,get hasPrint(){return !!imprint},draw:present,labels,mode,device,canvas:dest,release(){inkJob=null;strokes.release();if(gpu)dest.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();base.width=1;mask.width=1}}
}
