import {lyricBoundary,maskWords} from './lyric-style.js'
import {handoff} from './continuity.js'
import {wordMask} from './word-mask.js'
import {paintGlyph,curve,hex,setting} from './type-ink.js'
import {flowSpec,phrasePace} from './flow.js'
import {editionPalette} from './editions.js'
import {readingCue,scrollPose,balancedRuns,wordAt} from './reading.js';
import {marqueeRuns} from './marquee.js';
import {clamp,levelAt,hash} from '../engine/scene.js';
import {border} from './silhouette.js'
import {font,patterned,libraryInfo} from '../../assets/fonts/library.js';
import {wordStarts} from './lyrics.js';
let fontsRevision=0;
globalThis.document?.fonts?.addEventListener('loadingdone',()=>fontsRevision++);
const documentFonts=()=>fontsRevision;
// Per-context only. Drop measurements on font loads, font changes or a
// different direction. Export and editing passes keep their original layout.
const liveRuns=new WeakMap()
function textCache(g,s,ratio){
 const key=[fontsRevision,g.font,g.direction,g.fontKerning,ratio,s.spacing,s.pattern].join('|')
 let cached=liveRuns.get(g)
 if(!cached||cached.key!==key||cached.glyphs.size>1024){
  cached={key,glyphs:new Map(),scroll:new Map()}
  liveRuns.set(g,cached)
 }
 return cached
}
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
const units=t=>segmenter?Array.from(segmenter.segment(t),v=>v.segment):Array.from(t)
const cap=x=>clamp(x,0,1),smooth=x=>x*x*(3-2*x);

// The center belongs to the artwork. A baseline offset changes only the
// radius. Advance along the path is measured in artwork pixels, so tracking
// and the font stay intact until the available arc is shorter than the line.
export function arcPath(guide,offset){
 const {x,y,floor}=guide;
 const radius=Math.max(y-floor+1,guide.radius+guide.clearance-offset);
 const limit=2*radius*Math.acos((y-floor)/radius);
 return {radius,limit,x,y,top:y-radius,point(distance,normal=0){
  const a=distance/radius,d=radius+normal;
  return [x+d*Math.sin(a),y-d*Math.cos(a),a]
 }}
}

