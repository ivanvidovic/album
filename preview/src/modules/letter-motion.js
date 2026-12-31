import {flowSpec} from './flow.js'
import {colors as albumColors} from './editions.js'
import {readingCue,scrollPose,balancedRuns,wordAt} from './reading.js';
import {marqueeRuns} from './marquee.js';
import {clamp,levelAt,hash} from '../engine/scene.js';
import {font,patterned} from '../../assets/fonts/library.js';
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
const cap=x=>clamp(x,0,1),smooth=x=>x*x*(3-2*x);

// The center belongs to the artwork. A baseline offset changes only the
// radius. Advance along the path is measured in artwork pixels, so tracking
// and the font stay intact until the available arc is shorter than the line.
export function arcPath(guide,offset){
 const {x,y,floor}=guide;
 const radius=Math.max(y-floor+1,guide.radius+guide.clearance-offset);
 const limit=2*radius*Math.acos((y-floor)/radius);
 return {radius,limit,top:y-radius,point(distance,normal=0){
  const a=distance/radius,d=radius+normal;
  return [x+d*Math.sin(a),y-d*Math.cos(a),a]
 }}
}

// All lettering, including font previews and inline edits, shares this layout.
export function drawType(g,state,f,w,h,plain,line,guide,overrideText=null,labels=null,scene=null,window=null){
 const s=state.settings,lines=state.lines;
 const chorus=s.bloomPhrasing&&state.artwork==='night-bloom'&&state.sections?.some(p=>p.type==='Chorus'&&p.from<=f&&f<p.to)
 const style=overrideText!=null||!s.lyricMode?'hold':chorus?'karaoke':(s.lyricMotion||'hold');
 const fixed=style==='hold'&&s.lyricMode&&overrideText==null;
 const highlight=fixed&&s.fixedWords;
 const normalized=s.normalizeLyrics!==false&&s.lyricMode&&overrideText==null&&!fixed;
 // Only dissolve directly adjoining cues. Leave instrumental gaps empty.
 if(fixed&&s.fixedFade&&line&&f-line.frame<4){
  const previous=lines[lines.indexOf(line)-1];
  if(previous?.end===line.frame&&(!window||previous.end>window[0])){
   const u=smooth(cap((f-line.frame+1)/Math.min(4,line.end-line.frame)));
   const copy={...state,settings:{...s,fixedFade:false}};
   if(u<1){
    g.save();g.globalAlpha*=1-u;
    drawType(g,copy,previous.end-1,w,h,plain,previous,guide,null,null,scene,window);
    g.restore()
   }
   g.save();g.globalAlpha*=u;
   drawType(g,copy,f,w,h,plain,line,guide,null,labels,scene,window);
   g.restore();return
  }
 }
 if(normalized)line=readingCue(lines,f,window);
 const hold=style==='hold',text=overrideText??(s.lyricMode?line?.text:s.text);
 if(!s.caption||(style==='scroll'||style==='crawl'?!lines?.length:!text?.trim()))return;
 const [family,weight,ratio]=font(s),ink=s.letterColor||(plain?'#fbf4da':hold?'#373439':'#302d2b');
 const [size,speed]=[s.size,s.lyricSpeed/100];
 g.save();g.font=weight+' '+size+'px '+family+',serif';g.textAlign='center';g.textBaseline='alphabetic';
 const prepared=state.liveLetters?textCache(g,s,ratio):null
 const glyphs=prepared?.glyphs||new Map();
 function layout(text,max=Infinity,arc=null,ball=false){
  const str=Array.from(patterned(hold?text:text.trim().replace(/\s+/g,' '),s.pattern??1)),words=[],chars=[];
  let x=0,k=0,ascent=0;
  for(let c of str){
   let metrics=glyphs.get(c);if(!metrics){metrics=g.measureText(c);glyphs.set(c,metrics)}
   const width=Math.max(2,metrics.width*ratio+s.spacing);
   if(arc||ball)ascent=Math.max(ascent,metrics.actualBoundingBoxAscent||0);
   if(c===' '){x+=width;k++;continue}
   words[k]??={a:x};words[k].b=x+width;
   chars.push({c,x:x+width*.5,k,width,metrics});x+=width
  }
  let scale=Math.min(1,max/Math.max(1,x));
  // Fit the lettering inside the top of the frame at extreme outward offsets.
  // The marker stays on the same radial normal as its word, even at the edge.
  const marker=ball?clamp(size*.189,6.5,17)*s.ball/100:0;
  if(arc){
   const height=ball?Math.max(ascent,.69*size)+2.55*marker:ascent;
   // Keep the fixed gap and keyline in pixels even if the type fits smaller.
   scale=Math.min(scale,Math.max(1,arc.top-(ball?((guide.top??36)+11):2))/Math.max(1,height));
  }
  for(const v of chars)v.x=(v.x-x*.5)*scale;
  return {chars,scale,ascent:ascent*scale,marker:Math.min(arc?.top??Infinity,Math.max(Math.min(6,marker),marker*scale)),width:x*scale,at:words.map(o=>(o.a+o.b-x)*.5*scale)}
 }
 function letter(v,x,y,sc,angle=0){
  g.save();g.translate(x,y);if(angle)g.rotate(angle);g.scale(sc*ratio,sc);g.fillText(v.c,0,0);g.restore()
 }
 // Capture the actual visible run, including the fit scale, clipping,
 // baseline and timing. Only the editor supplies a hit list.
 function markRun(q,index,cx,y,arc=null,last=q.chars.at(-1),clip=Infinity){
  if(!labels||!last||g.globalAlpha<.12)return;
  const left=Math.max(-clip,cx-q.width*.5),right=Math.min(clip,cx+last.x+last.width*q.scale*.5);
  if(right<=left)return;
  labels.push({index,left,right,y,em:size*q.scale,circle:arc?{x:guide.x,y:guide.y,r:arc.radius}:null})
 }
 const mid=w/2,baseline=(plain?.77*h:276)+s.lift;
 const band=plain?w*.87:975;
 if(style==='scroll'){
  // Keep the lyric at the center at its onset. Time spent between adjacent
  // rows follows their vocal spacing, independently of the playback clock.
  const i=levelAt(lines,f),l=lines[i],after=lines[i+1],before=f<l.frame;
  const next=Math.min(after?.frame??l.end,l.end+24);
  let offset;
  if(normalized){
   const pose=scrollPose(lines,f,speed,window);
   if(!pose){g.restore();return}
   offset=pose.shift
  }else{
   if(f>next||before&&l.frame-f>20){g.restore();return}
   const t=before?-cap((l.frame-f)/20):cap((f-l.frame)/Math.max(1,next-l.frame));
   const amt=Math.abs(t),a=cap((amt-1+Math.min(1,.82/speed))/Math.min(1,.82/speed));
   offset=Math.sign(t)*(.25*amt+.75*smooth(a))
  }
  const gap=size*s.lyricGap/100;
  for(let j=Math.max(0,i-2);j<Math.min(lines.length,i+4);j++){
   if(normalized&&window&&(lines[j].frame>=window[1]||lines[j].end<=window[0]))continue;
   const distance=j-i-offset,abs=Math.abs(distance);
   if(abs>=1.67||j>i&&lines[j].frame>next+24||j<i&&lines[j].end<l.frame-24)continue;
   const text=lines[j].text,key=band+'|'+text
   let q=prepared?.scroll.get(key)
   if(!q){
    q=layout(text,band*.93)
    if(prepared){
     if(prepared.scroll.size>=48)prepared.scroll.delete(prepared.scroll.keys().next().value)
     prepared.scroll.set(key,q)
    }
   }
   g.globalAlpha=1-.72*smooth(cap(abs));if(abs>1)g.globalAlpha*=1-smooth(cap((abs-1)/.67));
   g.fillStyle=ink;
   markRun(q,j,mid,baseline+distance*gap);
   for(const v of q.chars)letter(v,mid+v.x,baseline+distance*gap,q.scale)
  }
 }else if(style==='crawl'){
  const arc=guide&&!plain&&s.place!=='flat'?arcPath(guide,s.lift):null;
  // At the horizontal diameter the whole alphabet is behind the ridge.
  const horizon=arc?arc.radius*Math.PI/2:0;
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
  const stamp=[g.font,ratio,s.spacing,s.pattern,arc?.top,arc?.radius,documentFonts()].join('|');
  const inspect=state.flowInspect,gate=arc?horizon:stop
  const plan=flowSpec(state,s.board?.id||'youtube')
  const read=(spec,report)=>balancedRuns(lines,f,gate,pace,gap,measure,window,stamp,spec,report)
  const runs=normalized?read(plan,inspect?.report)
   :marqueeRuns(lines,f,gate,pace,gap,measure,!!arc,window);
  if(arc&&state.lyricReveal<1){
   g.beginPath();g.rect(-4096,-4096,8192,8192)
   g.moveTo(guide.x+guide.radius,guide.y)
   g.arc(guide.x,guide.y,guide.radius,0,Math.PI*2);g.clip('evenodd')
  }
  if(!arc){g.beginPath();g.rect(mid-stop,0,2*stop,h);g.clip()}
  function pass(runs,ghost){
  g.save()
  g.fillStyle=ghost?(plain?'#302d2b':'#fff9e6'):ink
  if(ghost)g.globalAlpha*=inspect.opacity
  for(const {q,index,x:center} of runs){
   for(const v of q.chars){
    const d=center+v.x;
    if(arc){
     if(d-v.enter>=horizon||d+v.leave<=-horizon)continue;
     // Keep distance on the scrolling path. Only the radial offset moves.
     const u=state.lyricReveal??1
     const rise=u===1?1:smooth(cap((u-.12*cap(.5+d/(2*horizon)))/.88))
     const [x,y,angle]=arc.point(d,(rise-1)*(Math.max(0,arc.radius-guide.radius)+size*q.scale+4))
     letter(v,x,y,q.scale,angle)
    }else if(d-v.enter<stop&&d+v.leave>-stop)letter(v,mid+d,baseline,q.scale)
   }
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
   if(arc)labels.push({index,left,right,y:guide.y,em,frame:f,behind:true,circle:{x:guide.x,y:guide.y,r:arc.radius}});
   else labels.push({index,left:mid+left,right:mid+right,y:baseline,em,frame:f})
  }
  g.restore()
  }
  if(inspect?.compare&&normalized){
   const reference=read(inspect.reference,inspect.measure)
   if(inspect.peek)pass(reference,false)
   else{if(inspect.opacity)pass(reference,true);pass(runs,false)}
  }else pass(runs,false)
 }else{
  const arc=guide&&!plain&&s.place!=='flat'?arcPath(guide,s.lift):null;
  const ball=style==='karaoke';
  const q=layout(text,arc?.limit??(hold?w*.85:band),arc,ball),em=size*q.scale;
  const straightY=h*(state.artwork==='night-bloom'?(.88+.065*clamp((w/h-1.15)/.45,0,1)-.085*clamp((h/w-1.12)/.36,0,1)):hold?(plain?.9:.22):(plain?.87:.24))+s.lift;
  const edition=state.edition!=null&&!state.cover&&!s.signal
  const inks=edition?albumColors(s.palette??state.edition):null
  let typeInk=ink
  if(edition){
   // Backing, glyphs and marker share the exact same normalized cue.
   const auto=!s.letterColor||s.letterColor==='#fbf4da'
   const width=hold?w*.896:Math.min(w*.946,q.width+em*1.23)
   const x=(w-width)/2,y=straightY-em*1.08,height=em*1.54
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
  const at=arc?arc.point:(x,d=0)=>[mid+x,straightY-d,0];
  const progress=hold?0:(f-line.frame)/(line.end-line.frame);
  const beat=highlight||normalized&&!hold?wordAt(line,f):null;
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
   stamped=n+Math.ceil(length*cap((elapsed+1)/span));
   batch=elapsed<span?Math.ceil(length/span):0
  }else if(style==='press'){
   const ticks=Math.max(1,Math.floor((line.end-line.frame)*.68/(speed*3)));
   stamped=Math.ceil((Math.floor((f-line.frame)/3)+1)/ticks*total);
   batch=Math.ceil(total/ticks)
  }
  let last=null;
  for(let i=0;i<total;i++){
   const v=q.chars[i];
   if(style==='step'&&v.k>k||style==='press'&&i>=stamped)continue;
   last=v;const newInk=i>=stamped-batch;
   const a=newInk?hash(line.frame+11*i)/4294967296-.5:0;
   const [x,y,angle]=at(v.x,newInk?em*.064*a:0);
   const focus=(ball||highlight)&&v.k===k;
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
   letter(v,x,y,q.scale*(newInk?1.045:1),angle+(newInk?.084*a:0))
  }
  if(labels)markRun(q,s.lyricMode?Math.max(0,lines.indexOf(line)):-1,arc?0:mid,straightY,arc,last);
  if(ball&&k>=0&&q.at.length){
   const from=q.at[k],to=q.at[k+1]??from;
   const enter=line.frame+starts[k]*(line.end-line.frame);
   const exit=line.frame+(starts[k+1]??1)*(line.end-line.frame);
   const pose=markerPose(f,enter,exit,from,to,em,s.hop,!!beat);
   // Use the cap height of this font. A bounce follows the same radial
   // normal as the letters, including after a baseline adjustment.
   const r=arc?q.marker:clamp(em*.189,6.5,17)*s.ball/100;
   const rest=Math.max(em*.69,q.ascent)+r+Math.min(7,em*.12);
   const top=guide?.top??36;
   const angle=arc?pose.x/arc.radius:0;
   const limit=arc?(guide.y-top-r*1.48-2)/Math.max(.01,Math.cos(angle))-arc.radius:Infinity;
   const room=Math.max(0,limit-rest);
   // Softly round off high jumps near the top of the sky.
   const dy=Number.isFinite(room)?room*Math.tanh(pose.y/Math.max(.001,room)):pose.y;
   const [x,y,turn]=at(pose.x,rest+dy);
   const rIn=cap((f-line.frame+1)/2),rOut=cap((line.end-f)/3);
   const strength=Math.min(.74+.26*rIn,rOut)
   if(!inks)sunToken(g,x,y,r,scene?.art,turn,pose.press,strength)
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
const punches=new WeakMap(),mips=new WeakMap(),noArt={};
function punch(art){
 const key=art||noArt;
 if(punches.has(key))return punches.get(key);
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d');g.scale(2,2);g.translate(128,128);
 function disk(x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
 }
 // Circular edges at double resolution. Keep the print, rim and offset.
 disk(4,8,111,'#2c231e');
 disk(0,0,111,'#fff0be');
 disk(-1,1,104,'#f3b72e');
 g.save();g.clip();
 if(art?.sun){g.globalAlpha=.42;g.drawImage(art.sun,art.sun.width*.43,art.sun.height*.36,98,98,-108,-108,216,216);g.globalAlpha=1}
 // Angled halftone shadow with a soft ink shoulder. Keep the highlight warm.
 g.rotate(-.41);
 for(let j=-12;j<13;j++)for(let i=-12;i<13;i++){
  const x=i*10.7+(j&1)*5.35,y=j*10.7;
  const shade=cap((Math.hypot(x+17,y+41)-74)/66);
  if(shade>0)disk(x,y,shade*5.9,'#923916')
 }
 g.rotate(.41);
 g.globalAlpha=.8;
 for(let i=0;i<105;i++)disk((hash(i)%214)-107,(hash(i+917)%214)-107,(hash(i+83)%23)/10+.45,i%5?'#ffe7a3':'#6f3c26');
 g.globalAlpha=1;
 g.beginPath();g.arc(0,0,81,-2.72,-1.85);g.strokeStyle='#ffe9a9';g.lineWidth=9;g.lineCap='round';g.stroke();
 g.restore();punches.set(key,c);return c
}
function sunToken(g,x,y,r,art,angle,press,weight){
 if(weight<=0||r<=0)return;
 g.save();g.translate(x,y);g.rotate(angle);
 // Brief rays on contact cue the beat even at small preview sizes.
 if(press>.09&&r>4.5){
  g.save();g.fillStyle='#fff0c7';g.globalAlpha=cap(press*1.7);
  for(const a of [-1.04,-.39,.31,1.03]){
   g.save();g.rotate(a);const d=r*(1.14+.16*(1-press));
   g.beginPath();g.moveTo(-r*.10,-d);g.lineTo(-r*.055,-d-r*.46);g.lineTo(r*.078,-d-r*.43);g.lineTo(r*.105,-d);g.fill();g.restore()
  }
  g.restore()
 }
 const n=r*128/111;
 g.translate(0,r*press*.08);g.scale((1+press*.075)*weight,(1-press*.085)*weight);
 // Filter down in powers of two before the final, often rotated draw.
 // This also works on renderers that ignore imageSmoothingQuality.
 const m=g.getTransform(),pixels=2*n*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d));
 let sprite=punch(art);
 while(sprite.width>32&&sprite.width>=pixels*2){
  if(!mips.has(sprite)){
   const c=document.createElement('canvas');c.width=c.height=sprite.width/2;
   const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;
   ctx.drawImage(sprite,0,0,c.width,c.height);mips.set(sprite,c)
  }
  sprite=mips.get(sprite)
 }
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(sprite,-n,-n,n*2,n*2);g.restore()
}
