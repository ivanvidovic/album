import {boundary} from '../engine/boundary.js'
import {playhead} from './resin.js'
import {createBand} from './threads.js'
import {trimBlock,moveBlocks,putBlock} from '../modules/blocks.js';
import {copyTuning} from '../engine/techniques.js';
import {needsReview} from '../modules/reading.js';
import {symbol} from './choices.js';
import {isPaint,bearing} from '../engine/direction.js';
import {known,titleOf} from '../engine/techniques.js';
import {label} from './icons.js';
import {sweepWave} from './wave.js';
import {waveform} from '../modules/analysis.js';
import {canvas,clamp,same,levelAt} from '../engine/scene.js';

import {bounds,plan,magnet,copies,snapPoints,endAt,exclusive,extend,emptyPick} from '../modules/edit.js';
const $=id=>document.getElementById(id);
export function code(frame,fps){
  const d=x=>String(Math.floor(x)).padStart(2,'0');
  return d(frame/fps/60)+':'+d(frame/fps%60)+':'+d(frame%fps);
}
export function timeline(api,clock,album,scene){
  const rail=$('timeline'),scroll=$('scroll'),events=$('events'),zoom=$('zoom'),head=$('playhead');
  let mode=null,track=1,raf,lockUntil=0;
  const maxZoom=()=>Math.max(1,Math.min(22000/Math.max(1,scroll.clientWidth),clock.frames*.18));
  const units=()=>rail.clientWidth/clock.frames;
  const coordinates=e=>e.clientX-rail.getBoundingClientRect().left;
  const paint=(id,fn)=>{
    const c=$(id),h=c.clientHeight,w=c.clientWidth;if(w<1)return;
    const r=Math.min(2,devicePixelRatio,24000/w);
    c.width=Math.round(w*r);c.height=Math.round(h*r);
    const q=c.getContext('2d');q.scale(r,r);fn(q,w,h);
  };
  const graphBand=createBand(),needle=playhead()
  let seeking=false,keepSelection=false,destination=0
  const progress=()=>needle.display(clock.time/clock.duration)
  const mini=()=>$('trimHead')?.parentElement
  function scrubStart(f,w,keep=false){
   seeking=true;keepSelection=keep;destination=f
   needle.begin(f/clock.frames,w,api.appearance());touch(f,1);api.seek(f,keep)
  }
  function scrubTo(f){
   destination=f;needle.move(f/clock.frames)
   if(needle.direct)api.seek(f,keepSelection)
   else schedule()
  }
  function scrubEnd(cancel){
   if(!seeking)return
   seeking=false
   if(cancel)needle.cancel()
   else {
    needle.end(destination/clock.frames)
    if(clock.frame!==destination)api.seek(destination,keepSelection)
    touch(progress()*clock.frames,2)
   }
  }
  let waveSource=null,waveView,settleFrame=0
  function schedule(){
   if(!settleFrame&&!window.recordsBridge)settleFrame=requestAnimationFrame(()=>{
    if(window.recordsBridge){settleFrame=0;return}
    if(seeking&&needle.pending){
     const x=needle.sample(),f=Math.round(clock.frames*x)
     touch(x*clock.frames,0)
     if(f!==clock.frame)api.seek(f,keepSelection)
    }else if(needle.settling)touch(progress()*clock.frames,0)
    settleFrame=0;live();cursor()
    if(needle.pending||needle.settling)schedule()
   })
  }
  function live(force=false){
   if(window.recordsBridge&&!force)return
   const v=api.appearance(),x=progress()
   if(!window.recordsBridge&&mini()?.showBand?.(v,x,force))schedule()
   if(!waveView)return
   const [q,w,h,mode,color,inner]=waveView
   const bounds=force?null:[scroll.scrollLeft,scroll.scrollLeft+scroll.clientWidth]
   graphBand.render(q,w,h,clock,api.state(),v,Number(document.documentElement.dataset.theme==='dark'),color,1,mode,inner,bounds,force,x*clock.duration)
   if(graphBand.busy())schedule()
  }
  function touch(f,k){
   if(!api.appearance().styled)return
   if(waveView)graphBand.touch(f/clock.frames,k)
   mini()?.touchBand?.(f/clock.frames,k);schedule()
  }
  scroll.addEventListener('scroll',()=>{
   if(!waveView||window.recordsBridge)return
   const [q,w,h,mode,color,inner]=waveView
   graphBand.render(q,w,h,clock,api.state(),api.appearance(),Number(document.documentElement.dataset.theme==='dark'),color,1,mode,inner,[scroll.scrollLeft,scroll.scrollLeft+scroll.clientWidth],true)
  },{passive:true})

  function graph(){
    if(clock.peaks!==waveSource){
     needle.cancel();seeking=false;waveSource=clock.peaks
     if(api.appearance().styled&&!window.recordsBridge&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      sweepWave($('wave'))
    }
    const css=getComputedStyle(document.documentElement),val=x=>css.getPropertyValue('--'+x).trim();
    paint('ruler',(q,w,h)=>{
      const unit=w/clock.duration;
      const spacing=[.25,.5,1,2,5,10,15,30,60,120,300,600,1800].find(n=>n*unit>63)||3600;
      const sub=spacing>=5?5:4;
      q.font='11.5px DM, monospace';q.fillStyle=val('quiet');
      for(let i=0;i*spacing/sub<clock.duration;i++){
        const t=i*spacing/sub,x=Math.round(t*unit);
        q.fillRect(x,h-(i%sub?4:9),1,10);
        if(i%sub===0){
          const m=Math.floor(t/60),sec=t%60;
          const txt=spacing<1?sec.toFixed(2)+'s':String(m).padStart(2,'0')+':'+String(Math.floor(sec)).padStart(2,'0');
          q.fillText(txt,x+(i?10:19),h-8);
        }
      }
    });
    paint('wave',(q,w,h)=>{
      const mode=$('spectrum').selectedIndex
      waveView=null
      if(mode>1||mode<0)return waveform(q,w,h,clock,mode,val)
      waveView=[q,w,h,mode,val(mode?'past':'wave'),val('wave')]
      live(true)
    });
  }
  let hiddenView;
  function resize(ratio=.5){
    if(!scroll.clientWidth)return;
    if(hiddenView){const v=hiddenView;hiddenView=null;resume(v);return}
    const u0=(scroll.scrollLeft+scroll.clientWidth*ratio)/Math.max(1,rail.clientWidth);
    track=clamp(track,1,maxZoom());
    rail.style.width=track*100+'%';
    scroll.scrollLeft=u0*rail.clientWidth-scroll.clientWidth*ratio;
    zoom.value=100*Math.log(track)/Math.log(maxZoom()||1.01)||0;zoom.style.setProperty('--fill',zoom.value+'%');
    graph();clips();tick(false);
  }
  function overlays(){
    const s=api.state(),bounds=$('bounds'),setpos=(el,a,b)=>{
      el.style.left=100*a/clock.frames+'%';el.style.width=(b-a)*100/clock.frames+'%';
    };
    const region=api.audition()?clock.range:s.range;bounds.hidden=!region;
    if(region)setpos(bounds,...region);
    const lines=$('lineTrack');
    while(lines.childElementCount>s.lines.length)lines.lastElementChild.remove();
    for(const [i,line] of s.lines.entries()){
      let b=lines.children[i];
      if(!b){
       b=document.createElement('button');b.className='lyricCue';b.dataset.line=i;b.append(document.createTextNode(''));
       b.ondblclick=e=>{e.stopPropagation();api.line(i)};b.onclick=e=>{if(!e.detail)api.line(i)};
       for(const side of ['left','right']){const edge=document.createElement('span');edge.className='trim '+side;edge.dataset.edge=side;b.append(edge)}
       lines.append(b)
      }
      if(b.firstChild.data!==line.text)b.firstChild.data=line.text;
      b.classList.toggle('review',needsReview(line));b.setAttribute('aria-label',code(line.frame,24)+' '+line.text);
      setpos(b,line.frame,line.end)
    }
    paintSelection();
    api.parts();
  }
  function icons(){
    overlays();
    const list=api.state().cues,artwork=scene.revision();
    while(events.childElementCount>list.length)events.lastElementChild.remove();
    for(const [i,cue] of list.entries()){
      let el=events.children[i];
      if(!el){
       el=document.createElement('button');el.className='event';el.dataset.i=i;
       for(const side of ['left','right']){const edge=document.createElement('i');edge.className='trim '+side;edge.dataset.edge=side;el.append(edge)}
       const badge=document.createElement('i');badge.className='cueMode';
       const ribbon=document.createElement('i');ribbon.className='edges48';ribbon.setAttribute('aria-hidden','true')
       el.append(canvas(240,102),badge,ribbon,document.createElement('span'));
       el.onclick=e=>{if(!e.detail){api.choose(exclusive('cues',i));api.seek(api.state().cues[i].frame,true);api.inspect('looks','top')}};
       events.append(el)
      }
      el.classList.toggle('unassigned',!!cue.gap);
      el.classList.toggle('isLinked',!!cue.link);
      el.classList.toggle('issueLink',!!cue.link?.issue);
      // Slots survive project switches. Identical numbers can describe
      // completely different artwork in the next project.
      const key=[artwork,cue.gap,cue.values.join('.'),cue.lookName].join('/');
      if(el.dataset.look!==key){
       const tile=el.children[2]
       tile.getContext('2d').clearRect(0,0,tile.width,tile.height)
       scene.thumb(tile,cue.values)
       el.lastElementChild.textContent=cue.gap?'Drop a Look':cue.lookName||album.looks.find(a=>same(a.values,cue.values))?.name||'Custom'
       el.dataset.look=key
      }
      el.classList.toggle('pinned',!!cue.pin);el.classList.toggle('treated',!!cue.surface);const mode=i&&known(cue.cut)?cue.cut:'cut';
      const angle=isPaint(mode)?bearing(cue)+'°':'';
      if(el.dataset.cut!==mode||el.dataset.angle!==angle){
       el.dataset.angle=angle;
       el.dataset.cut=mode;const badge=el.children[3];symbol(badge,mode);
       label(badge,i?titleOf(mode)+(angle?' · '+angle:'')+' · Change transition':'Opening frame · Set new transition defaults')
      }
      const section=api.state().sections.find(p=>p.from<=cue.frame&&p.to>cue.frame);
      el.dataset.tip=(cue.gap?'Open · Drop a Look':el.lastElementChild.textContent)+(section?' · '+section.name:'')+(cue.pin?' · Pinned':'')+(cue.link?' · '+(cue.link.issue?'Check link':'Linked to '+cue.link.kind):'')+(cue.tags?.length?' · '+cue.tags.join(', '):'')+(cue.note?' · '+cue.note:'');
      el.setAttribute('aria-label',el.lastElementChild.textContent+' at '+code(cue.frame,clock.fps)+' · '+titleOf(mode)+(cue.pin?' · Pinned':'')+(cue.surface?' · Custom surface':''))
    }
    clips();
  }
  function clips(repaint=true){
    const u=units(),list=api.state().cues;
    for(const [i,el] of [...events.children].entries()){
      if(!list[i])continue;
      const w=((list[i+1]?.frame??clock.frames)-list[i].frame)*u;
      el.style.left=(list[i].frame*u)+'px';el.style.width=Math.max(w-1,1)+'px';
      const incoming=boundary(list,i,clock.frames),outgoing=list[i+1]?boundary(list,i+1,clock.frames):null
      el.style.setProperty('--incoming',Math.min(w,incoming.right*u)+'px')
      el.style.setProperty('--outgoing',Math.min(w,(outgoing?.left||0)*u)+'px')
      const edge=el.querySelector('.edges48')
      const sec=n=>+(n/clock.fps).toFixed(2)+'s'
      edge.dataset.enter=incoming.right*u>46?'↗ '+sec(incoming.right):''
      edge.dataset.exit=(outgoing?.left||0)*u>46?sec(outgoing.left)+' ↘':''
      el.children[3].dataset.tip=(i?titleOf(list[i].cut)+' · '+sec(incoming.span):'Opening Frame')+
       ' · In '+sec(incoming.right)+' · Out '+sec(outgoing?.left||0)
      el.classList.toggle('narrow',w<67);el.classList.toggle('micro',w<31);
      el.classList.toggle('small',w<125||w<172&&el.lastElementChild.textContent.length>7);el.classList.toggle('tiny',w<27);
    }
    if(repaint)paintSelection()
  }
  function paintSelection(){
    const pick=api.pick(),on=new Set(pick.ids);
    for(const [id,key] of [['events','cues'],['lineTrack','lines']]){
     const node=$(id);
     for(let i=0;i<node.children.length;i++){
      const b=node.children[i],active=pick.track===key&&on.has(i);
      b.classList.toggle('selected',active);
      b.classList.toggle('lead',active&&i===pick.active);
      if(b.ariaPressed!==String(active))b.ariaPressed=String(active)
     }
    }
    const count=api.state().cues.filter(q=>!q.gap).length;
    $('count').textContent=pick.track==='cues'&&on.size?on.size+' / '+count:count+(count===1?' cue':' cues');
    $('lyricsOpen').dataset.total=pick.track==='lines'&&on.size?on.size:'';
    rail.dataset.track=pick.track
  }
  let previousCap=-1,previousCursor=-1
  function cursor(){
    const width=rail.clientWidth,x=progress()*width
    const left=clamp(x-1,0,width-2)
    const cap=clamp(left+1,8,width-8)-left-1
    if(left===previousCursor&&cap===previousCap)return x
    previousCursor=left
    head.style.transform='translate3d('+left+'px,0,0)';
    // Keep the handle visible at both ends, with its tip on the frame.
    if(previousCap!==cap){previousCap=cap;head.style.setProperty('--cap',cap+'px')}
    return x
  }
  function advance(){
    if(window.recordsBridge)return
    cursor()
    if(!settleFrame)live()
  }
  function tick(follow=true){
    if(!settleFrame)live()
    const x=cursor()
    const now=levelAt(api.state().cues,clock.frame);
    if(!events.children[now]?.classList.contains('current')){
     events.querySelector('.current')?.classList.remove('current');events.children[now]?.classList.add('current')
    }
    if(track>1&&follow&&!$('outputRange').classList.contains('moving')&&!mode&&(follow===2||clock.playing&&performance.now()>lockUntil)&&(x>scroll.scrollLeft+scroll.clientWidth-1||x<scroll.scrollLeft))
      scroll.scrollLeft=Math.max(0,x-scroll.clientWidth*.13);
    const label=code(clock.frame,clock.fps)
    if($('position').textContent!==label)$('position').textContent=label
    api.tick?.();
  }
  const guide=document.createElement('div'),tag=document.createElement('div'),marquee=document.createElement('div');
  guide.id='snapLine';tag.id='dragTime';marquee.id='sweep';
  for(const n of [guide,tag,marquee]){n.hidden=true;rail.append(n)}
  let auto=0;
  function feedback(x,result,info){
   guide.hidden=!result?.label;
   if(result?.label)guide.style.left=(result.frame*units())+'px';
   tag.hidden=false;
   tag.textContent=(result?.label?result.label+'   ·   ':'')+info;
   tag.style.left=clamp(x+11,scroll.scrollLeft+3,scroll.scrollLeft+scroll.clientWidth-tag.offsetWidth-3)+'px'
  }
  function band(track,x,y,kind){
   const row=$(track==='lines'?'lineTrack':'events');
   marquee.hidden=false;marquee.className=kind;
   Object.assign(marquee.style,{left:Math.min(x,y)+'px',width:Math.max(1,Math.abs(y-x))+'px',top:row.offsetTop+2+'px',height:row.offsetHeight-4+'px'})
  }
  // Canvas thumbnails, timeline clips and empty space all use the same
  // integer-frame planner. Nothing is written before pointer release.
  const float=document.createElement('div'),tile=canvas(180,76),caption=document.createElement('span');
  float.id='movingLook';float.hidden=true;float.append(tile,caption);document.body.append(float);
  function showGhost(values,name){
   scene.thumb(tile,values);caption.textContent=name;float.hidden=false
  }
  function ghostAt(e){
   const r=events.getBoundingClientRect(),v=scroll.getBoundingClientRect();
   const over=e.clientX>=v.left&&e.clientX<=v.right&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4;
   float.style.left=clamp(e.clientX-49,4,innerWidth-128)+'px';
   float.style.top=clamp((over?r.top:e.clientY)-78,4,innerHeight-72)+'px';
   return over
  }
  function armPad(e,preset){
   if(e.button!==0||!e.isPrimary||mode||!api.canEdit())return;
   const el=e.currentTarget,st=api.state();el.setPointerCapture(e.pointerId);
   mode={id:e.pointerId,kind:'pad',initial:coordinates(e),startY:e.clientY,preset,button:el,
    pick:api.pick(),origin:clock.frame,range:st.range,track:'cues',list:st.cues,run:clock.playing};
   mode.snap=magnet(snapPoints(st,clock,null,new Set(),clock.frame),[0],0,clock.frames-1,24)
  }
  function dragLook(e,m,st,u,x,d){
   const n=clock.frames,f=clamp(Math.round(x/u),0,n-1),pad=m.kind==='pad';
   const q=pad?m.preset:m.list[m.i];
   if(!m.ghostStarted){
    m.ghostStarted=true;api.stopPreview();if(m.run)api.pause();
    showGhost(q.values,pad?q.name:m.active.ids.length>1?m.active.ids.length+' Looks':q.lookName||album.looks.find(l=>same(q.values,l.values))?.name||'Custom');
    events.classList.add('dropping')
   }
   const inside=ghostAt(e);
   m.result=null;
   if(!inside&&(pad||Math.abs(e.clientY-events.getBoundingClientRect().top)>130)){
    marquee.hidden=guide.hidden=tag.hidden=true;return
   }
   const snap=api.snap()&&(!e.altKey||m.clone);
   let result,hit;
   if(pad){
    hit=m.snap(x/u,u,snap,e.timeStamp);
    const j=levelAt(m.list,f),target=m.list[j],next=m.list[j+1]?.frame??n;
    const edge=hit.label==='Look'||hit.label==='Start'||Math.abs(target.frame*u-x)<5;
    const split=e.shiftKey||edge||!target.gap&&hit.label&&m.list.some(v=>v.frame===hit.delta);
    let at=target.gap||split?hit.delta:f;
    if(target.gap){
     // The pointer is the in point except when snapping the out point to a neighboring clip.
     if(at===next||next-f<=Math.ceil(4/u))at=Math.max(target.frame,next-Math.round(24*st.recipe.pace));
     at=clamp(at,target.frame,next-1);
     if((at-target.frame)*u<=9&&snap)at=target.frame
    }
    if(!target.gap&&!split)hit=null;
    const spec={frame:at,cut:at?st.recipe.cut:'cut',span:st.recipe.span,placement:st.recipe.placement||"center",seed:at,values:q.values.slice(),lookName:q.name};
    copyTuning(spec,st.recipe);
    result=putBlock(m.list,n,at,spec,Math.max(1,Math.round(24*st.recipe.pace)),split)
   }else if(m.edge){
    hit=m.snap(m.handle+d/u,u,snap,e.timeStamp);
    result=trimBlock(m.list,n,m.i,m.edge,hit.delta,e.ctrlKey||e.metaKey,api.ripple());
    if(result&&hit.delta!==(m.edge==='left'?result.a:result.b))hit=null
   }else{
    hit=m.snap(d/u,u,snap,e.timeStamp);
    result=moveBlocks(m.list,n,m.active.ids,hit.delta,f,m.clone);
    if(result?.name==='Reorder')hit=null
   }
   m.result=result;
   if(!result){
    band('cues',f*u,Math.min(n,f+Math.max(6,40/u))*u,'conflict');
    feedback(x,null,q.pin||m.list[levelAt(m.list,f)].pin?'Pinned · protected':'No room here');return
   }
   const {a,b,name}=result;
   band('cues',a*u,b*u,'copying');
   feedback(x,hit,name+'  ·  '+code(a,24)+'   '+((b-a)/24).toFixed(2)+' s');
   guide.hidden=false;guide.style.left=(m.edge==='right'?b:a)*u+'px';
   if(m.edge)float.hidden=true
  }
  function padEvents(e){
   const m=mode;
   if(!m||m.kind!=='pad'||m.id!==e.pointerId)return;
   if(e.type==='pointermove'){
    m.last=e;drawDrag(e);
    if(!auto&&m.moved)auto=requestAnimationFrame(edgeScroll)
   }else finish(e.type!=='pointerup')
  }
  for(const ev of ['pointermove','pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,padEvents,true);
  function finishBlock(m,cancel){
   events.classList.remove('dropping');float.hidden=true;
   if(m.kind==='pad'&&m.moved){
    const eat=e=>{if(e.target.closest('.pad')===m.button){e.preventDefault();e.stopImmediatePropagation()}};
    document.addEventListener('click',eat,true);setTimeout(()=>document.removeEventListener('click',eat,true),0)
   }
   if(cancel){api.choose(m.pick);if(m.kind!=='pad')api.seek(m.origin,true)}
   else if(m.moved){
    if(m.result&&api.state().cues===m.list)api.applyBlock(m.result,m.origin);
    else if(m.kind!=='pad')api.choose(m.pick)
   }else if(m.kind==='block'){
    if(m.active.ids.length>1)api.choose(exclusive('cues',m.i));
    api.inspect('looks','top')
   }
   if(m.run&&!clock.playing)api.start();
   return true
  }


  function target(e){
   const button=e.target.closest('.event,.lyricCue'),track=e.target.closest('#lineTrack')?'lines':e.target.closest('#events')?'cues':'';
   const i=button?+(button.dataset.i??button.dataset.line):-1;
   return {track,i,button}
  }
  rail.oncontextmenu=e=>{
   e.preventDefault();if(mode)finish(true);
   const {track,i}=target(e);api.stopPreview();
   if(track==='cues'&&api.state().cues[i]?.gap){api.seek(clamp(Math.round(coordinates(e)/units()),0,clock.frames-1));api.choose(emptyPick('cues'));api.menu(e,'cues');return}
   if(i>=0){
    const p=api.pick();
    if(p.track!==track||!p.ids.includes(i))api.choose(exclusive(track,i));
    else if(p.active!==i)api.choose({...p,active:i})
   }else if(track&&api.pick().track!==track)api.choose(emptyPick(track));
   api.menu(e,track||'wave')
  };
  rail.onpointerdown=e=>{
   if(e.button===2||mode||!e.isPrimary||!api.canEdit())return;
   // Pointer capture below prevents the normal focus transfer. A previous
   // text selection must not consume Space, Delete, or a timeline shortcut.
   const editor=document.activeElement;
   if(editor?.matches('textarea,input,select')||editor?.isContentEditable)editor.blur();
   const badge=e.button===0&&e.target.closest('.cueMode')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey;
   const pan=e.button===1||api.panning();
   const runningBeforeSeek=clock.playing;e.preventDefault();api.stopPreview();
   let {track,i,button}=target(e);
   const st=api.state(),list=st[track],pick=api.pick(),origin=clock.frame,n=clock.frames;
   const initial=coordinates(e),old=pick.track===track&&pick.ids.includes(i),toggle=e.metaKey||e.ctrlKey;
   const m=mode={id:e.pointerId,track,i,initial,scroll:scroll.scrollLeft,x:e.clientX,origin,pick,list,range:st.range,run:runningBeforeSeek,kind:'pan',moved:false};
   (button||rail).setPointerCapture(e.pointerId);
   if(pan)return;
   m.plain=!toggle&&!e.shiftKey&&!e.altKey;if(badge)m.badge=e;
   if(m.run&&!badge)api.pause();
   const handle=e.target.dataset.handle;
   if(handle!=null||!track){
    m.kind=handle!=null?'bound':e.shiftKey?'range':'seek';
    m.snap=magnet(snapPoints(st,clock,null,new Set(),m.kind==='seek'?null:origin,'',m.kind!=='seek',pick),[0],0,m.kind==='seek'?n-1:n,clock.fps);
    m.index=+handle;m.base=handle!=null?st.range[m.index]:m.snap(initial/units(),units(),api.snap()&&!e.altKey,e.timeStamp).delta;
    if(m.kind==='seek'){scrubStart(m.base,rail.clientWidth,true)}
    return
   }
   let edge=e.target.dataset.edge||'';
   if(e.shiftKey||toggle&&track!=='cues')edge='';
   if(track==='cues'&&i>=0&&list[i].gap){
    m.i=i=-1;m.empty=true;edge='';
    if(!e.shiftKey&&!toggle){api.seek(clamp(Math.round(initial/units()),0,n-1));api.choose(emptyPick('cues'))}
   }
   if(track==='cues'&&i>=0&&!badge&&(!toggle||edge)&&!e.shiftKey){
    m.kind='block';m.edge=edge;m.clone=e.altKey&&!edge;
    m.active=old&&!edge?{...pick,active:i}:exclusive('cues',i);
    api.choose(m.active);if(!m.clone)api.seek(list[i].frame,true);
    const a=bounds(st,m.active,n);m.handle=edge==='right'?a[1]:a[0];
    const points=snapPoints(st,clock,track,new Set(m.active.ids),origin,edge);
    m.snap=edge?magnet(points,[0],0,n,24):magnet(points,a,-a[0],n-a[1],24);return
   }
   if(track==='cues'&&edge==='right'){if(i+1<list.length)i++;else edge=''}
   if(track==='cues'&&edge&&i===0)edge='';
   m.i=i;
   if(i>=0&&edge){
    m.kind='move';m.edge=track==='lines'?edge:'boundary';m.active=exclusive(track,i);
   }else if(i>=0&&(old||e.altKey)&&!e.shiftKey&&!toggle){
    m.kind=e.altKey?'copy':'move';m.active=old?{...pick,active:i}:exclusive(track,i);
   }else{
    m.kind='sweep';m.add=toggle&&pick.track===track;m.shift=e.shiftKey;
    m.active=i>=0?extend(pick,track,i,e.shiftKey,toggle):m.add?pick:emptyPick(track);
   }
   api.choose(m.active);
   if(!badge&&i>=0&&m.kind!=='copy'&&!toggle&&!e.shiftKey)api.seek(list[i].frame,true);
   if(m.kind==='move'||m.kind==='copy'){
    const action=m.action=m.kind==='copy'?copies(list,track,m.active.ids,n):plan(list,track,m.active.ids,n,m.edge||'',api.ripple());
    if(!action)return;
    const points=snapPoints(st,clock,track,action.moving||new Set(),origin,m.edge);
    m.snap=magnet(points,action.handles,action.lo,action.hi,clock.fps);
    m.region=bounds(st,m.active,n);
   }
  };
  function drawDrag(e){
   const m=mode;if(!m)return;
   const st=api.state(),u=units(),x=coordinates(e),d=x-m.initial,n=clock.frames;
   if(m.kind==='pan'){scroll.scrollLeft=m.scroll-(e.clientX-m.x);lockUntil=performance.now()+1200;return}
   if(!m.moved&&Math.abs(d)<3&&!(m.kind==='pad'&&Math.abs(e.clientY-m.startY)>4))return;
   if(!m.moved&&m.badge&&m.run)api.pause();
   m.moved=true;
   if(m.kind==='block'||m.kind==='pad')return dragLook(e,m,st,u,x,d);
   const enabled=api.snap()&&(!e.altKey||m.kind==='copy');
   if(m.kind==='sweep'){
    const a=clamp(Math.min(x,m.initial)/u,0,n),b=clamp(Math.max(x,m.initial)/u,0,n);
    const ids=new Set(m.add?m.pick.ids:[]);
    const start=levelAt(m.list,a);let low=-1,high=-1;
    for(let i=start;i<m.list.length&&m.list[i].frame<=b;i++){
     if(endAt(m.list,i,n)<=a||m.list[i].gap)continue;
     if(low<0)low=i;high=i;ids.add(i)
    }
    const active=d>=0?high:low,anchor=d>=0?low:high;
    const p=m.shift&&active>=0?extend(m.pick,m.track,active,true,m.add):{track:m.track,ids:[...ids].sort((a,b)=>a-b),active:active<0?m.active.active:active,anchor:anchor<0?m.active.anchor:anchor};
    if(p.ids.join()!=api.pick().ids.join()||p.active!==api.pick().active)api.choose(p);
    band(m.track,a*u,b*u,'selecting');feedback(x,null,p.ids.length+' selected');return
   }
   if(['range','bound','seek'].includes(m.kind)){
    const hit=m.snap(m.kind==='bound'?m.base+d/u:x/u,u,enabled,e.timeStamp,e.type==='pointerup'),f=hit.delta;
    if(m.kind==='seek'){scrubTo(f);feedback(x,hit,code(f,24));return}
    if(m.kind==='range'){
     const a=clamp(Math.min(m.base,f),0,n-1);st.range=[a,clamp(Math.max(m.base,f),a+1,n)]
    }else st.range=m.index?[m.range[0],clamp(f,m.range[0]+1,n)]:[clamp(f,0,m.range[1]-1),m.range[1]];
    const q=$('bounds');q.hidden=false;q.style.left=st.range[0]*100/n+'%';q.style.width=(st.range[1]-st.range[0])*100/n+'%';
    feedback(x,hit,code(f,24)+'  ·  '+((st.range[1]-st.range[0])/24).toFixed(2)+' s');return
   }
   if(!m.action)return;
   let hit=m.snap(d/u,u,enabled,e.timeStamp);
   if(m.kind==='copy'&&hit.label&&!m.action.valid(hit.delta))hit=m.snap(d/u,u,false);
   const delta=m.delta=hit.delta;
   const offset=(delta>0?'+':'')+delta+' f';
   if(m.kind==='copy'){
    const [a,b]=m.region;m.copy=m.action.make(delta);
    band(m.track,(a+delta)*u,Math.min(n,b+delta)*u,m.copy?'copying':'conflict');
    feedback(x,hit,m.copy?'Copy   '+offset:'No space');return
   }
   const list=st[m.track]=m.action.apply(delta);
   const item=list[m.i];
   if(m.track==='lines'){
    for(const i of m.action.moving){
     const b=$('lineTrack').children[i],l=list[i];
     b.style.left=l.frame*100/n+'%';b.style.width=(l.end-l.frame)*100/n+'%'
    }
   }else clips(false);
   const cursor=m.edge==='right'?item.end:item.frame;
   api.seek(Math.min(n-1,cursor-(m.edge==='right'?1:0)),true);
   const len=endAt(list,m.i,n)-item.frame;
   feedback(x,hit,offset+'  ·  '+code(cursor,24)+'  ·  '+(len/24).toFixed(2)+' s')
  }
  function edgeScroll(){
   auto=0;if(!mode?.moved||mode.kind==='pan')return;
   const e=mode.last,r=scroll.getBoundingClientRect(),dist=e.clientX-r.left<35?e.clientX-r.left-35:Math.max(0,e.clientX-r.right+35);
   if(!dist)return;
   const old=scroll.scrollLeft;
   scroll.scrollLeft+=Math.sign(dist)*clamp((dist/9)**2,1,34);
   if(scroll.scrollLeft!==old){drawDrag(e);auto=requestAnimationFrame(edgeScroll)}
  }
  rail.onpointermove=e=>{
   if(!mode||mode.id!==e.pointerId)return;
   mode.last=e;drawDrag(e);
   if(!auto&&mode.moved)auto=requestAnimationFrame(edgeScroll)
  };
  function finish(cancel){
    const m=mode;if(!m)return false;mode=null;if(m.kind==='seek')scrubEnd(cancel);
    cancelAnimationFrame(auto);auto=0;tag.hidden=guide.hidden=marquee.hidden=true;
    const st=api.state();
    if(m.kind==='block'||m.kind==='pad')return finishBlock(m,cancel);
    if(m.kind==='pan'){if(cancel)scroll.scrollLeft=m.scroll;return true}
    if(cancel){
     if(m.track)st[m.track]=m.list;
     st.range=m.range;api.choose(m.pick);api.seek(m.origin,true);icons()
    }else if(m.moved&&(m.kind==='bound'||m.kind==='range')){
     const range=st.range;st.range=m.range;api.before();st.range=range;api.range();api.save()
    }else if(m.moved&&(m.kind==='copy'||m.kind==='move')){
     const list=m.kind==='copy'?m.copy?.out:st[m.track];st[m.track]=m.list;
     if(list&&list!==m.list){
      api.before(m.origin);st[m.track]=list;
      const p=m.copy?.pick||m.active;api.choose(p);api.save();icons();
      if(m.track==='lines')api.changed();
      if(m.copy)api.seek(list[p.active].frame,true)
     }else{clips();if(m.kind==='copy')api.status('Move the copies to a free position')}
    }else if(!m.moved&&m.badge){
     api.inspect('motion','cuts');api.menu(m.badge,'cues')
    }else if(!m.moved&&m.kind==='move'&&m.active.ids.length>1){
     api.choose(exclusive(m.track,m.i))
    }
    if(!cancel&&!m.badge&&m.track&&api.pick().ids.length&&((!m.moved&&m.i>=0&&!m.edge)||m.kind==='sweep')){
     api.inspect(m.track==='cues'?'looks':'lyrics','top')
    }
    if(m.run&&!clock.playing)api.start();
    return true
  }
  // Modifier changes take effect at a stationary pointer as well.
  const updateModifier=e=>{
   if(mode?.moved&&mode.last&&['Shift','Control','Alt','s','S'].includes(e.key)){
    const last=mode.last;
    mode.last={clientX:last.clientX,clientY:last.clientY,altKey:e.altKey,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey};drawDrag(mode.last)
   }
  };
  window.addEventListener('keydown',updateModifier);
  window.addEventListener('keyup',updateModifier);
  window.addEventListener('blur',()=>{if(mode)finish(true)});
  rail.onpointerup=e=>{if(mode?.id===e.pointerId){if(mode.kind==='seek')drawDrag(e);finish(false)}};
  rail.onpointercancel=rail.onlostpointercapture=e=>{if(mode?.id===e.pointerId)finish(true)};
  events.ondblclick=e=>{
   const row=e.target.closest('.event')
   if(!row||!api.canEdit())return
   const i=Array.from(events.children).indexOf(row),r=row.getBoundingClientRect()
   const j=e.clientX>=r.right-6?i+1:e.clientX<=r.left+6||e.target.closest('.cueMode,.edges48')?i:0
   if(j>0&&api.state().cues[j]&&!api.state().cues[j].gap){
    api.choose(exclusive('cues',j));api.inspect('motion','cuts')
   }else if(i>=0)api.inspect('looks','top')
  }
  rail.onwheel=e=>{
    e.preventDefault();if(mode)return;lockUntil=performance.now()+900;
    if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)){
      scroll.scrollLeft+=e.shiftKey?e.deltaY:e.deltaX;return;
    }
    const ratio=(e.clientX-scroll.getBoundingClientRect().left)/scroll.clientWidth;
    track*=Math.exp(-e.deltaY*.0023);resize(ratio);
  };
  const scale=t=>{
    track=t;resize(clamp((clock.time*rail.clientWidth/clock.duration-scroll.scrollLeft)/scroll.clientWidth,0,1));
  };
  $('zoomIn').onclick=()=>scale(track*1.6);$('zoomOut').onclick=()=>scale(track/1.6);$('fit').onclick=()=>scale(1);
  $('fitPicked').onclick=fitSelection;
  zoom.oninput=()=>scale(Math.pow(maxZoom(),zoom.value/100));zoom.ondblclick=$('fit').onclick;
  new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>resize())}).observe(scroll);
  function fitSelection(){
   const range=bounds(api.state(),api.pick(),clock.frames);if(!range)return;
   const [a,b]=range;track=clock.frames/(b-a)*.86;resize();
   scroll.scrollLeft=(a+b)*.5*units()-scroll.clientWidth/2;lockUntil=performance.now()+1300
  }
  let lastStart=0;
  scroll.addEventListener('scroll',()=>{if(rail.clientWidth)lastStart=scroll.scrollLeft/rail.clientWidth});
  function snapshot(){return hiddenView||{zoom:track,start:rail.clientWidth?scroll.scrollLeft/rail.clientWidth:lastStart}}
  function resume(v){
   if(!v||!Number.isFinite(v.zoom)||!Number.isFinite(v.start))return;
   if(!scroll.clientWidth){hiddenView=v;return}
   track=clamp(v.zoom,1,maxZoom());resize();
   scroll.scrollLeft=clamp(v.start,0,1)*rail.clientWidth;lockUntil=performance.now()+850
  }
  return {advance,scrubStart,scrubTo,scrubEnd,isScrubbing:()=>seeking||needle.settling,repaintBand(){
    if(!api.appearance().styled){needle.cancel();$('wave').getAnimations().filter(a=>a.id==='wave').forEach(a=>a.cancel())}
    live(true)
   },invalidateLyrics(){graphBand.invalidate();if(waveView&&!window.recordsBridge)live(true)},armPad,snapshot,resume,tick,clips,graph,icons,overlays,paintSelection,fitSelection,fit:()=>scale(1),cancel:()=>finish(true),busy:()=>!!mode,reset(){track=1;hiddenView=null;lastStart=0;resize();icons();$('duration').textContent=code(clock.frames,clock.fps)}};
}