// All lettering, including font previews and inline edits, shares this layout.
export function drawType(g,state,f,w,h,plain,line,guide,overrideText=null,labels=null,scene=null,window=null,miniature=0){
 const s=state.settings,lines=state.lines,editing=state.directType
 if(editing){line=lines[editing.index];overrideText=editing.text||'​'}
 const chorus=s.bloomPhrasing&&state.artwork==='night-bloom'&&state.sections?.some(p=>p.type==='Chorus'&&p.from<=f&&f<p.to)
 const style=overrideText!=null||!s.lyricMode?'hold':chorus?'karaoke':(s.lyricMotion||'hold');
 const fixed=style==='hold'&&s.lyricMode&&overrideText==null;
 if(plain&&s.userArc&&s.place==='arc'){
  const r=Math.min(w,h)*.32
  guide={x:w/2,y:h*.54,radius:r,clearance:r*.1,floor:h*.54,top:4}
 }
 const reveal=editing?1:cap(state.lyricReveal??1)
 const boundary=lyricBoundary(s,guide,!plain&&overrideText==null)
 if(reveal===0||boundary==='cut'&&reveal<.5)return
 const effect=s.lyricMode&&s.highlightMode>=0?s.highlightMode:-1
 const highlight=fixed&&s.fixedWords&&effect<0
 const useFlow=style!=='crawl'&&s.lyricMode&&overrideText==null&&s.normalizeLyrics!==false&&state.lyricFlow&&lines?.length
 const inspect=editing?null:state.flowInspect
 if(useFlow&&inspect?.compare&&!inspect.peek&&inspect.reference&&inspect.opacity){
  g.save();g.globalAlpha*=inspect.opacity
  drawType(g,{...state,flowInspect:{...inspect,peek:true}},f,w,h,plain,line,guide,null,null,scene,window,miniature)
  g.restore()
 }
 const spec=useFlow&&(inspect?.peek&&inspect.reference||flowSpec(state,s.board?.id||'youtube'))
 const pacing=spec&&phrasePace(spec,lines,levelAt(lines,f),f,window)
 if(pacing)line=pacing.line
 if(s.lyricMode&&overrideText==null&&style!=='crawl'&&!state.heldFrame){
  const i=lines?.length?levelAt(lines,f):0,a=lines?.[i]
  const tail=pacing?.tail??(a&&!fixed&&s.normalizeLyrics!==false?clamp(Math.round(8+a.text.trim().length*1.45)-(a.end-a.frame),3,14):0)
  const carry=handoff(state,f,style,window,tail)
  if(carry&&style!=='scroll'){
   // Hold the final fully rendered frame including the last impression.
   return drawType(g,{...state,heldFrame:true},carry.end-1,w,h,plain,carry,guide,null,labels,scene,window,miniature)
  }
  if(carry&&pacing)pacing.line=carry
 }
 const speed=(setting(s,style+'Rate')/100||1)*(pacing?.rate||1),easing=s[style+'Ease']||0,power=(s[style+'Power']??100)/100
 const fadeSpan=Math.min(12,Math.max(1,Math.round(4/speed)))
 const area=s.fitMode||0,margin=s.fitPad||0
 const custom=area===4,object=area===3,art=object&&!plain&&guide&&!s.fitTarget
 const baseWidth=art?guide.radius*2:object?Math.min(w,h)*(s.fitTarget?.88:.62):area===1?Math.min(w,h):w
 const limit=area===5?Infinity:Math.max(1,baseWidth*(s.fitWidth??90)/100-margin*2)
 const styled=miniature||s.typeGlow||s.keyWidth||s.typeFill>=0||s.typeOpacity!=null||effect>0||s.emphasis
 const inkRoom=(effect===6?2*(s.knockPad??5):0)+(s.keyWidth||0)*(s.keySide===0?0:s.keySide===2?2:1)
 const spring=x=>curve(easing,cap(x))
 const normalized=s.normalizeLyrics!==false&&s.lyricMode&&overrideText==null&&!fixed;
 // Only dissolve directly adjoining cues. Leave instrumental gaps empty.
 if(fixed&&s.fixedFade&&line&&f-line.frame<fadeSpan){
  const previous=lines[lines.indexOf(line)-1];
  if(previous?.end===line.frame&&(!window||previous.end>window[0])){
   const u=1-Math.min(1,power)*(1-curve(easing||1,cap((f-line.frame+1)/Math.min(fadeSpan,line.end-line.frame))));
   const copy={...state,flowInspect:inspect?{...inspect,compare:false}:null,settings:{...s,fixedFade:false}};
   if(u<1){
    g.save();g.globalAlpha*=1-u;
    drawType(g,copy,previous.end-1,w,h,plain,previous,guide,null,null,scene,window,miniature);
    g.restore()
   }
   g.save();g.globalAlpha*=u;
   drawType(g,copy,f,w,h,plain,line,guide,null,labels,scene,window,miniature);
   g.restore();return
  }
 }
 if(normalized&&!pacing)line=readingCue(lines,f,window);
 const hold=style==='hold',text=overrideText??(s.lyricMode?line?.text:s.text);
 if(!s.caption||!editing&&(style==='scroll'||style==='crawl'?!lines?.length:!text?.trim()))return;
 const repertoire=libraryInfo.get(s.face)?.name==='Handjet'?[text,...(lines||[]).map(l=>l.text)].join(' '):''
 const [family,weight,ratio]=font(s,s.face,repertoire),ink=s.letterColor||(plain?'#fbf4da':hold?'#373439':'#302d2b');
 const size=s.size;
 g.save();g.font=weight+' '+size+'px '+family+',serif';g.textAlign='center';g.textBaseline='alphabetic';
 const prepared=state.liveLetters?textCache(g,s,ratio):null
 const glyphs=prepared?.glyphs||new Map();
 const organic=libraryInfo.get(s.face)?.category==='Handwritten & organic'
 function layout(text,max=Infinity,arc=null,ball=false){
  const raw=hold?text:text.trim().replace(/\s+/g,' ')
  const str=units(patterned(raw,s.pattern??1).normalize('NFC')),words=[],chars=[],edges=[0];
  let x=0,k=0,ascent=0;
  for(let c of str){
   let metrics=glyphs.get(c);if(!metrics){metrics=g.measureText(c);glyphs.set(c,metrics)}
   const width=Math.max(2,metrics.width*ratio+s.spacing-(pacing?.tracking||0));
   if(arc||ball)ascent=Math.max(ascent,metrics.actualBoundingBoxAscent||0);
   const prev=chars.at(-1)
   if(prev?.k===k&&!organic&&s.spacing>=0&&/^[a-zA-ZÀ-ɏ]{2}$/u.test(prev.c+c)){
    const space=(prev.width+width)*.5-(prev.metrics.actualBoundingBoxRight+metrics.actualBoundingBoxLeft)*ratio
    const pair=prev.c+c
    let pairMetrics=glyphs.get(pair)
    if(!pairMetrics){pairMetrics=g.measureText(pair);glyphs.set(pair,pairMetrics)}
    const kern=(pairMetrics.width-prev.metrics.width-metrics.width)*ratio
    const curvature=arc?Math.min(.045*size,size*(prev.width+width)*.06/Math.max(1,arc.radius)):0
    const crowd=Math.max(0,Math.min(size*.04,inkRoom*.42-space))
    x+=clamp(kern+crowd+curvature,-size*.045,size*.065)
    edges[edges.length-1]=x
   }
   edges.push(x+width)
   if(/\s/u.test(c)){x+=width;if(words[k])k++;continue}
   words[k]??={a:x};words[k].b=x+width;
   chars.push({c,x:x+width*.5,k,width,metrics});x+=width
  }
  let span=x
  if(s.fitUniform&&Number.isFinite(max)&&s.lyricMode){
   const section=state.sections?.find(p=>p.from<=f&&p.to>f)
   for(const l of lines){
    if(section&&(l.frame<section.from||l.frame>=section.to))continue
    const str=patterned(l.text,s.pattern??1)
    let width=0
    for(const c of str){let m=glyphs.get(c);if(!m){m=g.measureText(c);glyphs.set(c,m)}width+=Math.max(2,m.width*ratio+s.spacing)}
    span=Math.max(span,width)
   }
  }
  let cut=-1,split=0,end=0
  if(s.fitWrap&&hold&&!arc&&x>max&&words.length>1&&!s.fitUniform){
   for(let j=1;j<words.length;j++){
    if(!words[j]||!words[j-1])continue
    const a=words[j-1].b,b=words[j].a
    if(Math.max(a,x-b)<span){cut=j;span=Math.max(a,x-b);split=b;end=a}
   }
  }
  if(s.emphasis&&line)for(const [key,o] of Object.entries(s.emphasis)){
   if(key.startsWith(line.frame+'/')&&o.scale>1)span=Math.max(span,x+(o.scale-1)*size)
  }
  let scale=Math.min(pacing?.scale||1,max/Math.max(1,span+inkRoom));
  // Fit the lettering inside the top of the frame at extreme outward offsets.
  // The marker stays on the same radial normal as its word, even at the edge.
  const marker=ball?clamp(size*.189,6.5,17)*s.ball/100:0;
  if(arc&&area!==5){
   const height=ball?Math.max(ascent,.69*size)+2.55*marker:ascent;
   // Keep the fixed gap and keyline in pixels even if the type fits smaller.
   scale=Math.min(scale,Math.max(1,arc.top-(ball?((guide.top??36)+11):2))/Math.max(1,height));
  }
  for(const v of chars){
   const word=words[v.k]
   v.left=(v.x-v.width*.5-word.a)/(word.b-word.a);v.frac=v.width/(word.b-word.a)
   v.row=cut<0?0:v.k<cut?-1:0
   v.x=(v.x-(cut<0?x:v.row?end:split+x)*.5)*scale
  }
  let stops
  if(labels){
   const source=units(text),mapping=[];let offset=0,n=0,space=false
   for(const char of source){
    const empty=/\s/u.test(char)
    if(!hold&&empty&&(!n||space)){offset+=char.length;continue}
    mapping.push({index:offset,x:edges[Math.min(n,edges.length-1)]})
    offset+=char.length;space=empty;n+=units(patterned(char,s.pattern??1)).length
   }
   mapping.push({index:offset,x})
   stops=mapping.map(p=>{const row=cut>=0&&p.x<=end?-1:0
    return {index:p.index,row,x:(p.x-(cut<0?x:row?end:split+x)*.5)*scale}})
  }
  return {stops,chars,scale,ascent:ascent*scale,marker:Math.min(arc?.top??Infinity,Math.max(Math.min(6,marker),marker*scale)),width:(cut<0?x:span)*scale,at:words.map(o=>(o.a+o.b-x)*.5*scale)}
 }
 const mask=[],outlines=[]
 // Store transforms relative to the first glyph. A moving word reuses its contour.
 function collect(ctx,ch,width,side,color,opacity,join,em){
  const m=ctx.getTransform(),last=outlines.at(-1),alpha=ctx.globalAlpha
  if(!m.is2D||!Number.isFinite(m.a)||Math.abs(m.a*m.d-m.b*m.c)<1e-9)return
  if(last&&last.key===wordKey&&last.font===ctx.font&&last.alpha===alpha&&last.args[0]===width&&last.args[2]===color){
   const q=last.inverse.multiply(m)
   if(Math.abs(q.f)<em*1.5&&Math.abs(q.e)<em*22){
    last.run.push([ch,...[q.a,q.b,q.c,q.d,q.e,q.f].map(n=>Math.round(n*10000)/10000)])
    return
   }
  }
  outlines.push({m,inverse:m.inverse(),key:wordKey,alpha,font:ctx.font,blur:ctx.shadowBlur,shadow:ctx.shadowColor,
   args:[width,side,color,opacity,join,em],run:[[ch,1,0,0,1,0,0]]})
 }
 let wordKey

 function flush(arc=null){
  for(const o of outlines){
   g.save();g.setTransform(o.m);g.font=o.font;g.globalAlpha=o.alpha
   g.shadowColor=o.shadow;g.shadowBlur=o.blur
   border(g,o.run[0][0],...o.args,o.run.length>1?o.run:null)
   g.restore()
  }
  outlines.length=0
  if(mask.length)wordMask(g,mask.splice(0),s,size,ratio,arc)
 }
 let context,hit
 function follow(l){
  context=l
  hit=l&&effect>0?wordAt(l,f):null
 }
 follow(line)
 function letter(v,x,y,sc,angle=0){
  if(!styled){g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(sc*ratio,sc);g.fillText(v.c,0,0);g.restore();return}
  const on=hit&&v.k===hit.k&&f>=hit.left&&f<context.end
  const phase=on?curve(easing,cap(hit.phase*Math.max(1,speed*1.4))):0
  const p=!hit||v.k>hit.k?0:v.k<hit.k||f>=context.end?1:on?Math.max(.001,phase):0
  const custom=s.emphasis?.[context?.frame+'/'+v.k]
  if(on&&effect===6){
   mask.push({v,x,y,sc,angle,custom})
   return
  }
  g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(sc*ratio,sc)
  if(on&&effect===5){
   g.fillStyle=hex(s.accentInk??0xffaf55)
   const u=cap((phase-v.left)/v.frac)
   g.fillRect(-v.width/2/ratio-1,size*.13,(v.width/ratio+2)*u,Math.max(.8,size*.05*(s.hitAmount??100)/100))
   g.fillStyle=ink
  }
  if(custom?.weight)g.font=g.font.replace(/^\d+ /,custom.weight+' ')
  wordKey=v.k
  paintGlyph(g,s,v,size,{collect,fit:sc,mode:effect,on,p,phase,left:v.left,frac:v.frac},custom,miniature)
  g.restore()
 }
 // Capture the actual visible run, including the fit scale, clipping,
 // baseline and timing. Only the editor supplies a hit list.
 function markRun(q,index,cx,y,arc=null,row=0,room=q.width){
  if(!labels||!q.stops||g.globalAlpha<.12)return
  const stops=q.stops.filter(v=>v.row===row).map(v=>({...v,x:cx+v.x}))
  if(!stops.length)return
  const left=stops[0].x,right=stops.at(-1).x
  const center=cx-((s.typeAlign??1)-1)*Math.max(0,room-q.width)/2
  labels.push({index,left,right,stops,y,room,center,em:size*q.scale,circle:arc?{x:guide.x,y:guide.y,r:arc.radius}:null})
 }
 const half=Math.min(limit,w)/2,mid=custom?clamp(w*(s.fitX??50)/100,half,w-half):art?guide.x:w/2,baseline=(custom?h*(s.fitY??75)/100:plain?.77*h:276)+s.lift
 const band=(area&&area!==5?limit:plain?w*.87:975)*(s.flatSpan??100)/100
 const alignment=(s.typeAlign??1)-1
 if(style==='scroll'){
  // Rolling rows cross the disc at rest. A cut keeps their baseline and
  // interline spacing intact even when the group is wider than the sun.
  // Keep the lyric at the center at its onset. Time spent between adjacent
  // rows follows their vocal spacing, independently of the playback clock.
  const i=levelAt(lines,f),l=lines[i],after=lines[i+1],before=f<l.frame;
  const next=Math.min(after?.frame??l.end,l.end+24);
  let offset;
  if(normalized){
   const pose=scrollPose(lines,f,speed,window,pacing);
   if(!pose){g.restore();return}
   offset=pose.shift
  }else{
   if(f>next||before&&l.frame-f>20){g.restore();return}
   const t=before?-cap((l.frame-f)/20):cap((f-l.frame)/Math.max(1,next-l.frame));
   const amt=Math.abs(t),a=cap((amt-1+Math.min(1,.82/speed))/Math.min(1,.82/speed));
   offset=Math.sign(t)*(.25*amt+.75*smooth(a))
  }
  if(easing)offset=Math.sign(offset)*spring(Math.abs(offset))
  const gap=size*s.lyricGap/100;
  for(let j=Math.max(0,i-2);j<Math.min(lines.length,i+4);j++){
   if(normalized&&window&&(lines[j].frame>=window[1]||lines[j].end<=window[0]))continue;
   const distance=j-i-offset,abs=Math.abs(distance);
   if(abs>=1.67||j>i&&lines[j].frame>next+24||j<i&&lines[j].end<l.frame-24)continue;
   follow(lines[j]);const text=lines[j].text,key=[band,pacing?.tracking,pacing?.scale,s.fitUniform,s.keyWidth,s.keySide,!!labels,text].join('|')
   let q=prepared?.scroll.get(key)
   if(!q||s.fitUniform){
    q=layout(text,area===5?Infinity:band*.93)
    if(prepared){
     if(prepared.scroll.size>=48)prepared.scroll.delete(prepared.scroll.keys().next().value)
     prepared.scroll.set(key,q)
    }
   }
   g.globalAlpha=1-Math.min(.98,.72*power)*smooth(cap(abs));if(abs>1)g.globalAlpha*=1-smooth(cap((abs-1)/.67));
   g.fillStyle=ink;
   const center=mid+alignment*Math.max(0,band*.93-q.width)/2;markRun(q,j,center,baseline+distance*gap,null,0,band*.93);
   for(const v of q.chars)letter(v,center+v.x,baseline+distance*gap,q.scale)
   flush()
  }
 }else if(style==='crawl'){
  const arc=guide&&(!plain||s.userArc)&&s.place!=='flat'?arcPath(guide,s.lift):null;
  // At the horizontal diameter the whole alphabet is behind the ridge.
  const horizon=arc?(state.previewWidth/2||arc.radius*Math.PI/2):0;
  const stop=arc?horizon+arc.radius*Math.asin(Math.min(.93,90/arc.radius)):band/2;
  const ceiling=arc?{...arc,top:arc.top-36}:null;
  const pace=s.marqueeSpeed??140;
  function measure(i){
   const q=layout(lines[i].text,Infinity,ceiling);
   // Account for rotated ink, including italic overhang, descenders and
   // tight or negative tracking. Advance width alone misses these edges.
   const r=arc?.radius;
   q.leading=q.trailing=q.width*.5;
   for(const v of q.chars){
    const m=v.metrics,depth=Math.max(0,m.actualBoundingBoxDescent||0)*q.scale;
    const reach=d=>{
     const px=Math.max(0,d??m.width*.5)*ratio*q.scale+1;
     return arc?r*Math.atan2(px,r-depth-1):px
    };
    v.enter=reach(m.actualBoundingBoxLeft);
    v.leave=reach(m.actualBoundingBoxRight);
    q.leading=Math.max(q.leading,v.enter-v.x);
    q.trailing=Math.max(q.trailing,v.leave+v.x)
   }
   return q
  }
  const gap=size*(s.marqueeGap??1.3);
  const stamp=[g.font,ratio,s.spacing,s.pattern,inkRoom,arc?.top,arc?.radius,documentFonts()].join('|');
  const inspect=state.flowInspect,gate=arc?horizon:stop
  const plan=flowSpec(state,s.board?.id||'youtube')
  const read=(spec,report)=>balancedRuns(lines,f,gate,pace,gap,measure,window,stamp,spec,report)
  const runs=normalized?read(plan,inspect?.report)
   :marqueeRuns(lines,f,gate,pace,gap,measure,!!arc,window);
  if(arc&&boundary==='radial'&&reveal<1)maskWords(g,guide)
  if(!arc){g.beginPath();g.rect(mid-stop,0,2*stop,h);g.clip()}
  function pass(runs,ghost){
  g.save()
  g.fillStyle=ghost?(plain?'#302d2b':'#fff9e6'):ink
  if(ghost)g.globalAlpha*=inspect.opacity
  for(const {q,index,x:center} of runs){
   follow(lines[index])
   for(const v of q.chars){
    const d=center+v.x;
    if(arc){
     if(d-v.enter>=horizon||d+v.leave<=-horizon)continue;
     // Keep distance on the scrolling path. Only the radial offset moves.
     const u=boundary==='radial'?reveal:1
     const rise=u===1?1:smooth(cap((u-.12*cap(.5+d/(2*horizon)))/.88))
     const [x,y,angle]=arc.point(d,(rise-1)*(Math.max(0,arc.radius-guide.radius)+size*q.scale+4))
     letter(v,x,y,q.scale,angle)
    }else if(d-v.enter<stop&&d+v.leave>-stop)letter(v,mid+d,baseline,q.scale)
   }
   flush(arc)
   if(inspect?.dot&&f>=lines[index].frame&&f<lines[index].end){
    const k=wordAt(lines[index],f).k,d=center+q.at[k]
    if(Number.isFinite(d)&&Math.abs(d)<gate){
     const [a,b]=arc?arc.point(d,-13):[mid+d,baseline+13]
     g.save();g.beginPath();g.arc(a,b,5,0,Math.PI*2);g.fillStyle=ghost?'#fff9e6':ink;g.fill()
     g.strokeStyle='#fff9e6';g.lineWidth=1.5;g.stroke();g.restore()
    }
   }
   if(ghost||!labels)continue;
   // Only expose the span that is visible above the real mountain masks.
   const em=size*q.scale;
   const edge=side=>{
    if(!arc)return side*stop;
    let a=arc.limit*.5;
    for(;a<stop;a+=2){
     const [x,y]=arc.point(side*a,-Math.max(5,em*.23));
     if(scene&&scene.region(x,y)!==-1)break
    }
    return side*a
   };
   const left=Math.max(edge(-1),center-(q.leading??q.width/2)),right=Math.min(edge(1),center+(q.trailing??q.width/2));
   if(right<=left)continue;
   const stops=q.stops?.map(v=>({...v,x:v.x+center+(arc?0:mid)}));if(arc)labels.push({index,left,right,stops,y:guide.y,em,frame:f,behind:true,circle:{x:guide.x,y:guide.y,r:arc.radius}});
   else labels.push({index,stops,left:mid+left,right:mid+right,y:baseline,em,frame:f})
  }
  g.restore()
  }
  if(inspect?.compare&&normalized){
   const reference=read(inspect.reference,inspect.measure)
   if(inspect.peek)pass(reference,false)
   else{if(inspect.opacity)pass(reference,true);pass(runs,false)}
  }else pass(runs,false)
 }else{
  const arc=guide&&(!plain||s.userArc)&&s.place!=='flat'?arcPath(guide,s.lift):null;
  const ball=style==='karaoke';
  const available=arc?(area===5?Infinity:area?Math.max(1,arc.limit*(s.fitWidth??90)/100-2*margin):arc.limit):area?limit:hold?w*.85:band
  const span=(arc?s.arcSpan:s.flatSpan)??100
  const room=Number.isFinite(available)?(arc||area||hold?available*span/100:available):editing||span<100?(arc?arc.limit:w)*span/100:Infinity
  const q=layout(text,state.previewWidth||room,arc,ball),em=size*q.scale
  const usable=Number.isFinite(room)?room:q.width
  const delta=alignment*Math.max(0,usable-q.width)/2
  const origin=(arc?0:mid)+delta;
  const straightY=editing?.scroll?baseline:custom?clamp(h*(s.fitY??75)/100+s.lift,em*(s.fitWrap?2.2:1),h-.3*em):art?guide.y+s.lift:object?h*.5+s.lift:h*(state.artwork==='night-bloom'?(.88+.065*clamp((w/h-1.15)/.45,0,1)-.085*clamp((h/w-1.12)/.36,0,1)):hold?(plain?.9:.22):(plain?.87:.24))+s.lift;
  const edition=state.edition!=null&&!state.cover&&!s.signal
  const inks=edition?editionPalette(state.edition,s):null
  let typeInk=ink
  if(edition&&!arc&&effect!==6){
   // Backing, glyphs and marker share the exact same normalized cue.
   const auto=!s.letterColor||s.letterColor==='#fbf4da'
   const width=hold?w*.896:Math.min(w*.946,q.width+em*1.23)
   const x=origin-width/2,y=straightY-em*(q.chars[0]?.row?2.22:1.08),height=em*(q.chars[0]?.row?2.68:1.54)
   const background=hold?(auto?'#151617':'#fbf4da'):auto?inks[0]:'#fbf4da'
   if(!hold&&auto)typeInk=inks[1]
   g.fillStyle=background
   if(ball&&state.edition===3){
    g.beginPath();g.roundRect(x,y,width,height,height/2);g.fill()
   }else{
    g.fillRect(x,y,width,height)
    if(style==='press'){g.fillStyle=inks[2];g.fillRect(x,y,em*.12,height)}
   }
  }
  const retreat=arc&&boundary==='radial'&&(reveal<1)
  if(retreat)maskWords(g,guide)
  const depth=retreat?(1-smooth(reveal))*(Math.max(0,arc.radius-guide.radius)+em*(ball?3:2.1)+inkRoom+8):0
  const at=arc?(x,d=0)=>arc.point(origin+x,d-depth):(x,d=0)=>[origin+x,straightY-d,0];
  const progress=hold?0:(f-line.frame)/(line.end-line.frame);
  const beat=line&&(highlight||effect>0||normalized&&!hold)?wordAt(line,f):null;
  const starts=style==='step'||ball?wordStarts(line):[];
  let k=starts.length-1;while(k>=0&&progress<starts[k])k--;
  if(beat)k=beat.k;
  if(beat&&beat.k===0&&f+1e-6<beat.left)k=-1;
  const total=q.chars.length;
  let stamped=total,batch=0;
  if(style==='press'&&beat&&k<0)stamped=0;
  else if(style==='press'&&beat){
   // Strike the spoken word in short steps, then let the whole line rest.
   const n=Math.max(0,q.chars.findIndex(v=>v.k===k));
   const tail=q.chars.findIndex(v=>v.k>k),length=(tail<0?total:tail)-n;
   const span=clamp(Math.floor((beat.right-beat.left)*.32/speed),1,6);
   const elapsed=Math.max(0,Math.floor(f-beat.left));
   stamped=n+Math.ceil(length*spring((elapsed+1)/span));
   batch=elapsed<span?Math.ceil(length/span):0
  }else if(style==='press'){
   const ticks=Math.max(1,Math.floor((line.end-line.frame)*.68/(speed*3)));
   stamped=Math.ceil((Math.floor((f-line.frame)/3)+1)/ticks*total);
   batch=Math.ceil(total/ticks)
  }
  let last=null;
  const stationaryInk=g.globalAlpha
  for(let i=0;i<total;i++){
   g.globalAlpha=stationaryInk
   const v=q.chars[i];
   if(style==='step'&&v.k>k||style==='press'&&i>=stamped)continue;
   last=v;const newInk=i>=stamped-batch;
   const a=newInk?hash(line.frame+11*i)/4294967296-.5:0;
   const emerging=pacing&&beat&&style==='step'&&k===v.k&&f<line.end
   if(emerging)g.globalAlpha*=.48+.52*smooth(cap((f-beat.left+1)*speed/Math.min(6,Math.max(1,beat.right-beat.left))))
   const pop=style==='step'&&k===v.k&&beat?(s.stepPower??(s.stepRate!=null?40:0))/100*(1-spring(beat.phase*speed*3)):0
   const [x,y,angle]=at(v.x,-v.row*em*1.14+(newInk?em*.064*a*power:0)-pop*em*.4);
   const focus=(ball&&effect<0||highlight)&&v.k===k&&(!pacing||f<line.end);
   if(highlight&&focus){
    // Retain the baseline and glyph positions. Only the ink changes.
    const light=/^#(?:fbf4da|fff(?:fff)?|fff0cd)$/i.test(typeInk);
    g.fillStyle=light?'#ffc15a':'#332719';
    if(!light)letter(v,x+em*.022,y+em*.034,q.scale,angle);
    g.fillStyle=light?'#ffc15a':'#fff0cd';letter(v,x,y,q.scale,angle);
    continue
   }
   if(focus&&!inks){
    const offset=Math.min(2.45,em*.044);
    g.fillStyle='#2f251d';letter(v,x+offset*.8,y+offset,q.scale,angle)
   }
   g.fillStyle=inks?(newInk?inks[2]:typeInk):focus?'#fff0cd':newInk?'#873c24':ink;
   letter(v,x,y,q.scale*(newInk?1+.045*power:1),angle+(newInk?.084*a*power:0))
  }
  flush(arc)
  if(labels&&q.chars[0]?.row)markRun(q,s.lyricMode?lines.indexOf(line):-1,origin,straightY-em*1.14,null,-1,usable)
  if(labels)markRun(q,s.lyricMode?Math.max(0,lines.indexOf(line)):-1,origin,straightY,arc,0,usable);
  g.globalAlpha=stationaryInk
  if(ball&&k>=0&&q.at.length&&(!pacing||f<line.end)){
   const from=q.at[k],to=q.at[k+1]??from;
   const enter=line.frame+starts[k]*(line.end-line.frame);
   const exit=line.frame+(starts[k+1]??1)*(line.end-line.frame);
   const flight=curve(easing,cap((f-enter)/Math.max(1,exit-enter)))
   const pose=markerPose(!easing&&speed===1?f:enter+(exit-enter)*Math.pow(flight,1/speed),enter,exit,from,to,em,s.hop,!!beat);
   // Use the cap height of this font. A bounce follows the same radial
   // normal as the letters, including after a baseline adjustment.
   const r=arc?q.marker:clamp(em*.189,6.5,17)*s.ball/100;
   const rest=Math.max(em*.69,q.ascent)+r+Math.min(7,em*.12);
   const top=guide?.top??36;
   const angle=arc?(origin+pose.x)/arc.radius:0;
   const limit=arc?(guide.y-top-r*1.48-2)/Math.max(.01,Math.cos(angle))-arc.radius:Infinity;
   const room=Math.max(0,limit-rest);
   // Softly round off high jumps near the top of the sky.
   const dy=Number.isFinite(room)?room*Math.tanh(pose.y/Math.max(.001,room)):pose.y;
   const [x,y,turn]=at(pose.x,rest+dy);
   const rIn=cap((f-line.frame+1)/2),rOut=cap((line.end-f)/3);
   const strength=Math.min(.74+.26*rIn,rOut)
   if(!inks)lyricToken(g,x,y,r,turn,pose.press,strength,ink,state.artwork==='night-bloom')
   else{
    g.save();g.translate(x,y);g.rotate(turn);g.scale(1+pose.press*.2,1-pose.press*.24)
    g.fillStyle=inks[2];g.strokeStyle=inks[1];g.lineWidth=r*.14
    const radius=r*strength
    g.beginPath()
    if(state.edition===2)g.rect(-radius*.5,-radius,radius,radius*2)
    else g.arc(0,0,radius,0,Math.PI*2)
    g.fill();g.stroke()
    if(state.edition===8){g.fillStyle=inks[1];g.beginPath();g.arc(0,0,radius*.46,0,Math.PI*2);g.fill()}
    g.restore()
   }
  }
 }
 g.restore()
}

// The landing frame belongs to the new word. Keep a held vowel stationary.
// Distance and flight time govern lift, with tiny steps for fast syllables.
export function markerPose(f,start,stop,x0,x1,em,bounce,normalized=true){
 const duration=Math.max(1,stop-start),d=Math.abs(x1-x0);
 const desired=clamp(3+Math.sqrt(d/Math.max(1,em))*3.6,4,11);
 const flight=normalized?Math.min(desired,duration*.59):duration*.9;
 const t=cap(1-(stop-f)/Math.max(.001,flight));
 const x=x0+(x1-x0)*(t*.55+smooth(t)*.45);
 const height=Math.min(em*.91,d*.23,flight*flight*.54)*bounce/100;
 const press=cap(1-(f-start)/Math.min(4,duration*.5));
 return {x,y:4*t*(1-t)*height,press:press*press}
}

// Printed once, in local coordinates. The same specks travel with the sun.
// Use the line ink and a thin opposing rim. Draw at final resolution.
function lyricToken(g,x,y,r,turn,press,weight,ink,bloom){
 if(weight<=0||r<=0)return
 g.save();g.translate(x,y);g.rotate(turn);g.scale(weight*(1+.075*press),weight*(1-.085*press))
 g.beginPath();g.arc(0,0,r,0,Math.PI*2)
 g.fillStyle=bloom?'#e2dcff':ink
 g.strokeStyle=bloom?'#272340':ink==='#302d2b'?'#f5eacf':'#362d29'
 g.lineWidth=Math.max(.7,r*.13);g.fill();g.stroke();g.restore()
}
