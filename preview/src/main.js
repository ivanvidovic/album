import {spotlight} from './interface/focus.js'
import {colorField} from './interface/color-picker.js'
import {initialLyrics} from './modules/lyric-style.js'
import {colorStudio} from './interface/color-picker.js'
import {hex as swatchHex} from './modules/type-ink.js'
import {bloomPalette} from '../albums/night-bloom/scene.js'
import {plotPalette} from './modules/analysis.js'
import {editionPalette} from './modules/editions.js'
import {paintGlyph,inkDefaults,setting} from './modules/type-ink.js'
import {buildType,settlePanels} from './interface/type-studio.js'
import {contextSheet,pointBox} from './interface/float.js'
import {makeFlow} from './interface/flow-panel.js'
import {boundary,maximumSpan,spanLimits} from './engine/boundary.js'
import {designs,loadPrints} from './modules/prints.js'
import {installPattern} from './modules/editions.js'
import {playhead} from './interface/resin.js'
import {appearance} from './interface/appearance.js'
import {createBand,paletteSource,albumPalette,printPattern,preparePrint} from './interface/threads.js'
import {createTide} from './interface/tide.js'
import {glidePose} from './interface/wave.js'
import {recordPress} from './interface/record-label.js'
import {score,tones} from './interface/score.js';
import {intervals,keepPins,refreshGaps,splitBlock,removeBlocks,clipboard,pasteBlocks,duplicateBlocks,moveBlocks,putBlock} from './modules/blocks.js';
import {restoreMissingWord,types,partType,uid,tags,identify,wordFrame,newPart,setPart,mergePart,sheetText,structureFromSheet,headings,retimeText,targetFrame,advance,followLinks,copySection} from './modules/structure.js';
import {wordAudition} from './modules/audition.js';
import {needsReview,tightCue,confirmReading,rememberReading} from './modules/reading.js';
import {recordPreferences} from './modules/record-preferences.js';
import {projectPanel} from './interface/projects.js';
import {scanView} from './interface/scan-view.js';
import {pair,prepareGuide,finishGuide,withLocks} from './modules/alignment.js';
import {recovery} from './modules/recovery.js';
import {shortcuts} from './interface/shortcuts.js';
let keys;
import {presets as transitionSpecs,titleOf,strength,tearMix,copyTuning} from './engine/techniques.js';
import {followLoupe,paintLoupes,drawDetail} from './interface/loupe.js';
import {paletteSubject,placePalette} from './interface/palette-placement.js';
import {bindContextRange,adjusting} from './interface/context-range.js';
import {trim,limits,installOutputRange} from './interface/output-range.js';
import {outputs,ids,coverId,prepare,profile,board,resolved,linkProperty,actorSettings,paired,timeRange,validate,job,titleSlug,frameKeys,localFrame,setFrame,follows,detach,designate} from './modules/outputs.js';
import {renderSet} from './modules/batch.js';
import {installViewport} from './interface/viewport.js';
import {installWheel} from './interface/wheel.js';
import {wiggleDial} from './interface/wiggle.js';
import {retype} from './modules/retype.js'
import {typeTarget} from './interface/type-target.js';
let direct=null,hovered=null,lettering,viewport,detail=false,detailTimer;
import {previewGlyph,choices,optionRow,cuts,motion,waves} from './interface/choices.js';
import {emptyPick,exclusive,bounds,plan,copies,pulseGrid,reroll} from './modules/edit.js';
import {openMenu,closeMenu,attachControls,installGuides} from './interface/tools.js';
import {beginTurn,finishTurn} from './engine/turn.js';
import {directionDial} from './interface/direction.js';
import {author,initialize,isPaint,heading as previewHeading} from './engine/direction.js';
import {techniques,spanDefault} from './engine/transfer.js';
import {analyze,visualChoices,plot,loadPrint} from './modules/analysis.js';
import {lineAt,output,framing} from './modules/renderer.js';
import {wordStarts,readSheet,parseSheet,settle,listen,linesFromWords} from './modules/lyrics.js';
import {sequence,modes,baseline,behavior,chooseSection} from './modules/sequence.js';
import {font as sampleFont,patterned as sampleCase,cases,axesAt} from '../assets/fonts/library.js';
import {detect,presets as renderPresets,download} from './modules/export.js';
import {zipSync,unzipSync,strToU8,strFromU8} from '../lib/zip.js';
import {code} from './interface/timeline.js';
let sourceFile=null,artFile=null,fontFile=null,recognizer=null,artistPreview=null,forcedText=null;
let stopFilm=false,takeSurface=null,view='both',deviceLevel=0;
let wideOutput,tallOutput,modeCPU=new URLSearchParams(location.search).has('canvas'),tuneTicks=0,lastBudget=0,expensive=0;
let tempType=null,exporting=false;
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')document.documentElement.setAttribute('data-tab-nav','')
},true)
document.addEventListener('pointerdown',()=>document.documentElement.removeAttribute('data-tab-nav'),true)

const nativeReady=detect();
import {driveRows,setDrive} from './modules/drive-controls.js';
import {openTake} from './engine/take.js';
import {album as legacy} from './modules/project-defaults.js';
import {aspectPose,reflow} from '../albums/night-bloom/lettering.js'
import {bloomId,bloomCues,bloomLooks,petals,bloomDefaults,bloomDials,seedBloom,isBloom} from '../albums/night-bloom/project.js'
import {createBloom} from '../albums/night-bloom/scene.js'
import {albumLook} from './interface/threads.js'
const album={...legacy,looks:structuredClone(legacy.looks),slots:legacy.slots,panelIds:null}
let botanical,flat,landscape,loadingLandscape,master,upgradeFactoryMap
const ensureDisplayFace=()=>loadDisplayFace().catch(()=>issue('Lowdrag Narrow is unavailable.'))
const forBotanical=s=>isBloom(s)||s?.edition!=null
// The old botanical renderer is allocated solely for an imported project of that type.
function printScene(project){
 if(isBloom(project))return botanical??=createBloom()
 return flat??=createPrintSurface()
}
let legacyPress
function oldPrints(){
 return legacyPress??=loadPrints().catch(e=>{legacyPress=null;throw e})
}
async function prepareLandscape(){
 if(landscape)return landscape
 if(!loadingLandscape)loadingLandscape=(async()=>{
  const [{loadArtwork,createScene},factory,catalog46]=await Promise.all([
   import('../albums/american-fable/scene.js'),import('../albums/american-fable/master.js'),readFills(),loadPrint(),ensureDisplayFace()
  ])
  const art=await loadArtwork()
  master=factory.master;upgradeFactoryMap=factory.upgradeFactoryMap
  showFills=fillEditor($('fillControls'),catalog46,{before,state:()=>state,warn,resize:locatePalette,
   live(){refreshFills();mark()},
   commit(){refreshFills();save();ui.icons();sync();queuePreview();mark()}
  })
  return landscape=createScene(art)
 })().catch(error=>{loadingLandscape=null;throw error})
 return loadingLandscape
}
function chooseScene(next){
 if(scene===next)return false
 scene=next;lastFills=-1
 if(!$('surface').hidden)paintMaterials()
 album.panelIds=scene.botanical?null:legacy.panelIds
 album.slots=scene===botanical?petals:legacy.slots
 const looks=scene===botanical?bloomLooks:legacy.looks
 for(const [i,p] of album.looks.entries()){
  Object.assign(p,looks[i])
  presets[i].querySelector('.bottom').childNodes[1].textContent=p.name
  label(presets[i],p.name+' · '+(i+1))
 }
 return true
}
import {readFills,prepareFills,plateKey} from './modules/fills.js'
import {fillEditor} from './interface/fill-editor.js'

import {typeBrowser} from './interface/type-browser.js'
import {axisKey,variation,ensureFace,faces,initFaces,loadDisplayFace,localFont,localIndex,lowdragIndex} from '../assets/fonts/library.js';

import {clamp,canvas,levelAt,poseAt,insertAt,same} from './engine/scene.js';
import {Transport,memory} from './engine/audio.js';
import {timeline} from './interface/timeline.js';
import {initIcons,icon,label} from './interface/icons.js';

const $=id=>document.getElementById(id),all=selector=>[...document.querySelectorAll(selector)];
import {retiredFactory} from './modules/recovery.js'
const practice36=new URLSearchParams(location.search).get('practice')
// The private recording and collected projects stay on the desktop.
const pages=location.hostname.endsWith('.github.io')
const touchFiles=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
const preview=document.documentElement.hasAttribute('data-studio-preview')
const scratch36=new Map()
const journal36=practice36?{getItem:k=>scratch36.get(k)??null,setItem:(k,v)=>scratch36.set(k,v),removeItem:k=>scratch36.delete(k)}:null
const clock=new Transport(album.fps),media=practice36?{get:async k=>scratch36.get(k),put:async(k,v)=>scratch36.set(k,v)}:memory(),root=(preview?'studio.preview.beta2.':'studio.beta2.')+album.id+'.';
const storage=(k,def)=>{try{return JSON.parse((journal36||localStorage).getItem(root+k))??def}catch{return def}};
const put=(k,v)=>{try{(journal36||localStorage).setItem(root+k,JSON.stringify(v))}catch{issue('Your browser could not keep this edit. Leave this tab open until storage is available.')}};
let state,trackId='',selected=0,armed=false,live=null,cut='cut',scene,ui,device,mode,lastClockFrame=-1;
let snap=storage('snap',true),holdSpace=false,panned=false,dirty=true,current=-1;
let artworkRevision=0
let undo=[],redo=[],presets=[],inputs=[],wakeTimer,noticeTimer,issueText='',ready=false,newTrack=0,initialIdle=true;
const defaults=id=>({lyricFlow:{master:{id:'adaptive'}},cues:album.initial(),settings:structuredClone(album.settings),lines:[],words:[],sections:[],range:null,recipe:structuredClone(baseline)});
// Detached controls use their defaults until the first verified recording arrives.
state=defaults();prepare(state,1);clock.duration=0;
const activeId=()=>view==='wide'?'youtube':view==='tall'?state.delivery.other:state.delivery.focus;
let colorDraft=null,picker20
const pick=options=>(picker20??=colorStudio(storage,put))(options)
function draftInk(values){
 colorDraft=values
 lyricDemo?.frame()
 mark()
}
function openInk(anchor,label,key,color,alpha){
 const target=currentSettings(),owner=state,baseAlpha=alpha?setting(target,alpha):undefined
 const values=(c,a)=>({[key]:parseInt(c.slice(1),16),...(alpha?{[alpha]:a}:{})})
 const prior=anchor.textContent,show=(c,caption)=>colorField(anchor,c,caption)
 pick({anchor,label,color,alpha:baseAlpha,
  preview(c,a){show(c);draftInk(values(c,a))},
  cancel(){show(color,prior);draftInk(null)},
  commit(c,a){
   draftInk(null)
   if(owner!==state)return
   if(c.toUpperCase()!==color.toUpperCase()||alpha&&a!==baseAlpha){
    before();Object.assign(target,values(c,a));save();sync();queuePreview()
    if(key.startsWith('vis'))paintBank()
   }
   show(c,c.toUpperCase()===color.toUpperCase()&&target[key]<0?'Inherited':null);mark()
  }})
}
openInk.previewWord=(k,c)=>draftInk({emphasis:{...state.settings.emphasis,[k]:{...state.settings.emphasis?.[k],color:c}}})
openInk.clear=()=>draftInk(null)
function inkGroup(name,after,defs){
 const row=E('div','colors20');row.id=name;after.after(row)
 const chips=defs.map(([key,title],i)=>{
  const b=E('button','',title);b.type='button';b.dataset.inkKey=key;b.id='color-'+key
  b.setAttribute('aria-label',title)
  const field=E('div','field23');field.append(E('span','',title),b);row.append(field)
  b.onclick=()=>openInk(b,title,key,b.dataset.hex,key==='surfaceInk'?'surfaceAlpha':null)
  return b
 })
 const reset=E('button','reset20')
 icon(reset,'reset');label(reset,name==='surfaceColors'?'Reset Surface Tint':'Restore Original Colors')
 reset.onclick=()=>{
  before()
  for(const [key] of defs){
   const t=currentSettings()
   t[key]=-1
   if(key==='surfaceInk')t.surfaceAlpha=25
  }
  save();sync();queuePreview();mark()
 }
 row.append(reset)
 row.update=colors=>chips.forEach((b,i)=>{
  colorField(b,colors[i]);const c=b.dataset.hex=b.dataset.field
  b.title=defs[i][1]+' · '+c
 })
 return row
}
function updateInks(){
 if(!$('signalColors'))return
 const s=currentSettings(),v=plotPalette(s.lightInk,s)
 $('materials').hidden=forBotanical(state)||!!s.signal||!!state.cover
 $('signalColors').update([v.stage,v.main,v.signal])
 $('surfaceColors').update([s.surfaceInk>=0?swatchHex(s.surfaceInk):'#b96f45'])
 const bloom=$('petalColors')
 bloom.hidden=!isBloom(state)||!!s.signal||!!state.cover
 if(!bloom.hidden){
  const ids=previewValues(),p=bloomPalette(s)
  bloom.update([p[ids[3]][0],p[ids[0]][3],s.orbitInk>=0?swatchHex(s.orbitInk):bloomPalette({})[ids[4]][3]])
 }
 if(state.edition!=null)$('printColors')?.update(editionPalette(state.edition,s))
}
const currentSettings=()=>actorSettings(state,activeId());
const viewState=(right,source=state)=>{
 const id=right?state.delivery.other:'youtube',out=resolved(source,id,clock.frames);
 if(colorDraft&&!take&&!exporting){
  for(const [key,v] of Object.entries(colorDraft)){
   const own=t=>Object.hasOwn(profile(state,t).own,key)
   if(id===activeId()||!own(activeId())&&!own(id))out.settings[key]=v
  }
 }
 // An editor selection loops inside a full-song board until the operator
 // auditions its full output. Explicit delivery trims always own their phase.
 if(source.delivery&&profile(source,id).full&&source.range&&audition?.kind!=='output')out.skyRange=source.range;
 if(take&&!right)out.marqueeRange=[Math.max(0,take.frame-take.count),Math.min(clock.frames,take.frame+limit-take.count)];
 return out
};
let drawingCards=null,resumeCards=null,boardKey='';

const selectedCue=()=>state.cues[selected];
const snapShot=frame=>JSON.stringify({state,selected,cut,picked,frame:Number.isFinite(frame)?frame:clock.frame});
let raf481=0,awake481=false,probe481=null,previewCost=0,stableSince=0,lastScale=0
function requestPaint(){
 if(awake481&&!raf481&&(!document.hidden||take))raf481=requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){mark();requestPaint()}})
function mark(){dirty=true;guides?.refresh();requestPaint()}
function issue(message){
  issueText=message;$('issues').hidden=false;label($('issues'),message);if(ready&&!window.recordsBridge)spotlight($('issues'),{scroll:false})
}
function status(message){
  $('notice').textContent=message;$('notice').hidden=false;clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').hidden=true,1250);
}
function dialog(title,rows){
  $('dialogTitle').textContent=title;$('dialogBody').replaceChildren();
  for(const [k,t] of rows){
    const r=document.createElement('div'),key=document.createElement('strong'),info=document.createElement('span');
    key.textContent=k;info.textContent=t;r.append(key,info);$('dialogBody').append(r);
  }
  $('details').showModal();
}
function previewValues(){
  return live?.values||poseAt(state.cues,clock.frame,album.order,clock.frames,album.panelIds);
}
// Keep editor state separate from the delivered artwork and portable files.
// Restore an audition at its entry point. Never restart recording on load.
const library=recovery(root,media,issue,()=>({art:artFile,font:fontFile}),journal36);
installPattern(printPattern)
import {configureButton} from './interface/configurable.js'
const studioGraph=Object.freeze({styled:false})
const stylings=appearance({tide:()=>$('recFrame')?.contentWindow?.beginThemeTide?.(),read:storage,write:put,clock,state:()=>state,id:()=>trackId,
 changed(){
  if(!state)return
  if(window.recordsBridge)$('recFrame')?.contentWindow?.redrawTimeline?.()
  else ui?.repaintBand()
 },
 async apply(v,pattern){
  const source=state
  if(pattern)await preparePrint(pattern)
  if(source!==state)throw Error('The active project changed.')
  before()
  if(pattern!==undefined){
   if(pattern){state.settings.sleevePattern=pattern;state.settings.showMotif=1}
   else delete state.settings.sleevePattern
   mark();queuePreview();syncEdition()
  }
  if(window.recordsBridge&&v&&v.styled!==stylings.sync().styled)
   $('recFrame')?.contentWindow?.beginThemeTide?.()
  if(v)state.timelineAppearance=v;else delete state.timelineAppearance
  save();noteHere()}
})
function lyricButton(){
 const b=$('quickLyrics'),on=!!state.settings.caption
 icon(b,on?'eye':'blind');pressed(b,on)
 b.disabled=!state.lines?.length||!state.settings.lyricMode
 label(b,b.disabled?'No Lyrics':(on?'Hide':'Show')+' Lyrics on Artwork')
}
let restoringDesk=false,deskTimer=0,editing=false;
let pendingDesk=null
function saveDesk(flush=false){
 if(pendingDesk)return
 clearTimeout(deskTimer);
 if(!ready||restoringDesk||!ui||!viewport)return;
 if(editing&&!ui.busy()&&!rangeUI?.active()){
  library.store(trackId,state,undo,redo);editing=false
 }
 const tabName=document.querySelector('[data-tab][aria-selected=true]')?.dataset.tab;
 const rack=document.querySelector('.rack');
 if(tabName&&!outputMode&&rack.clientWidth)offsets.set(tabName,rack.scrollTop);
 const nonnegative=id=>Math.max(0,$(id)?.scrollTop||0);
 const setup={
  frame:audition?.frame??clock.frame,view,active:activeId(),tab:tabName,guides:$('guides').getAttribute('aria-pressed')==='true',
  output:outputMode,hideSide:document.body.classList.contains('hideSide'),hideDeck:document.body.classList.contains('hideDeck'),
  dock:outputMode?dock.scrollTop:outputScroll,scrolls:Object.fromEntries(offsets),faces:nonnegative('faces'),lyrics:nonnegative('lyricList'),
  timeline:audition?.zoom??ui.snapshot(),viewport:viewport.snapshot(),picked,
  selection,anchor,locked,textIndex:lettering.index(),main:document.querySelector('main').scrollTop
 };
 library.workspace(trackId,setup);
 if(flush)library.flush()
}
function soon(){
 if(!ready||restoringDesk)return;
 clearTimeout(deskTimer);deskTimer=setTimeout(saveDesk,230)
}
function watchDesk(){
 for(const event of ['click','pointerup','keyup','wheel','resize','scroll','change'])
  window.addEventListener(event,soon,{capture:true,passive:true});
 window.addEventListener('input',e=>{
  if(!ready||restoringDesk||e.target.closest?.('#keyEditor'))return;
  if(e.target.id==='sheet'){if(waitingForSong){waitingForSong.sheet=e.target.value;return}state.sheetDraft=e.target.value}
  editing=true;soon()
 },true);
 window.addEventListener('pagehide',()=>{saveDesk(true);library.versions.flush()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveDesk(true)});
 setInterval(()=>{if(clock.playing&&!document.hidden&&!audition&&!take)saveDesk()},4000)
}
function applyDesk(d){
 if(!d)return;
 if(typeof d.guides==='boolean'&&d.guides!==($('guides').getAttribute('aria-pressed')==='true'))$('guides').click();
 if(['wide','tall','both'].includes(d.view))setView(d.view);
 if(view==='both'&&(d.active==='youtube'||d.active===state.delivery.other))focusSide(d.active!=='youtube');
 for(const [id,k] of [['sideToggle','hideSide'],['deckToggle','hideDeck']]){
  const flag=!!d[k];document.body.classList.toggle(k,flag);pressed($(id),flag)
 }
 // Opening a project parks the transport at the start. Keep its edit
 // selection and zoom independent of the last listening position.
 const p=d.picked;
 if(['lines','cues'].includes(p?.track)&&Array.isArray(p.ids)){
  const ids=p.ids.filter(i=>Number.isInteger(i)&&state[p.track][i]);
  choose({track:p.track,ids,active:ids.includes(p.active)?p.active:(ids[0]??-1),anchor:state[p.track][p.anchor]?p.anchor:(ids[0]??-1)})
 }
 const name=all('[data-tab]').find(el=>el.dataset.tab===d.tab)?.dataset.tab||'looks';
 offsets.clear();tab(name);
 for(const [k,y] of Object.entries(d.scrolls||{}))if(Number.isFinite(y))offsets.set(k,y);
 outputScroll=d.dock||0;workspace(!!d.output,false);
 document.querySelector('.rack').scrollTop=offsets.get(name)||0;
 if(outputMode)dock.scrollTop=outputScroll;
 $('faces').scrollTop=d.faces||0;$('lyricList').scrollTop=d.lyrics||0;
 document.querySelector('main').scrollTop=d.main||0;
 viewport.resume(d.viewport);
 ui.resume({...d.timeline,start:0});
 if(d.selection==='type'&&Number.isInteger(d.textIndex))lettering.select(d.textIndex);
 if(['sky','road','car','type'].includes(d.selection)||Number.isInteger(d.selection)&&album.slots[d.selection]){
  openPalette(d.selection);
  if(d.anchor?.local)anchor=d.anchor;
  if(d.locked)locked=d.locked;
  locatePalette()
 }
 mark()
}
async function switchProject(id,seq=++newTrack){
 if(id===bloomId||retiredFactory(id))return issue('Open a saved project copy instead.')
 if(isEdition(id))return openEdition(id,false,seq)
 if(id===trackId){closeSheet();return}
 const prepared=window.recordsBridge&&nextRecordings.get(id)
 const entry=prepared?await prepared.catch(()=>null):null
 nextRecordings.delete(id)
 const file=entry?.file||await media.get(root+'audio:'+id);
 if(seq!==newTrack)return
 if(!file)return warn('Reopen the original audio or project copy to continue.');
 closeSheet();await setSong(file,false,{id,local:true,decoded:entry?.decoded},seq)
}

function save(){
 if(!ready)return
 if(ready&&state.delivery&&albumPalette(state,clock.cover))ui?.graph()
 if(isEdition(trackId))editionCache.set(trackId,state)
 if(state.sections?.some(x=>x.type==='Chorus'))guide36?.notify('section')
  if(ready){document.body.classList.toggle('pending28',!!state.awaitingAudio);$('pending28').hidden=!state.awaitingAudio;updateSong();if(state.awaitingAudio)$('audioInfo').textContent='Untimed'}
  if(state.delivery){
   const canvas=profile(state,'canvas');
   Object.assign(state.settings,{seconds:canvas.count/24,canvasStart:canvas.start,cycleLooks:canvas.cuts});
   for(const key of frameKeys){
    state.settings['wide'+key]=localFrame(state,'youtube',key);
    state.settings['tall'+key]=localFrame(state,'canvas',key)
   }
  }
  library.store(trackId,state,undo,redo);editing=false;soon();
  if(ready&&$('audioName').textContent){
   if($('songTitle').textContent!==titleHere())$('songTitle').textContent=titleHere();
   if(!restoringDesk)queuePreview()
  }
  if(ready){queueUI();dockSync?.();rangeUI?.refresh();syncPin();$('range').setAttribute('aria-pressed',String(!!state.range));}
  $('restore').hidden=trackId!==bloomId||JSON.stringify(state.cues)===JSON.stringify(bloomCues());
  $('undo').disabled=undo.length===0;$('redo').disabled=redo.length===0;
  $('clear').disabled=!state.cues.some(q=>!q.gap&&!q.pin);
  mark();
}
function before(frame){
  const a=snapShot(frame);
  if(undo.at(-1)!==a)undo.push(a);
  if(undo.length>120)undo.shift();redo=[];
}
function history(from,to){
  if(!from.length)return;
  if(nowScanning)cancelScan('Cancelled · history restored');
  stopPreview();to.push(snapShot());const h=JSON.parse(from.pop());
  if(upgradeFactoryMap&&clock.frames===recordedFrames){upgradeFactoryMap(h.state,h);correctFactoryLine(h.state)}
  removeDemoTheme(h.state,trackId)
  ;({state,selected,cut,picked}=h);
  picked??=emptyPick();
  $('sheet').value=state.sheetDraft??sheetText(state);
  updateBoards();if(outputMode)outputPanel();
  live=null;clock.setRange(state.range);save();ui.icons();refreshLyrics();sync();if(!clock.playing)seek(h.frame,true);
}
function pressed(el,value){el.setAttribute('aria-pressed',value?'true':'false')}
function select(i){
  selected=i;choose(exclusive('cues',i))
}
function syncCut(){syncPin()}
function sync(){
  flowPanel?.refresh()
  if(state?.settings){refreshFills();albumPalette(state,clock.cover)}
  const flower=isBloom(state)
  document.body.classList.toggle('bloom',flower)
  $('bloomPanel').hidden=$('bloomPhrase').hidden=!flower
  pressed($('bloomPhrase'),!!state.settings.bloomPhrasing)
  $('line').setAttribute('aria-label',flower?'Lyric text':'Text on the sun')
  syncEdition();syncBeta();updateInks();refreshPalette();refreshLinks();
  for(const item of inputs)item.refresh();
  for(const el of all('[data-rate]'))pressed(el,+el.dataset.rate===state.settings.printFps);
  for(const el of all('[data-face]'))pressed(el,+el.dataset.face===state.settings.face);
  lineField();if(!$('type').hidden){sampleText();lyricDemo?.()}
  lyricButton();icon($('typeEye'),state.settings.caption?'eye':'blind');pressed($('typeEye'),state.settings.caption);
  syncCut();pressed($('loop'),clock.loop);pressed($('snap'),snap);
}
function setLive(values){
  live={values:values.slice(),base:levelAt(state.cues,clock.frame),at:clock.frame};mark();
}
function place(values){
  if(!ready)return;
  initialIdle=false;
  const f=clock.frame;
  if(state.cues[levelAt(state.cues,f)].pin)return status('Pinned cue');
  before();const cue=insertAt(state.cues,f,values,state.recipe.cut||'step');cue.placement=state.recipe.placement||"center";cue.span=state.recipe.span;cue.seed=cue.frame;copyTuning(cue,state.recipe);initialize(state.cues,[[cue,state.recipe]]);live=null;select(state.cues.indexOf(cue));
  save();ui.icons();syncCut();
}
// Keyboard, pointer and any future controller all send this same scene command.
function dispatch(values,piece=null){
  if(!ready)return;
  if(state.settings.signal||state.cover){before();state.settings.signal=0;state.cover=false;save();sync()}
  initialIdle=false;
  if(armed)place(values);
  else if(picked.track==='cues'&&picked.ids.length>1&&!take){
    const targets=editable();if(!targets.length)return status('Selection pinned');
    before();for(const i of targets){
     delete state.cues[i].lookName;delete state.cues[i].auto;
     if(piece==null)state.cues[i].values=values.slice();
     else state.cues[i].values[piece]=values[piece]
    }
    done()
  }else if(clock.playing||take)setLive(values);
  else{
    const i=picked.track==='cues'&&picked.ids.length?picked.active:levelAt(state.cues,clock.frame);if(state.cues[i].pin)return status('Unpin this cue to edit');
    const q=state.cues[i];
    if(q.gap){
     const at=levelAt(state.cues,clock.frame)===i?clock.frame:q.frame;
     return applyBlock(putBlock(state.cues,clock.frames,at,{values,cut:at?state.recipe.cut:'cut',span:state.recipe.span,placement:state.recipe.placement||"center",seed:at},Math.round(24*state.recipe.pace)))
    }
    before();delete q.lookName;delete q.auto;q.values=values.slice();live=null;select(i);save();ui.icons();
  }
}
// The edit selection is independent of the playhead. Preview and transport
// state never enter the collected project or a rendered frame.
let guides,picked=emptyPick(),ripple=storage('ripple',false),audition=null,copied=null;
const looks=()=>picked.track==='cues'&&picked.ids.length?picked.ids:[selected];
const editable=()=>looks().filter(i=>state.cues[i]&&!state.cues[i].gap&&!state.cues[i].pin);
const cutTargets=()=>editable().filter(i=>i>0);
function choose(p){
 if(p.track==='cues'&&p.ids.some(i=>state.cues[i]?.gap)){
  const ids=p.ids.filter(i=>!state.cues[i]?.gap);
  p={...p,ids,active:ids.includes(p.active)?p.active:ids.at(-1)??-1,anchor:ids.includes(p.anchor)?p.anchor:ids[0]??-1}
 }
 if(lettering?.active()&&p.track!=='lines')lettering.clear();
 picked=p;markRows28();
 if(p.track==='cues'&&p.active>=0)selected=p.active;
 else selected=levelAt(state.cues,clock.frame);
 ui?.paintSelection();syncCut();dockSync?.()
}
let laneSelection=null
function clearLane(){
 if(!laneSelection)return
 laneSelection.element.classList.remove('selected48')
 laneSelection=null
}
document.addEventListener('pointerdown',clearLane,true)
function selectLane(){
 clearLane()
 const targets={events:'cues',lineTrack:'lines',parts:'sections',moments:'markers',wave:'audio'}
 const names={newSection:'parts',addMarker:'moments',audioOpen:'wave',looksOpen:'events',lyricsOpen:'lineTrack'}
 const hovered=Object.keys(targets).find(k=>$(k).matches(':hover'))||
  names[document.querySelector('.track:hover .trackName')?.id]
 const key=targets[hovered]
 if(!key||key==='lines'||key==='cues')return allClips(key||picked.track)
 choose(emptyPick('cues'))
 const element=$(hovered)
 laneSelection={element,key}
 element.classList.add('selected48')
 status(key==='audio'?'Full Recording Selected':state[key].length+' '+(key==='markers'?'Markers':'Sections')+' Selected')
}
function removeLane(){
 const key=laneSelection.key
 if(key==='audio'||!state[key].length||!canArrange())return
 const ids=new Set(state[key].map(x=>x.id))
 if(state.cues.some(q=>q.pin&&ids.has(q.link?.id)))return status('Pinned Look Protected')
 stopPreview(false);before()
 for(const q of state.cues)if(ids.has(q.link?.id)){delete q.link;delete q.mapBound}
 state[key]=[];clearLane();scoreUI.clear();done(emptyPick('cues'))
}
function allClips(track=picked.track){
 const ids=state[track].map((_,i)=>i).filter(i=>!state[track][i].gap);
 choose({track,ids,active:ids.includes(picked.active)?picked.active:(ids[0]??-1),anchor:ids[0]??-1})
 if(ids.length&&!outputMode)rackTab(track==='lines'?'lyrics':'motion','top',true)
}
function done(p=picked,frame){
 live=null;choose(p);save();ui.icons();refreshLyrics();sync();
 if(frame!=null)seek(frame,true)
}
function remove(rippleCut=false){
 if(picked.track==='cues'){
  const ids=editable();
  if(!ids.length)return status('Select an unlocked Look');
  stopPreview(false);
  const next=removeBlocks(state.cues,clock.frames,ids,rippleCut===true);
  if(!next)return status('Pinned block protected');
  before();state.cues=next;done(emptyPick('cues'));return
 }
 const lyrics=picked.track==='lines',key=picked.track;
 const ids=new Set(lyrics?picked.ids:cutTargets());
 if(!ids.size)return status(lyrics?'Select a lyric':'The opening frame and pins stay in place');
 stopPreview();before();state[key]=state[key].filter((q,i)=>!ids.has(i));
 const i=Math.min(Math.min(...ids),state[key].length-1);
 done(i<0?emptyPick(key):exclusive(key,i))
}
function nudge(delta){
 if(!picked.ids.length)return;
 stopPreview();if(clock.playing)pause(false);
 if(picked.track==='cues')return applyBlock(moveBlocks(state.cues,clock.frames,picked.ids,delta,clock.frame,false,true));
 const key=picked.track,src=state[key],m=plan(src,key,picked.ids,clock.frames,'',ripple);
 const items=m.apply(delta);if(items===src)return status('Reached a clip or track boundary');
 before();state[key]=items;done(picked,items[picked.active].frame)
}
function duplicate(){
 if(!picked.ids.length)return;
 if(picked.track==='cues')return applyBlock(duplicateBlocks(state.cues,clock.frames,picked.ids));
 const key=picked.track,copy=copies(state[key],key,picked.ids,clock.frames)?.after();
 if(!copy)return status('No free space for this selection');
 stopPreview();before();state[key]=copy.out;done(copy.pick,copy.out[copy.pick.active].frame)
}
function vary(){
 if(!editable().length)return status('Selection pinned');
 before();for(const i of editable())delete state.cues[i].lookName;const n=reroll(state,editable());done();status(n+' looks varied')
}
const surfaceKeys=['texture','grain','flecks','fiber','print','fleckSize','paperSize','inkSize','grainSize','printFps','independent','parts'];
function copyLook(){
 const q=selectedCue();if(!q||q.gap||picked.track!=='cues')return;
 blockCopy=clipboard(state.cues,clock.frames,looks());
 copied=structuredClone({placement:(selected?q:state.recipe).placement||"start",values:q.values,cut:selected?q.cut:state.recipe.cut,span:q.span||state.recipe.span,stroke:(selected?q:state.recipe).stroke,tuning:(selected?q:state.recipe).tuning,variants:(selected?q:state.recipe).variants,
   surface:q.surface||Object.fromEntries(surfaceKeys.map(k=>[k,state.settings[k]??(k==='parts'?{}:album.settings[k])]))});
 status(blockCopy.length+' copied · Paste at playhead')
}
function pasteLook(){
 if(!copied||picked.track!=='cues')return status('Copy a look first');
 const ids=editable();if(!ids.length)return status('Selection pinned');
 sheet('Paste Attributes',true);
 const choices=[['values','Imagery'],['cut','Transition'],['span','Duration'],['surface','Surface Treatment']];
 const checks=choices.map(([key,title])=>[key,check(title,key!=='surface')]);
 actions(act('Cancel',closeSheet),act('Paste',()=>{
  const fields=checks.filter(([,el])=>el.checked).map(([k])=>k);
  if(!fields.length)return;
  before();for(const i of ids)for(const k of fields){
   if(!i&&['cut','span'].includes(k))continue;
   if(k==='values'){delete state.cues[i].lookName;delete state.cues[i].auto}
   state.cues[i][k]=structuredClone(copied[k]);
   if(k==='cut'){
    state.cues[i].placement=copied.placement;copyTuning(state.cues[i],copied);
    if(copied.stroke)state.cues[i].stroke=structuredClone(copied.stroke);
    else delete state.cues[i].stroke
   }
  }
  done();closeSheet()
 },'check','primary'))
}
function setRipple(){
 ripple=!ripple;put('ripple',ripple);pressed($('ripple'),ripple);
 status(ripple?'Ripple on · Later clips follow':'Ripple off')
}
function loopSelection(){
 if(audition){stopPreview();return}
 const kind='selection',pair=bounds(state,picked,clock.frames);
 if(!pair)return status('Select clips to loop');
 audition={kind,frame:clock.frame,range:clock.range,loop:clock.loop,playing:clock.playing};
 clock.pause();clock.loop=true;clock.range=pair;seek(pair[0],true);
 $('previewExit').textContent='Selection loop  ×';$('previewExit').hidden=false;
 $('deck').classList.add('previewing');pressed($('loop'),true);ui.overlays();start()
}
function stopPreview(resume=true){
 if(!audition)return false;
 const old=audition;audition=null;clock.silent=false;if($('auditionOutput'))pressed($('auditionOutput'),false);
 clock.pause();if(old.kind==="flow")clock.reviewRate=1;clock.loop=old.loop;clock.range=old.range;seek(old.frame,true);
 $('previewExit').hidden=true;$('deck').classList.remove('previewing');ui.overlays();buttonStatus();
 if(old.kind==='flow'){ui.resume(old.zoom);flowPanel.endReview()}
 pressed($('loop'),old.loop);if(resume&&old.playing)start();return true
}
let strokeControl;
function strokeRows(){
 const rows=looks().map(i=>state.cues[i]).filter(q=>q&&q.frame>0);
 if(!rows.length)return [state.recipe];
 const open=rows.filter(q=>!q.pin);
 return open.length?open:rows
}
function mountStroke(host,recipe=null){
 let snapshot;
 const dial=directionDial(host,{
  begin(rows){
   if(!recipe){before();beginTurn(mark)}
   snapshot=rows.map(q=>[q,q.stroke])
  },
  input(rows,change){
   // Never accumulate rounding during a scrub. Frame jumps, playback and
   // a pointer outside the dock cannot retarget an in-progress gesture.
   for(const [q,stroke] of snapshot)q.stroke=stroke;
   author(recipe?[recipe]:rows[0]===state.recipe?[state.recipe]:state.cues,rows,change);
   if(!recipe){
    live=null;mark();
    if(host.id!=='durationPanel')strokeControl.draw(rows)
   }
  },
  end(){
   snapshot=null;
   if(!recipe){finishTurn();save();ui.icons()}
  }
 });
 return dial
}
function durationRack(host,recipe=null){
 host.classList.add('transitionFoot');
 const head=host.parentElement.querySelector('.toolRow');
 const dial=mountStroke(host,recipe),data=dial.el.querySelector('.strokeData');
 const face=dial.el.querySelector('.strokeFace');
 face.numbers=data;
 const swap=E('button','mini cutVariation');
 swap.type='button';icon(swap,'dice');label(swap,'New variation · Keep timing and material settings');
 host.append(data);head.append(swap);head.classList.add('cutHead');
 const glass=canvas(172,172);glass.className='transitionLoupe';
 label(glass,'Detail · Point at the artwork to magnify a region');
 const panel=E('div','materialControl');
 const breakup=E('div','paperControl');
 breakup.hidden=true;
 host.append(glass,panel,breakup);
 let current=null,input,pattern,targets=[],held=null;
 function showEnds(value,mixed){
  for(const end of breakup.querySelectorAll('.tearEnd'))pressed(end,!mixed&&value===+end.value)
 }
 const floating=host.id!=='durationPanel'&&!recipe;
 function begin(){
  held=targets.filter(q=>!q.pin);
  if(!recipe)before()
 }
 function finish(){
  held=null;
  if(!recipe){save();ui.icons();syncCut()}
 }
 swap.onclick=()=>{
  if(swap.disabled||!current)return;
  begin();
  for(const q of held){
   const code=q.variants?.[current]||0;
   q.variants={...q.variants,[current]:(Math.imul(code,1664525)+1013904223)>>>0}
  }
  if(!recipe)live=null;
  finish()
 };
 function draw(rows,locked=false){
  if(held)return;
  targets=rows;
  const same=rows.every(q=>q.cut===rows[0]?.cut);
  const kind=same?rows[0]?.cut:'mixed',spec=transitionSpecs[kind];
  const turn=same&&isPaint(kind);
  dial.draw(turn?rows:[],locked);
  data.hidden=!turn;data.inert=locked;
  glass.hidden=turn;
  swap.hidden=false;swap.disabled=locked||!spec?.[2];
  if(kind!==current){
   current=kind;panel.replaceChildren();input=null;
   pattern=null;breakup.replaceChildren();breakup.hidden=kind!=='tear';
   host.classList.toggle('paperTools',kind==='tear');
   if(!spec?.[2]){
    panel.append(E('small','transitionNote',kind==='cut'?'Instant · 1 frame':kind==='peel'?'Saved transition':'Mixed transitions'))
   }else{
    const [,,name,lo,hi,step,base,unit]=spec;
    input=slider(panel,kind==='tear'?'Edge':name,lo,hi,step,strength(rows[0]),v=>{
     for(const q of held||[])q.tuning={...q.tuning,[kind]:v};
     input.parentElement.classList.remove('mixed');
     if(!recipe){live=null;if(floating)strokeControl.draw(targets,locked)}
    },base,unit,begin,finish);

    if(kind==='tear'){
     label(input,'Edge roughness · Smooth to ragged paper');
     pattern=slider(breakup,'Strips to Scraps',0,100,1,tearMix(rows[0]),v=>{
      for(const q of held||[])q.tuning={...q.tuning,tearMix:v};
      pattern.parentElement.classList.remove('mixed');
      showEnds(v,false);
      if(!recipe){live=null;if(floating)strokeControl.draw(targets,locked)}
     },50,'%',begin,finish);
     const row=pattern.parentElement;
     row.firstChild.remove();
     for(const [text,val,hint] of [['Strips',0,'Pull away in long strips'],['Scraps',100,'Break into individual scraps']]){
      const end=E('button','tearEnd to'+text,text);
      end.type='button';end.value=val;label(end,hint);
      end.onclick=e=>{
       e.stopPropagation();if(pattern.disabled)return;
       pattern.value=val;
       for(const type of ['input','change'])pattern.dispatchEvent(new Event(type,{bubbles:true}))
      };
      row.insertBefore(end,pattern)
     }

    }
   }
  }
  if(!input)return;
  if(pattern){
   const mix=tearMix(rows[0]),mixed=rows.some(q=>tearMix(q)!==mix);
   pattern.value=mix;showEnds(mix,mixed);
   pattern.parentElement.classList.toggle('mixed',mixed);
   pattern.refreshValue();suspend(pattern,locked)
  }
  const v=strength(rows[0]);
  input.value=v;
  input.parentElement.classList.toggle('mixed',rows.some(q=>strength(q)!==v));
  input.refreshValue();suspend(input,locked)
 }
 return {draw}
}
function durationLimit(){
 return maximumSpan(state.cues,cutTargets(),clock.frames)
}
function setDurations(x,control){
 const targets=cutTargets(),caps=spanLimits(state.cues,targets,clock.frames)
 if(!targets.length&&!looks().some(i=>state.cues[i]?.pin))state.recipe.span=x
 for(const [i,limit] of caps)state.cues[i].span=Math.min(x,limit)
 ui?.clips();refreshPlacements()
 durationText(control,caps)
}
function durationText(control,caps=spanLimits(state.cues,cutTargets(),clock.frames)){
 const row=control.parentElement
 const full=caps.size>0&&[...caps].every(([i,n])=>state.cues[i].span===n)
 const mixed=new Set([...caps.keys()].map(i=>state.cues[i].span||spanDefault)).size>1
 row.classList.toggle('mixed',!full&&mixed)
 control.dataset.full=full?'1':'0'
 const out=row.querySelector('output')
 if(full||mixed){
  out.textContent=full?'Max':'Mixed'
  row.querySelector('.revert').disabled=false
 }
 control.setAttribute('aria-valuetext',out.textContent)
}
function assignTransition(list,ids,kind){
 const fresh=[];
 for(const i of ids){
  const q=list[i];
  if(isPaint(kind)&&!q.stroke&&!isPaint(q.cut))fresh.push([q,state.recipe]);
  if(!q.placement||q.cut==='cut'&&kind!=='cut')q.placement=state.recipe.placement||'center';
  q.cut=kind;q.span??=state.recipe.span;q.seed??=q.frame
 }
 initialize(list,fresh);
}
function applyCut(kind){
 // Preset selection edits the cue without touching the transport.
 if(!Object.hasOwn(techniques,kind))return;
 const ids=cutTargets();
 if(!ids.length&&looks().some(i=>state.cues[i]?.pin))return;
 if(ids.length?ids.every(i=>state.cues[i].cut===kind):state.recipe.cut===kind)return;
 before();
 if(!ids.length)state.recipe.cut=kind;
 assignTransition(state.cues,ids,kind);
 live=null;save();ui.icons();ui.clips();syncCut()
}
function rackTab(name,target='top',keepView=false){
 if(outputMode)workspace(false);
 document.body.classList.remove('hideSide');pressed($('sideToggle'),false);tab(name,target,keepView)
}
function quickTools(type,n){
 const top=E('section','quickTools'),head=E('div','toolRow'),bar=E('div');
 let name,detail,rows,current,quickStroke,knob;
 if(type==='cues'){
  const isDefault=looks().every(i=>i===0),pinned=looks().filter(i=>state.cues[i]?.pin).length;
  name=isDefault?'Default Transition':n>1?n+' looks':'Transition';
  detail=titleOf(cut);if(pinned)detail=pinned+' pinned';
  rows=cuts;current=cut
 }else if(type==='lines'){
  name='Lyric Motion';detail='All lines';rows=motion;current=state.settings.lyricMotion
 }else{
  name='Waveform';detail=waves[$('spectrum').selectedIndex][1];rows=waves;current=$('spectrum').value
 }
 head.append(E('b','',name),E('span','',detail));top.append(head,bar);
 choices(bar,name,rows,'tiles');bar.value=current;
 if(type==='cues'){
  bar.disabled=$('cutType').disabled;
  if(current==='mixed')bar.mixed([...$('cutType').querySelectorAll('[aria-pressed="mixed"]')].map(b=>b.dataset.value));
  {
   const r=$('durationPanel').querySelector(':scope > .dial input[type=range]');
   const foot=E('div');top.append(foot);
   knob=slider(foot,'Duration',2,durationLimit(),1,+r.value,x=>{
    setDurations(x,knob);syncPin()
   },spanDefault,' f');
   durationText(knob);
   top.append(placementBar());quickStroke=durationRack(foot);quickStroke.draw(strokeRows(),bar.disabled);
   suspend(knob,current==='cut'||bar.disabled);durationText(knob);
   if(!knob.disabled&&r.closest('.mixed')){knob.parentElement.classList.add('mixed');top.querySelector('output').textContent='Mixed';top.querySelector('.revert').disabled=false}
  }
 }
 bar.onchange=()=>{
  const v=bar.value;
  if(type==='cues'){
   applyCut(v);knob.max=durationLimit();knob.refreshValue();head.querySelector(':scope > span').textContent=titleOf(v);
   knob.parentElement.classList.remove('mixed');
   suspend(knob,v==='cut'||bar.disabled);quickStroke.draw(strokeRows(),bar.disabled);return
  }
  closeMenu(true);
  if(type==='lines'){
   $('lyricMotion').value=v;$('lyricMotion').onchange({target:$('lyricMotion')})
  }else{
   $('spectrum').value=v;$('spectrum').onchange()
  }
 };
 return top
}
function menu(e,track=picked.track){
 const lyric=track==='lines',wave=track==='wave',n=wave?0:picked.ids.length,items=[];
 const add=(name,glyph,key,fn,off=false)=>{
  const action=({I:'in',O:'out','0':'fit','⇧ L':'selection','⇧ 0':'fitPick','Ctrl C':'copy','Ctrl V':'paste',P:'pin','Ctrl D':'duplicate','Ctrl A':'all',Del:'remove',S:'snap'})[key];
  items.push({name,glyph,key:action?keys.format(action).split('  /  ')[0]:key,fn,off})
 };
 if(wave){
  const box=$('timeline').getBoundingClientRect();
  const frame=clamp(Math.round((e.clientX-box.left)*clock.frames/box.width),0,clock.frames-1);
  const markHere=k=>{if(outputMode)return markOutput(k,frame);pause();seek(frame,true);updateRange(k)};
  add('Set in Here','prev','I',()=>markHere('i'));add('Set Out Here','next','O',()=>markHere('o'));
  add('Import Audio','folder','',()=>$('audioFile').click());
  add('Loop & sections','region','',()=>generate(true));add('Fit Song','fit','0',()=>ui.fit());
  items.push(null)
 }else if(n){
  if(!lyric){
   add('Open Motion','motion','',()=>rackTab('motion','cuts'));
   add('Timing Link','chain','',timingLink,!editable().length);
   add('Save Look','save','',()=>saveCustom(selectedCue().values));
   add('Tags & note','noteCue','',tagLooks,!editable().length);
   add('Vary Looks','dice','',vary,!editable().length)
  }else{
   add('Edit Lyric','edit','',()=>editLyric(picked.active));
   add('Open Type','type','',()=>{selectType(picked.active,true)})
  }
  add('Create Section','structure','⇧ M',()=>editSection());
  add('Split at Playhead','scissors','Ctrl K',splitHere);
  add('Loop Selection','loop','⇧ L',loopSelection);
  add('Zoom to Fit','magnify','⇧ 0',()=>ui.fitSelection());
  items.push(null);
  if(!lyric){
   add('Copy Look','copy','Ctrl C',copyLook);
   add('Paste Here','paste','Ctrl V',()=>pasteAt(clamp(Math.round((e.clientX-$('timeline').getBoundingClientRect().left)*clock.frames/$('timeline').clientWidth),0,clock.frames-1)),!copied);add('Paste Attributes','paste','',pasteLook,!copied||!editable().length);
   if(editable().some(i=>state.cues[i].surface))add('Master Surface','layers','',()=>{
    before();for(const i of editable())delete state.cues[i].surface;done()
   });
   add(editable().length?'Pin':'Unpin','pin','P',togglePin)
  }
  add('Duplicate','duplicate','Ctrl D',duplicate);
  add('Select All','all','Ctrl A',()=>allClips());
  add('Delete','trash','Del',remove,!lyric&&!editable().length);
  if(!lyric)add('Ripple Delete','ripple','⇧ Del',()=>remove(true),!editable().length);items.push(null)
 }else if(track==='cues'){
  add('Paste Here','paste','Ctrl V',()=>pasteAt(),!blockCopy.length);
  add('Fill Gaps','dice','',()=>generate(false));add('Select All Looks','all','Ctrl A',()=>allClips())
 }else add('Select all '+(lyric?'lyrics':'looks'),'all','Ctrl A',()=>allClips());
 add('Ripple',ripple?'check':'ripple','',setRipple);
 add('Snapping',snap?'check':'snap','S',()=>$('snap').click());
 items.push(null)
 add('Show me · '+(lyric?'Align lyrics':wave?'Import Audio':'Move Looks'),'tour','',()=>guide36.start(lyric?'align':wave?'import':'move'))
 openMenu(e,'Timeline',items,wave?null:quickTools(track,n));mark()
}
function keyMenu(forceLook){
 if(forceLook&&(!picked.ids.length||picked.track!=='cues'))choose(exclusive('cues',selected));
 const host=$(picked.track==='cues'?'events':'lineTrack');
 const item=host.children[picked.active]||host,r=item.getBoundingClientRect(),v=$('scroll').getBoundingClientRect();
 const x=clamp(r.x+r.width/2,v.x+6,v.right-6);
 menu({clientX:x,clientY:r.top||innerHeight-12,target:item})
}
import {raster,previewSize} from './interface/pixels.js'
function displayPixels(){
 if(railRide)return
 if(!ready||exporting||take||window.recordsBridge||!wideOutput||!tallOutput)return
 let changed=false
 for(const [engine,right] of [[wideOutput,false],[tallOutput,true]]){
  const r=engine.canvas.getBoundingClientRect()
  if(r.width<2||r.height<2)continue
  const cfg=right?profile(state,state.delivery.other):null
  const aspect=cfg?cfg.width/cfg.height:16/9
  const dims=previewSize(aspect,r,storage('quality','auto'),deviceLevel,clock.playing||initialIdle&&!detail,devicePixelRatio||1)
  if(engine.resize(...dims))changed=true
 }
 if(changed){mark();readout();display(performance.now())}
}
let densityTimer
function queuePixels(){
 clearTimeout(densityTimer)
 densityTimer=setTimeout(displayPixels,130)
}
const densityWatch=new ResizeObserver(queuePixels)
for(const id of ['frame','portrait','stage'])densityWatch.observe($(id))
addEventListener('resize',queuePixels)
function updateDetail(){
 queuePixels()
 clearTimeout(detailTimer);
 detailTimer=setTimeout(()=>{
  if(!ready||exporting||take||window.recordsBridge)return;
  const want=!!viewport?.zoomed()&&!clock.playing&&!initialIdle&&!$('stage').classList.contains('immersive')&&
   storage('quality','auto')==='auto'&&deviceLevel>0;
  if(want!==detail){detail=want;displayPixels()}
 },90)
}
// The sleeve marker keeps its place when a view is hidden or reparented.
let markerTime=0,markerStamp=performance.now(),markerPlaying=false
function syncMarker(node){
 const now=performance.now(),run=clock.playing&&!matchMedia('(prefers-reduced-motion:reduce)').matches
 if(markerPlaying)markerTime=(markerTime+now-markerStamp)%1800
 markerStamp=now;markerPlaying=run
 if(!node)return
 let anim=node.marker
 if(!anim||anim.playState==='idle'){
  anim=node.marker=node.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:1800,iterations:Infinity})
 }
 anim.currentTime=markerTime;anim.playbackRate=run?1:0
}
function playbackBadge(target,previous,attached=false){
 const active=clock.playing,paused=!active&&(clock.frame>0||!!previous?.isConnected)&&clock.frame<clock.frames-1
 if(!target||!attached&&!active&&!paused){previous?.remove();return null}
 const badge=previous||target.ownerDocument.createElement('span')
 if(!previous){
  badge.className='nowVinyl'
  badge.innerHTML='<span class="receiver"><i></i></span><span class="record d2"><span class="face"></span><span class="rotor"><svg viewBox="0 0 100 100"><path d="M50 9V25" stroke="#39ff86" stroke-width="9.9" stroke-linecap="round"/></svg></span><i class="jewel"></i></span>'
  badge.setAttribute('role','img')
 }
 const moved=badge.parentNode!==target
 if(moved)target.append(badge)
 if(moved||badge.running!==active){
  badge.running=active;syncMarker(badge.querySelector('.rotor'))
 }
 if(badge.hasAttribute('data-rest')===active||!previous){
  badge.toggleAttribute('data-rest',!active)
  badge.setAttribute('aria-label',!active?'Paused':'Playing')
 }
 return badge
}
function buttonStatus(){
 syncMarker()
 for(const target of document.querySelectorAll('.mapSourceMenu summary,.isCurrent .openTile b'))
  playbackBadge(target,target.querySelector('.nowVinyl'))
 // Auto adjusts background work, never the size of a running canvas.
 if(!clock.playing)previewCost=0
 updateDetail();
  const isOn=clock.playing;
  icon($('play'),isOn?'pause':'play');label($('play'),isOn?'Pause · Space':'Play · Space');
  syncPerformance();label($('perform'),armed?'Stop recording · R':'Perform · Record look changes · R');
}
function start(){
  for(const b of $('bank').children)if(b.preview)b.onpointerleave()
  if(take||exporting)return;
  cuePlayer?.stop();
  if(!ready)return;if(!window.recordsBridge&&!audition)clock.range=state.range;lettering?.clear();initialIdle=false;clock.start();buttonStatus();mark();
}
function pause(disarm=true){
  initialIdle=false;clock.pause();if(disarm)armed=false;
  if(ready&&ui&&!window.recordsBridge)ui.tick(false)
  buttonStatus();mark();
}
function seek(f,keep=false){
  if(take)take.frame=clamp(Math.round(f),0,clock.frames-1);
  if(initialIdle&&viewport?.zoomed())updateDetail();
  initialIdle=false;clock.seek(f);live=null;
  if(lettering?.active()&&state.settings.lyricMode&&lettering.index()!==state.lines.indexOf(lineAt(state,clock.frame)))lettering.clear();
  ui.tick(false);mark();
  const i=levelAt(state.cues,clock.frame);
  if(!keep&&picked.ids.length)choose(emptyPick(picked.track));
  if((!picked.ids.length||picked.track==='lines')&&i!==selected){selected=i;syncCut()}
}
function arm(){
  stopPreview(false);
  if(take)return;
  if(!ready)return;armed=!armed;
  if(armed){
    if(picked.track!=='cues')choose(emptyPick('cues'));rackTab('looks');if(live)place(live.values);start();status('Recording looks · 1–6');
  }else status('Recording stopped');
  buttonStatus();
}
function jump(dir){
 const track=state.lines.length&&(picked.track==='lines'||state.cues.length===1)?state.lines:state.cues
 const next=dir<0?track.findLast(q=>q.frame<clock.frame):track.find(q=>q.frame>clock.frame)
 navigate29(next?.frame??(dir<0?0:clock.frames-1),true)
}
let take=null,opening=false;
const limit=album.fps*6,caption='Capture 6 seconds · Silent MP4, 1080p. Adjust while recording.';
function takeUI(active){
 const el=$('take');
 icon(el,active?'stopTake':'capture');pressed(el,active);
 label(el,active?'Finish clip now · Esc cancels':caption);
 $('takeInfo').textContent=active?'0 / '+limit:'6 s';
 for(const k of ['play','perform','songStart','songEnd','back','ahead'])$(k).disabled=active;
}
async function finishTake(cancel=false,error=null){
 if(!take)return;
 const running=take;take=null;opening=true;$('take').disabled=true;
 try{
  if(cancel||!running.count){running.close();status('Take cancelled')}
  else{$('takeInfo').textContent='Saving';await running.save(titleSlug($('audioName').textContent));status('MP4 ready · '+running.count+' frames')}
 }catch(e){error=e}
 finally{
  if(error){issue(error.message);status('Capture interrupted · See the amber dot')}
  takeSurface?.release();takeSurface=null;opening=false;$('take').disabled=false;takeUI(false);mark();
 }
}
async function toggleTake(){
 if(take)return finishTake();
 if(!ready||opening)return;
 opening=true;$('take').disabled=true;
 try{
  takeSurface=output(canvas(...album.size),scene,false,modeCPU);const recorder=await openTake(...album.size,album.fps);
  lettering?.clear();pause();take=recorder;take.next=performance.now();take.frame=clock.frame;
  takeUI(true);status('Capturing the picture · Adjust as it plays');
 }catch(err){takeSurface?.release();takeSurface=null;issue(err.message);status('MP4 unavailable · See the amber dot')}
 finally{opening=false;$('take').disabled=false}
}
function stepTake(now){
 if(!take.ready||now<take.next)return;
 clock.seek(take.frame);mark();display(now);
 takeSurface.draw(clock.frame,viewState(false),clock,live?.values);take.push(takeSurface.canvas);
 $('takeInfo').textContent=take.count+' / '+limit;
 if(take.count>=limit||(!clock.loop&&take.frame+1>=clock.frames)){finishTake();return}
 take.frame=(take.frame+1)%clock.frames;
 take.next=Math.max(take.next+1000/album.fps,now);
}

let shownElapsed=-1;
function display(now){
  if(window.recordsBridge&&$('recFrame')?.style.visibility==='visible'){
   if(window.recordsBridge.trayVisible&&clock.playing&&lastClockFrame!==clock.frame){lastClockFrame=clock.frame;ui.tick(false)}
   return
  }
  if(!ready||exporting)return;
  const {frame:f,time,elapsedFrame}=clock.position();
  if(clock.playing&&!clock.loop&&time>=clock.duration)pause();
  let frame=f;
  if(initialIdle)frame=Math.floor(now/1000*album.fps);
  const tickStart=probe481?performance.now():0;
  if((clock.playing&&lastClockFrame!==f)||dirty){ui.tick();lastClockFrame=f}
  else if(clock.playing)ui.advance()
  if(probe481){probe481.timeline+=performance.now()-tickStart;probe481.samples++}
  if(lyricTravel&&performance.now()-lyricTravel.at>560){lyricTravel=null;dirty=true}
  const runningType=!initialIdle&&clock.playing&&!take&&!exporting&&!audition&&state.settings.lyricMode&&
   ['crawl','scroll'].includes(state.settings.lyricMotion)
  const liveTime=runningType?Math.min(clock.frames-1,time*24):null
  function lettersOnly(){
   if(liveTime==null)return
   if(view!=='tall')wideOutput.updateType(liveTime)
   if(view!=='wide')tallOutput.updateType(liveTime)
  }
  if(!lyricTravel&&!formatMoving&&!dirty&&frame===current&&(view==='wide'||elapsedFrame===shownElapsed))return lettersOnly();
  if(live&&(live.base!==levelAt(state.cues,f)||f<live.at))live=null;
  const t=performance.now()
  // If a frame missed its deadline, skip redundant subframe work. Always
  // draw the most recent source position instead of replaying a backlog.
  const values=previewValues();
  render(frame,values,state.settings,elapsedFrame,liveTime);
  if(!$('type').hidden)lyricDemo?.frame()
  const cost=performance.now()-t
  if(clock.playing&&!take)previewCost=.86*previewCost+.14*Math.min(cost,110)
  if(probe481){probe481.render+=cost;probe481.frames++}
  shownElapsed=elapsedFrame;
  const target=live?.values||state.cues[levelAt(state.cues,f)].values;
  for(const pad of ($('pads').hidden?$('otherPads').children:presets)){
    if(!pad.look28)continue
    const active=same(target,pad.look28.values);
    if(active!==pad.classList.contains('active')){
      pad.classList.toggle('active',active);pad.setAttribute('aria-pressed',String(active));
    }
  }
  if((clock.playing||take)&&(!picked.ids.length||picked.track==='lines')&&selected!==levelAt(state.cues,f)){selected=levelAt(state.cues,f);syncCut()}
  refreshChoices();dirty=false;current=frame;
}
function loop(now){
  raf481=0
  if(document.hidden&&!take)return
  if(probe481){
   const p=probe481,gap=p.previous?now-p.previous:0
   p.peak=Math.max(p.peak,gap);if(clock.playing&&gap>32)p.miss++
   p.ticks++;p.previous=now
  }
  try{if(take)stepTake(now);else display(now)}catch(err){
    if(take){finishTake(true,err);requestPaint();return}
    if(mode==='WebGL 2'){fallback(err);issue('WebGL 2 could not finish the frame. Canvas 2D is active.')}
    else {console.error(err);ready=false;issue('Preview interrupted. Reopen the studio to recover your last saved edit.')}
  }
  const inRecords=window.recordsBridge&&$('recFrame')?.style.visibility==='visible'
  if(take||!exporting&&ready&&(inRecords?window.recordsBridge.trayVisible&&clock.playing:
    clock.playing||dirty||initialIdle||lyricTravel||formatMoving))requestPaint();
}
function renderInit(){
 const mobile=matchMedia('(max-width:780px)').matches||(navigator.deviceMemory||8)<4||(navigator.hardwareConcurrency||6)<=4;
 const config=storage('quality','auto');
 // Avoid creating both compositors twice on software-only devices.
 if(!modeCPU&&!new URLSearchParams(location.search).has('webgl')){
  const gl=canvas(1,1).getContext('webgl2')
  if(gl){
   const info=gl.getExtension('WEBGL_debug_renderer_info')
   const renderer=gl.getParameter(info?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
   modeCPU=/swiftshader|llvmpipe|software|lavapipe|softpipe/i.test(renderer)
   gl.getExtension('WEBGL_lose_context')?.loseContext()
  }else modeCPU=true
 }
 deviceLevel=({auto:mobile||modeCPU?2:0,full:0,medium:1,low:3})[config]??1;
 buildOutputs();
}
// Retain at most one alternate scene while browsing. Reuse the original
// canvases and GPU programs on reversal, never the previous track state.
let outputScene,standby
function releaseStandby(){
 if(!standby)return
 standby.wide.release();standby.tall.release();standby=null
}
function buildOutputs(onlyRight=false){
 window.recordsBridge?.release()
 const level=detail?0:storage('quality','auto')==='auto'?Math.min(2,deviceLevel):deviceLevel;
 const dims=[1920,1280,960,640,480,384,320],wi=dims[level],hi=wi*9/16;
 const build=(id,tall)=>{
  const right=profile(state,state.delivery.other),a=right.width/right.height;
  const max=state.delivery.other==='canvas'?[1056,800,640,512,416,336,288][level]:wi;
  const w=tall?Math.max(2,Math.round(Math.min(max,max*a))):wi,h=tall?Math.max(2,Math.round(Math.min(max,max/a))):hi;
  const c=canvas(w,h);c.id=id;$(id).replaceWith(c);
  return output(c,scene,tall&&board(right).tall,modeCPU)
 };
 const swap=window.recordsBridge&&!onlyRight&&wideOutput&&tallOutput&&scene!==outputScene
 const reuse=swap&&standby?.scene===scene&&standby.key===boardSignature()&&standby.cpu===modeCPU&&standby.level===level&&
  ![standby.wide,standby.tall].some(o=>o.mode!=='Canvas 2D'&&o.canvas.getContext('webgl2')?.isContextLost())
 const saved=reuse?standby:null
 if(reuse)standby=null
 else if(!onlyRight)releaseStandby()
 if(swap&&[wideOutput,tallOutput].reduce((n,o)=>n+o.canvas.width*o.canvas.height,0)<=3000000){
  standby={wide:wideOutput,tall:tallOutput,scene:outputScene,key:boardKey,cpu:modeCPU,level}
  wideOutput=tallOutput=null
 }
 outputScene=scene
 boardKey=boardSignature();
 if(!onlyRight){wideOutput?.release();wideOutput=null}
 tallOutput?.release();tallOutput=null;
 try{
  if(saved){
   wideOutput=saved.wide;tallOutput=saved.tall
   $('art').replaceWith(wideOutput.canvas);$('vertical').replaceWith(tallOutput.canvas)
  }else{wideOutput??=build('art',false);tallOutput=build('vertical',true)}
 }
 catch(e){if(modeCPU)throw e;modeCPU=true;deviceLevel=3;return buildOutputs()}
 mode=wideOutput.mode;device=wideOutput.device;
 if(!detail&&storage('quality','auto')==='auto'&&deviceLevel<2&&(mode==='Canvas 2D'||/swiftshader|llvmpipe|software/i.test(device))){deviceLevel=2;return buildOutputs()}
 $('renderer').textContent=mode;readout();
 tuneTicks=expensive=lastBudget=0;mark();queuePixels()
}
function readout(){
 const c=$(activeId()!=='youtube'?'vertical':'art');$('readout').textContent=c.width+'×'+c.height
}
function fallback(err){
 if(modeCPU)throw err;
 modeCPU=true;deviceLevel=Math.max(2,deviceLevel);buildOutputs()
}
// Only live views borrow the shared phase. Export and range proofs keep their own exact cycle.
let phaseOffset=0
 let lyricTravel=null
 let formatMoving=false,poses={},immersivePose=null
 const quietType=matchMedia('(prefers-reduced-motion: reduce)')
 const visibleInk=()=>{
  if(lyricTravel?.id!==trackId)lyricTravel=null
  if(!lyricTravel)return Number(state.settings.caption)
  const {to,at,from}=lyricTravel
  const t=(performance.now()-at)/Math.max(1,520*Math.abs(to-from))
  if(t>=1){lyricTravel=null;return to}
  return from+(to-from)*travelCurve(t)
 }
function moveInk(next){
 const from=visibleInk()
 lyricTravel=matchMedia('(prefers-reduced-motion: reduce)').matches?null:{from,at:performance.now(),to:Number(next),id:trackId}
}
function liveView(cfg,elapsed){
 if(!take&&!exporting&&audition?.kind!=='output'){
  if(!window.recordsBridge&&lyricTravel&&cfg.settings.board){
   const u=visibleInk(),p=profile(state,cfg.settings.board.id)
   if(p.lyrics&&cfg.settings.lyricMode){
    cfg.lyricReveal=u
    cfg.settings={...cfg.settings,caption:u>0}
   }
  }
  if(!window.recordsBridge&&!outputMode&&!$('lyrics').hidden&&!document.body.classList.contains('hideSide')){
   cfg.flowInspect=flowPanel?.inspect(cfg.settings.board?.id||'youtube')
  }
  if(!window.recordsBridge&&!document.hidden){
   const quality=storage('quality','auto')
   if(quality==='auto'){
    // Keep typography, collage edges and the brand at display density.
    // Precompute only on a visible, advancing Studio transport.
    cfg.studioPreview=true
    if(clock.playing){
     cfg.skyAhead=true
     cfg.subframes=previewCost<32
     if(mode==='Canvas 2D'||deviceLevel>=3)cfg.previewSky=2
     if(mode==='Canvas 2D')cfg.fastPrint=true
    }
   }else if(clock.playing&&mode==='Canvas 2D'&&quality==='low')cfg.previewSky=4
  }
  cfg.motionFrame=elapsed+phaseOffset
  if(cfg.settings.lyricMode)cfg.marqueeRange=[0,clock.frames]
 }
 return cfg
}
function render(frame,values,s,elapsedFrame,liveTime){
 const previous=poses,nowType=performance.now()
 poses={};formatMoving=false
 function playback(cfg){
  // Keep drafts local to connected artwork boards, outside saved and export state.
  if(direct&&direct.owner===state&&!take&&!exporting){
   const {index,field,patch}=direct
   cfg={...cfg,settings:{...cfg.settings,...patch,lyricMotion:'hold',normalizeLyrics:false,fixedFade:false,bloomPhrasing:false},
    directType:{index,text:field.value},flowInspect:null,lines:state.lines.slice()}
   if(state.settings.lyricMotion==='scroll'){cfg.settings.place='flat';cfg.directType.scroll=true}
   if(index>=0){
    const draft=retype(state.lines[index],field.value||' ',state.settings.emphasis)
    cfg.lines[index]=draft.line;cfg.settings.emphasis=draft.emphasis
   }
  }
  const b=cfg.settings.board
  if(isBloom(cfg)&&b&&!cfg.settings.signal&&!cfg.cover){
   const pane=b.id==='youtube'?'wide':'other'
   const prior=previous[pane]||(view!=='both'&&(previous.other||previous.wide))||null
   const pose=reflow(prior,trackId,aspectPose(b.width/b.height),nowType,quietType.matches||!!take||exporting||!!audition)
   poses[pane]=pose;cfg.bloomLayout=pose.value;formatMoving||=pose.moving
  }
  if(liveTime!=null&&!cfg.settings.board?.loop&&cfg.settings.caption){
   cfg.typeFrame=liveTime;cfg.liveLetters=true
   cfg.fastPrint=mode==='Canvas 2D'&&['auto','low'].includes(storage('quality','auto'))
  }
  return cfg
 }
 const idle=initialIdle&&!clock.playing,video=idle?{...state,settings:{...s,cycleLooks:false},cues:[{frame:0,cut:'cut',values}],lines:[]}:state;
 const cfg=artistPreview||tempType!=null?{...video,settings:{...video.settings,...(artistPreview||{}),pattern:tempType??s.pattern}}:video;
 const artOverride=live?.values||(idle?values:null);
 // Ambient artwork can run before Play. Lyrics always use the transport.
 const parked=idle&&s.lyricMode&&s.lyricMotion==='crawl';
 if(parked){cfg.typeFrame=clock.frame;cfg.lines=state.lines}
 const hoverText=s.lyricMode&&!clock.playing&&(artistPreview||tempType!=null)&&!lineAt(state,clock.frame);
 const text=forcedText??((idle&&s.lyricMode&&!parked||hoverText)?state.lines[0]?.text:null);
 if(view!=='tall'){
  wideOutput.draw(frame,playback(liveView(viewState(false,cfg),idle?frame:elapsedFrame)),clock,artOverride,null,text);
 }
 if(view!=='wide'){
  const right=viewState(true,artistPreview||tempType!=null?cfg:state),b=right.settings.board;
  if(view==='tall'||state.delivery.focus===state.delivery.other)right.soloCanvas=true;
  const local=idle?frame:(take?frame:elapsedFrame)-b.start;
  if(parked&&!b.loop)right.typeFrame=clock.frame;
  tallOutput.draw(frame,playback(liveView(right,idle?frame:elapsedFrame)),clock,live?.values,local,b.loop?null:text);
 }
 if(!take&&!exporting&&!clock.playing&&!document.body.classList.contains('hideSide')&&(!$('motion').hidden||$('quickMenu')||document.querySelector('.recipeCut')))paintLoupes(view);
 if(!clock.playing&&!take)lettering?.paint();
 if(!clock.playing&&drawingCards&&outputMode&&!document.body.classList.contains('hideSide')&&!popup.open)drawingCards(frame);
 if(!take&&(clock.playing||idle)&&!document.hidden){
  const now=performance.now(),dt=lastBudget?now-lastBudget:0;lastBudget=now;
  if(dt>70&&dt<1800)expensive++
  if(++tuneTicks>=(previewCost>60?6:24)){
   if(storage('quality','auto')==='auto'&&!detail){
    const floor=mode==='Canvas 2D'||/swiftshader|llvmpipe|software/i.test(device)?2:0
    const ceiling=floor===2?6:4
    const slow=expensive>11||previewCost>37
    if(slow||previewCost>15||expensive>2)stableSince=0
    else stableSince||=now
    const recover=stableSince&&now-stableSince>12000&&now-lastScale>12000
    if(now-lastScale>(previewCost>60?650:2200)&&(slow&&deviceLevel<ceiling||recover&&deviceLevel>floor)){
     const steps=previewCost>75?2:1
     deviceLevel=slow?Math.min(ceiling,deviceLevel+steps):deviceLevel-1
     stableSince=0;lastScale=now
    }
   }
   expensive=0;tuneTicks=0
  }
 }else {lastBudget=0;stableSince=0}
}
// The same small affordance handles inspector, local and transient controls.
function resetControl(input,name,action,inherit=false){
 const b=document.createElement('button');b.type='button';b.className='revert';icon(b,'reset');
 label(b,'Reset '+name+(inherit?' · Follow main surface':''));
 b.onclick=e=>{e.stopPropagation();e.preventDefault();$('tip').hidden=true;action();if(e.detail===0)input.focus()};
 return b
}
function addControls(id,defs){
  for(const [key,name,min,max,step,suffix] of defs) {
    const group=E('div','dial');group.append(E('span','dialName',name));group.dataset.key=key;
    const input=document.createElement('input'),v=document.createElement('output');
    input.type='range';input.id=id+'-'+key;input.min=min;input.max=max;input.step=step;
    input.setAttribute('aria-label',name);
    const fineMotion=key==='wiggle'?wiggleDial(input,v,false):null;
    function refresh(){
      if(fineMotion){
       fineMotion.show(setting(currentSettings(),key))
      }else{input.value=setting(currentSettings(),key);v.textContent=input.value+suffix}
      restore.disabled=Math.abs(setting(currentSettings(),key)-(inkDefaults[key]??bloomDefaults[key]??album.settings[key]))<1e-6;
      if(key==='lift'){
       const s=state.settings;
       const curved=!isBloom(state)&&state.edition==null&&s.place==='arc'&&!s.signal&&!state.cover&&(!s.lyricMode||s.lyricMotion!=='scroll');
       const direction=curved?(+input.value>0?'inward':'outward'):(+input.value>0?'down':'up');
       input.setAttribute('aria-valuetext',+input.value?Math.abs(+input.value)+' pixels '+direction:'Default baseline');
       input.dataset.tip=curved?'Left moves outward · Right moves inward':'Left moves up · Right moves down';
      }
      if(key==='marqueeSpeed')input.dataset.tip='Target spacing and pace in artwork pixels per second. Lyric Flow adapts to the vocal.';
      if(key==='marqueeGap')input.dataset.tip='Minimum space between phrases in type sizes';
      input.style.setProperty('--fill',100*(+input.value-min)/(max-min)+'%');
    }
    let changing=false;
    const update=x=>{
      if(!changing){before();changing=true}
      if(key==='wiggleHz'||key==='wiggle')delete state.settings.wiggleFps;
      setDrive(currentSettings(),key,clamp(x,min,max),editTime());refresh();lyricDemo?.frame();mark();
    };
    const commit=()=>{if(changing){changing=false;save();sync()}};
    bindContextRange(input,(inkDefaults[key]??bloomDefaults[key]??album.settings[key]),suffix);
    input.oninput=()=>update(fineMotion?fineMotion.read(+input.value):+input.value);input.onchange=commit;
    input.ondblclick=()=>{update((inkDefaults[key]??bloomDefaults[key]??album.settings[key]));commit()};
    const restore=resetControl(input,name,()=>input.ondblclick());
    group.append(restore,v,input,chain(key,name));group.classList.add('chainDial');$(id).append(group);inputs.push({refresh});refresh();
  }
}
function outlineType(){
 if(!ready||!lettering||clock.playing||take||!state.settings.caption)return;
 const i=state.settings.lyricMode?(initialIdle&&state.lines.length?0:state.lines.indexOf(lineAt(state,clock.frame))):-1;
 if(i>=0||!state.settings.lyricMode)lettering.select(i)
}
// Only explicit selections change tools. Play, seek, nudge, drag and sweep
// leave both the current tab and its scroll position alone.
const offsets=new Map();
// Small channel previews, sampled once per scene. No texture reads during playback.
let sampledScene
function paintMaterials(){
 const buttons=all('.materialSamples button')
 if(!buttons.length||!scene?.art||sampledScene===scene)return
 const sources=[scene.art.stock,scene.art.press,scene.art.stock,scene.grain]
 buttons.forEach((button,i)=>{
  const source=sources[i]
  if(!source)return
  const tile=E('canvas'),side=tile.width=tile.height=112,ctx=tile.getContext('2d')
  ctx.drawImage(source,0,0)
  const pixels=ctx.getImageData(0,0,side,side),d=pixels.data
  for(let j=0;j<d.length;j+=4){
   const v=i===0?38+d[j]:i===1?25+d[j]*.8:i===2?171+d[j+2]*.38:d[j]
   d[j]=v;d[j+1]=v-(i===2?6:0);d[j+2]=v-(i===2?22:0);d[j+3]=255
  }
  ctx.putImageData(pixels,0,0)
  button.replaceChildren(tile,button.lastElementChild)
 })
 sampledScene=scene
}
function tab(name,target=null,keepView=false){
  const rack=document.querySelector('.rack'),old=document.querySelector('[data-tab][aria-selected=true]')?.dataset.tab;
  if(old&&rack.clientWidth)offsets.set(old,rack.scrollTop);
  if(name!=='type'){if(selection==='type')hidePalette();lettering?.clear()}
  else if(selection!==null)hidePalette();

  if(name==='looks'&&old!=='looks')paintBank();
  if(name==='type'){lineField();showAxes();outlineType()}
  if(name==='surface')paintMaterials()
  if(name==='lyrics'&&old!=='lyrics')refreshLyrics();

  for(const el of all('[data-tab]')){
    const on=el.dataset.tab===name;el.setAttribute('aria-selected',String(on));el.tabIndex=on?0:-1;
    $(el.dataset.tab).hidden=!on;
  }
  if(name==='type')sampleText()
  if(old==='lyrics'&&name!=='lyrics')flowPanel?.leave()
  if(name==='lyrics'){flowPanel?.refresh();mark()}
  if(name==='motion'){mark();motionDemo?.refresh()}else motionDemo?.stop();if(name==='type')lyricDemo?.();
  rack.scrollTop=target||name==='motion'?0:(offsets.get(name)||0);
  const el=target&&target!=='top'?$(target):null;
  if(el&&rack.contains(el))rack.scrollTop=Math.max(0,el.getBoundingClientRect().top-rack.getBoundingClientRect().top-12);
  if(target&&!keepView&&matchMedia('(max-width:780px)').matches){
    const main=document.querySelector('main');
    const dest=el||document.querySelector('aside');
    const bounds=main.getBoundingClientRect(),box=dest.getBoundingClientRect();
    if(box.top<bounds.top||box.top+110>bounds.bottom)main.scrollTop+=box.top-bounds.top-(el?101:0)
  }
}
const typeDials=[['size','Size',18,102,1,' px'],['spacing','Tracking',-4,32,.5,' px'],['lift','Baseline',-75,260,1,' px']];
function panel(){
  const tabs=all('[data-tab]');
  tabs.forEach((el,i)=>{
   el.id='tab-'+el.dataset.tab;el.setAttribute('aria-controls',el.dataset.tab);
   $(el.dataset.tab).setAttribute('aria-labelledby',el.id);
   el.onkeydown=e=>{
    const target={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(target==null)return;
    e.preventDefault();e.stopPropagation();tabs[target].focus();tabs[target].click()
   }
  });
  for(const el of tabs)el.onclick=()=>{
   const name=el.dataset.tab,key={looks:'cues',lyrics:'lines'}[name];
   if(key&&key!==picked.track)choose(emptyPick(key));
   tab(name,el.getAttribute('aria-selected')==='true'?'top':null)
  };
  album.looks.forEach((p,i)=>{
    const btn=document.createElement('button');btn.className='pad';btn.dataset.index=i;
    const picture=canvas(376,162);scene.thumb(picture,p.values);
    const patch=document.createElement('div'),bottom=document.createElement('div');
    patch.className='patch';patch.append(picture);
    bottom.className='bottom';
    const num=document.createElement('span');num.className='num';num.textContent=i+1;
    
    bottom.append(num,E('span','lookTitle',p.name));
    btn.append(patch,bottom);btn.look28=p;btn.onpointerdown=e=>ui.armPad(e,p);btn.onclick=()=>dispatch(p.values);btn.oncontextmenu=e=>{e.preventDefault();saveCustom(p.values)};
    label(btn,p.name+' · '+(i+1));btn.setAttribute('aria-pressed','false');
    $('pads').append(btn);presets.push(btn);
  });
  addControls('mainDials',[['gain','Audio Response',0,200,1,'%']]);
  addControls('bloomDials',bloomDials)
  $('resetBloom').onclick=()=>{before();Object.assign(currentSettings(),bloomDefaults);save();sync()}
  $('bloomPhrase').onclick=()=>{before();const s=state.settings;s.bloomPhrasing=!s.bloomPhrasing
   if(s.bloomPhrasing)Object.assign(s,{lyricMode:true,lyricMotion:'hold',fixedWords:true,caption:true})
   save();sync();mark();guide36?.notify(s.bloomPhrasing?'motion':'fixed')}
  addControls('motionDials',[album.controls[0]]);for(const key of ['sky','road','car'])addControls(key+'Dials',driveRows[key]);
  addControls('wiggleDials',[['wiggle','Amplitude',0,100,1,'%'],['wiggleHz','Frequency',.1,24,.1,' Hz']]);
  const treatments=album.controls.slice(-4).map(d=>d[1])
  addControls('scaleDials',album.scales.map(([k,,...range],i)=>[k,treatments[i],...range]));

  addControls('masterDial',[['texture','Master Amount',0,150,1,'%']]);
  addControls('materialDials',album.controls.slice(-4));
  addControls('sizeDials',typeDials);
  choices($('cutType'),'Transitions',cuts,'tiles').onchange=e=>applyCut(e.target.value);
  strokeControl=durationRack($('durationPanel'));followLoupe(mark);
  for(const b of all('[data-rate]'))b.onclick=()=>{before();state.settings.printFps=+b.dataset.rate;save();sync()};
  $('rateReset').onclick=()=>{before();state.settings.printFps=album.settings.printFps;save();sync()};
  function resetGroup(keys,localKeys=[]){
    before();const s=currentSettings();
    for(const k of keys)s[k]=album.settings[k];
    for(const part of Object.values(s.parts||{}))for(const k of localKeys)delete part[k];
    if(keys.includes('wiggle'))delete s.wiggleFps;
    if(keys.includes('motion')){s.phase=0;s.odometer=0}
    save();sync()
  }
  $('resetMotion').onclick=()=>resetGroup(['motion','sky','skyOffset','evolution','skySeed',...album.controls.slice(4,-4).map(c=>c[0])]);
  $('resetWiggle').onclick=()=>resetGroup(['wiggle','wiggleHz'],['wiggle']);
  $('resetSurface').onclick=()=>resetGroup(surfaceKeys.filter(k=>k!=='parts'),['seed','flecks','print','fiber','grain','texture']);
  showFaces();
  $('timingShortcut').onclick=()=>timingLink()
  $('line').addEventListener('input',sampleText)
  new ResizeObserver(sampleText).observe($('specimen'))
  document.fonts.addEventListener('loadingdone',()=>{
   const canvas=$('specimen').querySelector('canvas')
   if(canvas)delete canvas.dataset.stamp
   sampleText();mark()
  })
  $('looks').querySelector('.section').append($('saveLook'))
  
  const chips=E('div','materialSamples')
  treatments.forEach((name,i)=>{
   const button=act('',()=>{
    const input=$('materialDials').querySelectorAll('input')[i]
    input.focus({preventScroll:true});input.scrollIntoView({block:'nearest'})
   })
   button.append(E('span','',name))
    label(button,name+' · Adjust Amount')
    for(const id of ['materialDials','scaleDials']){
     const input=$(id).querySelectorAll('input')[i]
     input.setAttribute('aria-label',name+(id==='scaleDials'?' Scale':' Amount'))
     input.addEventListener('focus',()=>{for(const b of chips.children)b.classList.toggle('focused',b===button)})
     input.addEventListener('blur',()=>button.classList.remove('focused'))
    }
   chips.append(button)
  })
  $('textures').append(chips)

  $('quickLyrics').onclick=()=>$('typeEye').click();
  $('typeEye').onclick=()=>{moveInk(!state.settings.caption);before();state.settings.caption=!state.settings.caption;if(!state.settings.caption)lettering?.clear();save();sync()};
  $('line').oninput=editLineField;
  $('line').onblur=()=>{typingField=false;forcedText=null;lineField();mark()};
}
// Reserve the selection before any file/IndexedDB reads. The most recent
// request owns the commit, even if an earlier recording decodes last.
async function setSong(file,restoring=false,pack=null,seq=++newTrack){
  if(seq!==newTrack)return
  if(cuePlayer)closeSheet();
  if(ready){if(!window.recordsBridge)rememberPreview();noteHere()}
  saveDesk(true);lettering?.clear();
  stopPreview(false);
  if(take)await finishTake();
  if(seq!==newTrack)return
  cancelScan();
  const loading=waitingForSong={sheet:null};
  if(ready)status('Reading audio…');
  try{
    const data=file
    if(!data)throw Error('Choose an audio file to continue.')
    const result=pack?.decoded||await decodeRecording(data,pack?.id)
    if(seq!==newTrack)return;
    if(result.duration<1/album.fps)throw Error('Audio is too short');
    if(pack?.replace)pack.state=conform(state,clock.frames,Math.ceil(result.duration*24));
    const id=pack?.id||[file.name,file.size,file.lastModified].join('-');
    const selectedCopy=!!pack?.state;
    let [record,coverFile,faceFile]=await Promise.all([
      selectedCopy||pack?.reset?{}:library.recall(id),
      pack?.reset?null:selectedCopy?pack.art:media.get(root+'art:'+id).catch(()=>null),
      pack?.reset?null:selectedCopy?pack.font:media.get(root+'font:'+id).catch(()=>null)
    ]);
    if(seq!==newTrack)return;
    const problems=[];
    let cover=null;
    if(record.recovered){
     coverFile=record.recovered.art;faceFile=record.recovered.font;
     problems.push('Recovered the last readable version. Save a new .avs copy.')
    }
    if(coverFile)try{cover=await createImageBitmap(coverFile)}catch{problems.push('Reopen the cover image.')}
    if(seq!==newTrack)return;
    const oldReady=ready;
    let savedMedia=true;
    if(file&&(!restoring||pack?.migrate)&&!pack?.local){
     try{await media.put(root+'audio:'+id,file)}catch{savedMedia=false;problems.push('Audio could not be stored. Collect a project copy before closing.')}
    }
    if(selectedCopy&&coverFile)await media.put(root+'art:'+id,coverFile).catch(()=>problems.push('Reopen the project to restore its cover.'));
    if(seq!==newTrack)return;
    let nextFont=null;
    if(faceFile){
     try{await localFont(faceFile);nextFont=faceFile;
      if(selectedCopy)await media.put(root+'font:'+id,faceFile)
     }catch{problems.push('Reopen the local font.')}
    }
    if(seq!==newTrack)return;
    const target=pack?.state||record.state
    if(target?.edition>=30)await preparePress(target.edition)
    if(target?.edition!=null&&target.settings?.design>=1&&target.settings.design<=4)await oldPrints()
    const usedFaces=new Set([target?.settings?.face,...Object.values(target?.delivery?.profiles||{}).map(p=>p.own?.face)])
    await Promise.all([...usedFaces].filter(i=>i>=lowdragIndex&&faces[i]).map(i=>ensureFace(i).catch(()=>problems.push(faces[i][1]+' is unavailable.'))))
    const nextScene=forBotanical(target)||(!target&&isEdition(id))?printScene(target):await prepareLandscape()
    if(seq!==newTrack)return
    // Finish artwork preparation while the previous project still owns
    // the UI. No asynchronous work between the swap and the first repaint.
    const settings=target?.settings
    if(settings?.fills)await prepareFills(settings.fills).catch(e=>problems.push(e.message))
    if(settings?.sleevePattern&&target.edition!=null)
     await preparePrint(settings.sleevePattern).catch(()=>problems.push('Pattern artwork could not load. Check the assets folder.'))
    if(seq!==newTrack)return
    if(oldReady)saveDesk(true);
    fontFile=nextFont;if(nextFont)showFaces()
    lastFills=-1;bankSource=null
    clearTimeout(previewTimer);deferredPreview=null
    drawingCards=resumeCards=null
    restoringDesk=true;clearTimeout(deskTimer);
    // Retain the track just left for immediate reversal without decoding
    // the master WAV again. Only the immutable analysis travels with it.
    if(window.recordsBridge&&sourceFile&&clock.data&&id!==trackId){
     const {data,duration,peaks,attacks,features,beats}=clock
     nextRecordings.delete(id)
     if(nextRecordings.size>=2)nextRecordings.delete(nextRecordings.keys().next().value)
     nextRecordings.set(trackId,Promise.resolve({file:sourceFile,decoded:{data,duration,peaks,attacks,features,beats}}))
    }
    cancelScan();sourceFile=file||null;
    thumbnailStamp.clear();cardImages.clear();viewport?.clear();pause();clock.load(result);phaseOffset=0;wideOutput?.endTravel();tallOutput?.endTravel();
    lyricTravel=null;initialIdle=false; // Opening a project is a parked frame.
    clearLane();hidePalette();trackId=id;library.begin(id);
    state=pack?.state||record.state;
    const changedScene=chooseScene(nextScene)
    const fresh=!state;
    if(!fresh&&upgradeFactoryMap&&clock.frames===recordedFrames){upgradeFactoryMap(state);correctFactoryLine(state)}
    if(state?.edition!=null&&(!Number.isInteger(state.edition)||state.edition<0||state.edition>=60))delete state.edition
    if(!state){
     state=freshSong(trackId)
     if(pack?.importAudio)state.name=file.name.replace(/\.[^.]+$/,'')
     if(trackId!==bloomId&&!isEdition(trackId))Object.assign(state.settings,initialLyrics)
    }
    else removeDemoTheme(state,trackId)
    if(isEdition(trackId)){
     if(fresh)seedEdition(state,stock.find(a=>a.id===trackId))
     editionCache.set(trackId,state)
    }
    const prior=state.settings;
    if(state.edition!=null){
     if(!fresh&&prior.design==null)prior.design=0
     for(const [key,def] of Object.entries(defaultsFor(state.edition)))if(!Number.isFinite(prior[key]))prior[key]=def
     if(!Number.isInteger(prior.palette)||prior.palette<0||prior.palette>=60)prior.palette=state.edition
    }
    if(!Object.hasOwn(prior,'markWidth')){prior.markWidth=100;prior.taper??=0}
    if(prior.wiggleHz==null){prior.wiggleFps??=12;prior.wiggleHz=prior.wiggleFps}
    state.settings={...structuredClone(album.settings),wiggle:0,...prior};
    state.settings.seconds=clamp(Math.round((Number(state.settings.seconds)||8)*24),72,192)/24;
    state.recipe={...structuredClone(baseline),...state.recipe};state.lines??=[];
    for(const line of state.lines)rememberReading(line);state.sections??=[];state.words??=[];
    const deliveryLibrary=storage('deliveries',[]);
    const preferred=fresh&&deliveryLibrary.find(e=>e.name===storage('favoriteOutput',''));
    prepare(state,clock.frames,preferred?preferred.delivery:state.delivery);
    if(view!=='both')state.delivery.focus=view==='wide'?'youtube':state.delivery.other;
    if(!wideOutput)renderInit();else if(changedScene)buildOutputs();updateBoards();clock.range=state.range;
    artFile=coverFile||null;
    clock.cover=cover;
    if(!clock.cover)state.cover=false;
    if(window.recordsBridge)scene.photos.use(state.settings.fills);else refreshFills(true);albumPalette(state,clock.cover);identify(state);scoreUI.clear();$('sheet').value=state.sheetDraft??sheetText(state);
    $('issues').hidden=true;
    if(state.settings.signal&&!visualChoices.some(v=>v.id===state.settings.signal))issue('Missing visualizer '+state.settings.signal+' · Preview uses Contours. Restore the extension before export.');
    if(!state.cues?.length||state.cues[0].frame!==0)state.cues=id===bloomId?bloomCues():album.initial();
    state.cues=state.cues.filter(v=>v.frame<clock.frames);
    if(trackId===homeId&&state.awaitingAudio&&!state.lowdragDefault){
     if(!state.settings.face&&!fontFile)state.settings.face=lowdragIndex
     state.lowdragDefault=true
    }
    if(!faces[state.settings.face])state.settings.face=0;
    showFaces()
    undo=record.undo||[];redo=record.redo||[];selected=0;cut=state.recipe?.cut||'step';live=null;picked=emptyPick();
    $('audioName').textContent=file.name.replace(/\.[^.]+$/,'');
    $('songTitle').textContent=$('audioName').textContent;$('projectTitle').textContent=state.artist||(state.edition!=null?'':album.title);
    $('audioInfo').textContent=isEdition(id)?'Example':'Local audio'
    document.title=titleHere()+' · Studio'+(preview?' · Preview':'')
    $('title').textContent=state.name||legacy.title;$('artist').textContent=state.artist||legacy.artist
    $('browse').hidden=Boolean(file);
    ready=true
    workspaceReady(true)
    if(!window.recordsBridge&&!pressWarm){
     pressWarm=true
     // Idle on touch devices only primes the Records shell. Opening
     // a project should not fetch an entire collection over cellular.
     setTimeout(()=>{
      if(!ready||document.hidden)return
      warmRecords()
      if(!navigator.connection?.saveData&&!touchFiles)
       warmPress().catch(()=>{pressWarm=false})
     },1100)
    }
    // Rebuild only the final editor when the user returns. Hidden timelines,
    // fonts and thumbnail banks have no role in a Player flip.
    const layout=record.layout
    const restoreEditor=()=>{
     pendingDesk=null;restoringDesk=true
     refreshFills(true);syncScope();if(outputMode)outputPanel()
     save();ui.reset();refreshLyrics();sync();buttonStatus();mark();paintBank()
     if(layout)applyDesk(layout)
     ui.tick(false);restoringDesk=false
    }
    if(window.recordsBridge){
     pendingDesk=restoreEditor;bankPending=true
     library.store(trackId,state,undo,redo)
    }else restoreEditor()
    if(clock.playing||clock.frame){pause();seek(0,true)}
    restoringDesk=false;
    if(savedMedia){
     if(!practice36){
      put('session48',trackId)
      try{
       sessionStorage.setItem(root+'working',trackId)
       const url=new URL(location.href)
       const args=['example','project','rehearsal','master','demo']
       if(args.some(k=>url.searchParams.has(k))){
        for(const k of args)url.searchParams.delete(k)
        window.history.replaceState(null,'',url)
       }
      }catch{}
     }
     put('track',trackId);
     noteHere();queuePreview()
     if(pages&&!practice36&&file&&!isEdition(id)&&id!==homeId){
      put('pagesProject',id)
      if(state.lines.some(l=>l.id?.startsWith?.('take6b-')))put('pagesFable',id)
     }
    }
    if(problems.length)library.report(problems.join(' '));
    if(record.recovered)status('Recovered from version history');
    soon();
    waitingForSong=null;
    if(loading.sheet){
     try{reviewSheet(loading.sheet)}catch(e){warn(e)}
    }else if(file&&!state.words.length&&!state.lines.length&&(!pack||pack.importAudio)&&!restoring)startScan();
    else meter.finish(state.sheetDraft?'Draft saved · click Align when ready':state.sourceText?'Lyric sheet loaded':state.words.length?'Vocal draft · paste lyrics for closer timing':'Drop a song and lyrics together.');

    $('busy').hidden=true;$('notice').hidden=true;if(file&&!state.awaitingAudio)guide36?.notify('audio')
    return true
  } catch(e) {
    restoringDesk=false;
    if(seq!==newTrack)return;
    waitingForSong=null;console.warn(e);
    if(!ready){closeSheet();workspaceReady(false);$('startMessage').textContent='Unable to open this recording. Choose a supported file or another project copy.'}
    else {issue('That audio file could not be read. Try a WAV or MP3. Your timeline is unchanged.');$('notice').hidden=true}
  }finally{
    if(waitingForSong===loading)waitingForSong=null
  }
}
async function handleFont(file){
  try{
    await localFont(file);showFaces();rackTab('type');before();
    fontFile=file;state.settings.face=localIndex;state.settings.caption=true;save();sync();mark();
    try{await media.put(root+'font:'+trackId,file);await media.put(root+'font',file)}catch{library.report('Collect a project copy to keep this font.')}
  }catch{issue('This font could not be loaded. Try a WOFF2, TTF or OTF file.')}
}
function setupFiles(){
  $('audioOpen').onclick=$('browse').onclick=()=>$('audioFile').click();
  
  $('importFont').onclick=()=>$('fontFile').click();
  for(const id of ['audioFile','fontFile'])$(id).onchange=e=>{
    const f=e.target.files[0];if(f)(id==='audioFile'?incoming:handleFont)(f);e.target.value='';
  };
  window.ondragover=e=>{e.preventDefault();$('drop').hidden=false};
  window.ondragleave=e=>{if(!e.relatedTarget)$('drop').hidden=true};
  window.ondrop=e=>{
    e.preventDefault();$('drop').hidden=true;const f=e.dataTransfer.files[0];
    if(f&&!exporting&&!take){closeSheet();importFiles(Array.from(e.dataTransfer.files))}
  };
}
let showFills,lastFills=-1
function refreshFills(opening=false){
 if(!scene)return
 scene.photos.use(state.settings.fills)
 if(lastFills===scene.photos.revision)return
 if(pendingDesk&&!opening)return
 lastFills=scene.photos.revision
 artworkRevision++
 for(const pad of presets){const c=pad.querySelector("canvas");if(c)scene.thumb(c,pad.look28.values)}
 if(isPiece())panelButtons.forEach((b,j)=>scene.cropPanel(b.firstChild,selection,j))
 if(!opening&&ready){ui?.icons();renderBin()}
}
let selection=null,locked=null,dragging=null,paletteRows=[],panelButtons=[],signature='',over=-1;
const isPiece=()=>typeof selection==='number';
const editTime=()=>Math.max(0,initialIdle?current:clock.frame)/album.fps;
const rowsForParts=[['flecks','Flecks',0,100,1,'%'],['print','Ink Wear',0,100,1,'%'],['fiber','Paper',0,100,1,'%']];
function material(slot) {
 const s=state.settings;s.parts??={};return s.parts[slot]??={};
}
function modeSwitch(){
 before();state.settings.independent=!state.settings.independent;save();sync();
}
let anchor=null,pinPosition=null,byTouch=false,placedAt=null
function setPin36(pos){
 placedAt=null;pinPosition=pos;locked=pos;pressed($('pin36'),!!pos)
 label($('pin36'),pos?'Unpin panel position':'Pin panel position')
}
function paletteArea(){
 const stage=$('stage');
 return $('palette').parentElement===stage?stage.getBoundingClientRect():new DOMRect(0,0,innerWidth,innerHeight)
}
function setLocation(x,y){
 const box=$('palette'),r=paletteArea(),pad=6;
 box.style.left=Math.round(clamp(x,pad,Math.max(pad,r.width-box.offsetWidth-pad)))+'px';
 box.style.top=Math.round(clamp(y,pad,Math.max(pad,r.height-box.offsetHeight-pad)))+'px'
}
function locatePalette(){
 if(selection==null||dragging||adjusting()||$('palette').querySelector('.scrubbing'))return;
 const box=$('palette'),r=paletteArea(),w=box.offsetWidth,h=box.offsetHeight;
 if(locked)return setLocation(...locked);
 if(!anchor)return;
 if(placedAt?.anchor===anchor&&placedAt.selection===selection&&placedAt.parent===box.parentElement&&placedAt.w===r.width&&placedAt.h===r.height)return setLocation(placedAt.x,placedAt.y)
 const right=activeId()!=='youtube',holder=$(right?'portrait':'frame');
 const host=holder.getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
 const clip={left:Math.max(stage.left,r.left),top:Math.max(stage.top,r.top),
  right:Math.min(stage.right,r.right),bottom:Math.min(stage.bottom,r.bottom)};
 const label=selection==='type'?(right?tallOutput:wideOutput)?.labels?.find(q=>q.index===lettering?.index()):null;
 const values=previewValues();
 const region=paletteSubject(selection,viewState(right).settings,scene,values,label,host,clip);
 const point=anchor.local?{x:host.left+anchor.x*host.width,y:host.top+anchor.y*host.height}:anchor;
 const avoid=['formats','viewportTools','previewExit','tour'].map(k=>$(k).getBoundingClientRect()).filter(a=>a.width&&a.height);
 if(view==='both'){
  // A shared adjustment is visible on both boards. Keep the matching
  // component in the other preview clear as well, where space permits.
  const other=$(right?'frame':'portrait').getBoundingClientRect();
  const alt=(right?wideOutput:tallOutput)?.labels?.find(q=>q.index===label?.index);
  const peer=paletteSubject(selection,viewState(!right).settings,scene,values,alt,other,clip).subject;
  if(peer)avoid.push(peer)
 }
 const result=placePalette({viewport:r,w,h,point,avoid,kind:selection,touch:byTouch,...region});
 placedAt={anchor,selection,parent:box.parentElement,w:r.width,h:r.height,x:result.left-r.left,y:result.top-r.top}
 setLocation(placedAt.x,placedAt.y)
}
function drawRim(){
 const ctx=$('rim').getContext('2d'),n=over>=0?over:selection;
 ctx.clearRect(0,0,1040,448);if(typeof n==='number'&&n>=0&&n<6)ctx.drawImage(scene.highlight(n),0,0);
}
function hidePalette(){
 if(selection==='type')lettering?.clear();anchor=null;selection=null;over=-1;locked=null;signature='';$('palette').hidden=true;drawRim();
 
}
function choosePanel(j){
 const values=previewValues().slice();values[selection]=j;dispatch(values,selection);refreshPalette();
}
function menuSlider(def,part){
 const [key,text,min,max,step,suffix]=def;
 const row=document.createElement('div'),out=document.createElement('output'),input=document.createElement('input');
 row.className='localRow';
 Object.assign(input,{type:'range',min,max,step});input.setAttribute('aria-label',text);
 input.id='pick-'+key;row.append(text,input,out);$('localRows').append(row);
 const fineMotion=key==='wiggle'?wiggleDial(input,out,true):null;
 if(fineMotion)row.classList.add('wiggleLocal');
 const value=()=>part?(state.settings.parts?.[selection]?.[key]??currentSettings()[key]):currentSettings()[key];
 function refresh(){
  const n=value();if(fineMotion)fineMotion.show(n);else{input.value=n;out.textContent=n+suffix}
  restore.disabled=part?state.settings.parts?.[selection]?.[key]==null:n===album.settings[key];
  input.style.setProperty('--fill',(+input.value-min)*100/(max-min)+'%');
 }
 let editing=false;
 function update(n){
  if(!editing){before();editing=true}
  n=clamp(n,min,max);
  if(part&&key==='wiggle')delete state.settings.wiggleFps;
  if(part)material(selection)[key]=n;else setDrive(currentSettings(),key,n,editTime());
  refresh();mark();
 }
 const commit=()=>{if(editing){editing=false;save();sync()}};
 input.oninput=()=>update(fineMotion?fineMotion.read(+input.value):+input.value);input.onchange=commit;
 bindContextRange(input,album.settings[key],suffix);
 input.ondblclick=e=>{
  e.preventDefault();
  if(part){before();delete material(selection)[key];save();sync()}
  else{update(album.settings[key]);commit()}
 };
 const restore=resetControl(input,text,()=>input.ondblclick({preventDefault(){}}),part);
 row.append(restore);
 if(!part){row.classList.add('chainRow');row.append(chain(key,text))}
 paletteRows.push(refresh);refresh();
}
function refreshChoices(){
 if(!isPiece())return;
 const n=previewValues()[selection];showFills?.(plateKey(selection,n));
 panelButtons.forEach((b,j)=>{const v=String(n===j);if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v)});
}
function refreshPalette(){
 const on=state.settings.independent;
 pressed($('materials').firstElementChild,!on);pressed($('modeText'),on);
 if(selection==null)return;
 const part=isPiece(),sky=selection==='sky',text=selection==='type',key=String(selection);
 $('paletteScope').textContent=part?'Shared':titleFor(activeId());
 $('palette').classList.toggle('isSky',sky);
 $('palette').classList.toggle('isActor',!part);
 $('palette').dataset.output=activeId();
 const seed=sky?currentSettings().skySeed:state.settings.parts?.[selection]?.seed;
 label($('randomize'),sky?'New cloud arrangement':'Shuffle texture');
 label($('undoSeed'),sky?'Reset cloud arrangement':'Reset texture seed');
 $('palette').classList.toggle('piece',part);
 $('palette').classList.toggle('unified',part&&!on);
 $('independentLocal').hidden=!(part&&!on);
 $('randomize').hidden=!sky&&(!part||!on);
 $('undoSeed').hidden=!seed||(!sky&&(!part||!on));
 if(signature!==key){
  signature=key;
  const title=part?album.slots[selection]:text?'Type':sky?'Sky':selection==='car'?'El Camino':'Road markings';
  $('paletteTitle').textContent=title;$('palette').setAttribute('aria-label',title);
  $('artChoices').hidden=!part;$('fillControls').hidden=!part;
  $('inspect').hidden=false;
  $('localRows').replaceChildren();$('seedLine').replaceChildren();$('seedLine').hidden=!sky;$('artChoices').replaceChildren();
  paletteRows=[];panelButtons=[];
  if(part){
   $('plateGlyph').hidden=true;$('locator').hidden=false;
   [...$('locator').children].forEach((el,k)=>el.classList.toggle('lit',k===selection%3*2+(selection>=3?1:0)));
   album.looks.slice(0,5).forEach((p,j)=>{
    const btn=document.createElement('button'),c=canvas(132,100);scene.cropPanel(c,selection,j);label(btn,p.name);
    btn.append(c);btn.onclick=()=>choosePanel(j);$('artChoices').append(btn);panelButtons.push(btn)
   });
  }else{
   $('plateGlyph').hidden=false;$('locator').hidden=true;icon($('plateGlyph'),selection);
  }
  for(const def of part?[album.controls[3],...rowsForParts]:text?typeDials:driveRows[selection])menuSlider(def,part);
  if(sky)$('seedLine').append(E('span','','Seed'),E('output'),chain('skySeed','Sky Seed'));
  locatePalette();
 }
 if(sky)$('seedLine').querySelector('output').textContent=seed;
 refreshLinks();
 for(const ref of paletteRows)ref();
 for(const row of $('localRows').children)row.inert=part&&!on&&!row.classList.contains('wiggleLocal');
 
 refreshChoices();drawRim();
}
function openPalette(sl,e=null){
 if(!ready)return;
 if(sl!=='type')lettering?.clear();
 const holder=$(activeId()==='youtube'?'frame':'portrait');
 const local=holder===e?.currentTarget||!e;
 const r=(local?holder:e.currentTarget||holder).getBoundingClientRect();
 const x=e&&(e.clientX||e.clientY)?e.clientX:r.left+r.width/2;
 const y=e&&(e.clientX||e.clientY)?e.clientY:r.top+r.height/2;
 anchor=local&&r.width&&r.height?{local:true,x:(x-r.left)/r.width,y:(y-r.top)/r.height}:{x,y};
 $('palette').scrollTop=0;
 byTouch=e?.pointerType==='touch'
 locked=pinPosition;selection=sl;over=-1;
 $('palette').hidden=false;refreshPalette();locatePalette();guide36?.notify('palette')
}
// Both the contextual magnifier and Frame Selected use the same subject
// bounds as the floating controls. Albums may supply other normalized boxes.
function inspectToggle(){
 const chosen=selection!==null||lettering.active();
 const right=chosen?activeId()!=='youtube':hovered?.right;
 const holder=right?$('portrait'):$('frame');
 let raw=chosen?selection:hovered?.raw;
 const isText=chosen?(selection==='type'||lettering.active()):typeof raw==='object'&&raw!==null;
 const index=isText?(chosen?lettering.index():raw.index):null;
 if(isText)raw='type';
 if(raw==null){if(!viewport.popInspection())status('Select or hover over the artwork');return}
 const s=viewState(right).settings,values=previewValues();
 const row=isText?(right?tallOutput:wideOutput)?.labels?.find(q=>q.index===index):null;
 const unit={left:0,top:0,right:1,bottom:1,width:1,height:1};
 const rect=scene.inspectionBounds?.(raw,s,values,row)||
  (raw==='cover'||raw==='visual'?unit:paletteSubject(raw,s,scene,values,row,unit,unit).subject);
 if(!rect){if(!viewport.popInspection())status('This element is outside the current frame');return}
 const {left,top,right:x2,bottom:y2}=rect;
 const id=[holder.id,raw,index].join('/');
 const margin=chosen&&!$('palette').hidden&&$('palette').parentElement===$('stage')?$('palette').offsetWidth+20:0;
 locked=null;
 viewport.inspect(holder,{x:(left+x2)/2,y:(top+y2)/2,w:x2-left,h:y2-top},margin,id);
 $('tip').hidden=true
}
// Keep the clicked row and the timeline in agreement. A scrolling neighbour
// becomes the current line. Already-current words retain their exact frame.
function selectType(index,focus=false,visibleFrame=null,e=null){
 if(take||exporting)return;
 hidePalette();stopPreview(false);pause();
 const line=index>=0&&state.lines[index];
 if(line){
  if(!state.settings.lyricMode||!state.settings.caption){
   before();state.settings.lyricMode=state.settings.caption=true;save();sync()
  }
  if(visibleFrame!=null&&visibleFrame>=line.frame&&visibleFrame<line.end)seek(visibleFrame,true);
  else if(lineAt(state,clock.frame)!==line)seek(state.settings.lyricMotion==='crawl'?Math.floor((line.frame+line.end-1)/2):line.frame,true);
  choose(exclusive('lines',index))
 }else choose(emptyPick('cues'));
 if(!outputMode||focus)rackTab('type','top',!!e&&!focus);
 lettering.select(index);mark();
 if(e&&!focus)openPalette('type',e);
 if(focus){$('line').focus({preventScroll:true});$('line').select()}
}
// The native text control handles IME, clipboard, word navigation and undo.
// Only the shared renderer and the SVG selection layer are visible.
function openDirect(row,target){
 const index=row.index,owner=state,original=index<0?state.settings.text:state.lines[index]?.text
 if(original==null)return
 const resume=clock.playing
 pause();hidePalette();stopPreview(false)
 choose(index<0?emptyPick('cues'):exclusive('lines',index))
 if(!outputMode)rackTab('type','top',true)
 lettering.select(index)
 const field=E('input','directEntry')
 field.value=original;field.autocomplete='off';field.spellcheck=false
 field.setAttribute('aria-label','Edit lyric on artwork')
 const session=direct={index,field,resume,owner,target,patch:{},original,finish}
 function finish(cancel=false){
  if(direct!==session)return
  direct=null;target.edit(null);field.remove()
  const text=field.value.trim()
  if(state!==owner)return
  const changed=text&&text!==original
  if(!cancel&&(changed||Object.keys(session.patch).length)){
   before()
   if(changed&&index>=0){
    const next=retype(state.lines[index],text,state.settings.emphasis)
    state.lines=state.lines.slice();state.lines[index]=next.line;confirmReading(next.line)
    if(next.emphasis)state.settings.emphasis=next.emphasis
    refreshLyrics();ui.icons()
   }else if(changed)state.settings.text=text
   Object.assign(currentSettings(),session.patch);save();sync()
  }
  lineField();mark()
  if(cancel&&session.patch.place)sync()
  if(resume&&!take&&!exporting)start()
 }
 field.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing)return
  if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();finish(e.key==='Escape');return}
  if(e.metaKey&&['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault()
   const direction=e.key==='ArrowLeft'?'backward':'forward'
   const pos=field.selectionDirection==='backward'?field.selectionStart:field.selectionEnd
   const next=direction==='forward'?pos+(field.value.slice(pos).match(/^\s*\S+/u)?.[0].length||field.value.length-pos):field.value.slice(0,pos).replace(/\S+\s*$/u,'').length
   const anchor=e.shiftKey?(field.selectionDirection==='backward'?field.selectionEnd:field.selectionStart):next
   field.setSelectionRange(Math.min(anchor,next),Math.max(anchor,next),direction);target.paint()
  }
 }
 field.onkeyup=e=>{e.stopPropagation();target.paint()}
 field.onblur=()=>finish()
 field.onselect=field.onselectionchange=()=>target.paint()
 field.oninput=()=>{$('line').value=field.value;sampleText();mark()}
 document.body.append(field);field.focus({preventScroll:true});target.edit(field);mark()
 return session
}
function inspectArt(n,e){
 if(picked.track==='lines'&&(n!==-1||lettering.active()))choose(emptyPick('cues'));
 lettering.clear();
 if(n===-1&&pinPosition)return
 if(n===-1||n==='visual'||n==='cover'){
  hidePalette();

  if(outputMode)return;
  if(n==='visual'){
   rackTab('looks','visualizers')
  }
  if(n==='cover')rackTab('surface');
  return
 }
 if(!outputMode&&!document.body.classList.contains('hideSide'))tab(typeof n==='number'?'looks':'motion',typeof n==='number'?'top':'movement',true);
 if(typeof n==='string')motionDemo?.select(n)
 openPalette(n,e)
}
function artwork(){
 const view=$('frame'),bar=$('paletteBar'),box=$('palette'),stage=$('stage');
 const secondary=$('portrait');
 const mainType=typeTarget(view,()=>wideOutput?.labels||[],()=>viewState(false).settings);
 const secondType=typeTarget(secondary,()=>tallOutput?.labels||[],()=>viewState(true).settings);
 const activeType=()=>activeId()==='youtube'?mainType:secondType;
 lettering={
  select(i){this.clear();activeType().select(i)},
  clear(){mainType.clear();secondType.clear();mainType.hover(null);secondType.hover(null)},
  paint(){if(activeType()===mainType)mainType.paint();else secondType.paint()},
  active:()=>mainType.active()||secondType.active(),index:()=>mainType.index()??secondType.index()
 };
 const narrow=matchMedia('(max-width:780px)');
 function dock(){
  if(narrow.matches)document.body.append(box);else stage.append(box);
  locked=null;locatePalette()
 }
 narrow.addEventListener('change',dock);dock();
 document.querySelector('main').addEventListener('scroll',()=>{
  if(narrow.matches&&selection!=null&&!locked)locatePalette()
 },{passive:true});
 const probe=canvas(1,1).getContext('2d');
 function hit(e,right=false){
  const r=(right?secondary:view).getBoundingClientRect();
  if(!r.width||!r.height)return -1;
  const s=viewState(right).settings,b=s.board,{dx,dy,z,ox,oy}=framing(s,b.tall);
  const u=((e.clientX-r.left)*b.width/r.width+b.x-dx)/z,v=((e.clientY-r.top)*b.height/r.height+b.y-dy)/z;
  const x=u-ox,y=v-oy;
  const sky=b.tall?x>=452&&x<=1470&&y>=-220&&y<=458:probe.isPointInPath(scene.clip,x,y);
  const row=(right?secondType:mainType).hit(u,v);
  if(row&&(!row.behind||sky&&scene.region(x,y)===-1))return row;
  if(state.settings.signal)return 'visual';
  if(state.cover)return 'cover';
  if(isBloom(state))return 'bloom'
  if(state.edition!=null)return -1;
  const n=scene.actor(x,y,s);
  return n===-1&&sky?'sky':n
 }
 for(const holder of [view,secondary]){
  const right=holder===secondary,target=right?secondType:mainType,surface=()=>right?$('vertical'):$('art');
  let gesture=null,swallow=false,press=null
  holder.addEventListener('pointerdown',e=>{
   swallow=false
   if(e.button||!ready||take||exporting||holdSpace||stage.matches('.immersive,.panning,.lens')||e.target.closest('button,input'))return
   const handle=target.active()?target.guide(e):null
   const raw=handle?.row||hit(e,right)
   if(!raw||typeof raw!=='object')return
   const loc=handle||{...target.locate(e,raw),kind:'type'}
   e.preventDefault();e.stopImmediatePropagation();swallow=true
   if(direct&&(direct.target!==target||direct.index!==raw.index))direct.finish()
   focusSide(right)
   const session=direct||openDirect(raw,target)
   if(!session)return
   const field=session.field,key=raw.circle?'arcSpan':'flatSpan'
   const pos=loc.pos
   press={pos,session,kind:loc.kind}
   const anchor=e.shiftKey?(field.selectionDirection==='backward'?field.selectionEnd:field.selectionStart):pos
   gesture={...loc,anchor,ptr:e.pointerId,key,session,span:session.patch[key]??setting(currentSettings(),key),lift:session.patch.lift??currentSettings().lift}
   holder.setPointerCapture(e.pointerId)
   if(loc.kind!=='type')return
   field.setSelectionRange(Math.min(pos,anchor),Math.max(pos,anchor),pos<anchor?'backward':'forward')
   target.paint()
  },true)
  holder.addEventListener('pointermove',e=>{
   const d=gesture
   if(!d||d.ptr!==e.pointerId||direct!==d.session)return
   const q=target.locate(e,d.row),field=direct.field
   if(d.kind==='type'){
    if(Math.hypot(q.x-d.x,q.y-d.y)<2)return
    press=null
    let pos=q.pos
    const rows=target.rows().filter(r=>r.index===direct.index)
    if(rows.length>1){
     const closest=rows.sort((a,b)=>Math.abs(a.y-a.em*.4-q.y)-Math.abs(b.y-b.em*.4-q.y))[0]
     pos=target.locate(e,closest).pos
    }
    field.setSelectionRange(Math.min(d.anchor,pos),Math.max(d.anchor,pos),pos<d.anchor?'backward':'forward');target.paint()
   }else{
    if(d.kind==='span'){
     const sign=d.u>(d.row.center??(d.row.left+d.row.right)/2)?1:-1
     direct.patch[d.key]=clamp(Math.round(d.span*(1+2*sign*(q.u-d.u)/Math.max(1,d.row.room||d.row.right-d.row.left))),10,100)
    }else direct.patch.lift=clamp(Math.round(d.lift+q.y-d.y),-75,260)
    mark()
   }
  },true)
  holder.addEventListener('lostpointercapture',()=>{gesture=null})
  // Native click counts respect accessibility preferences and remain valid
  // even when a costly first repaint delays delivery of the second event.
  for(const event of ['click','dblclick'])holder.addEventListener(event,e=>{
   if(!swallow)return
   e.preventDefault();e.stopImmediatePropagation()
   if(!direct||press?.session!==direct||press.kind!=='type'||e.detail<2)return
   const {field}=direct
   if(e.detail>=3)field.select()
   else{
    const at=Math.min(press.pos,field.value.length-1)
    const word=[...field.value.matchAll(/\S+/gu)].find(m=>m.index<=at&&at<=m.index+m[0].length)
    if(word)field.setSelectionRange(word.index,word.index+word[0].length)
   }
   target.paint()
  },true)
  holder.onpointermove=e=>{
   if(!ready||e.buttons||e.pointerType==='touch'||stage.classList.contains('immersive'))return;
   const raw=hit(e,right),type=typeof raw==='object'?raw:null,n=type?-1:raw;
   hovered=raw===-1?null:{holder,raw,right};
   target.hover(clock.playing||take?null:(type?.index??null));
   const handle=target.active()&&target.guide(e);surface().style.cursor=handle?(handle.kind==='span'?'ew-resize':'ns-resize'):type?'text':n!==-1?'pointer':'';
   if(!right&&n!==over){over=n;drawRim()}
  };
  holder.onpointerleave=()=>{hovered=null;target.hover(null);over=-1;drawRim();surface().style.cursor=''};
  holder.onclick=holder.oncontextmenu=e=>{
   if(!ready||stage.classList.contains('immersive')||take||exporting)return;
   const context=e.type==='contextmenu';
   if(context)e.preventDefault();
   if(!context&&e.detail>1&&lettering.active())return;
   focusSide(right);const i=hit(e,right);
   // One click focuses the board and inspects its layer in either workspace.
   // bindOutputs consumes the click after a real drag.
   if(i==='bloom'){
    if(context)return boardMenu(e,activeId())
    if(outputMode)return
    hidePalette();rackTab('motion');$('bloomPanel').scrollIntoView({block:'nearest'});return
   }
   if(typeof i==='object')return selectType(i.index,false,i.frame,e);
   if(!context&&typeof i==='number'&&i>=0&&(armed||e.shiftKey||e.altKey)){
    lettering.clear();
    const v=previewValues().slice();v[i]=e.altKey?0:(v[i]+(armed&&e.shiftKey?-1:1)+album.choices)%album.choices;
    dispatch(v,i);return
   }
   if(context&&i===-1){hidePalette();return boardMenu(e,activeId())}
   if(context&&(typeof i==='number'||['sky','road','car'].includes(i))){
    const saved={clientX:e.clientX,clientY:e.clientY,currentTarget:holder,pointerType:e.pointerType}
    const title=({car:'El Camino',road:'Road markings',sky:'Sky'})[i]||album.slots[i]
    hidePalette()
    return openMenu(e,title,[
     {name:'Adjust '+title,glyph:'controls',key:'',fn:()=>inspectArt(i,saved)},
     {name:'Frame selection',glyph:'magnify',key:'',fn:()=>{inspectArt(i,saved);inspectToggle()}},
     {name:'Show me · Artwork',glyph:'tour',key:'',fn:()=>guide36.start('art')}
    ])
   }
   inspectArt(i,e)
  }
 }
 document.addEventListener('pointerdown',e=>{
  if(pinPosition||adjusting()||selection===null||box.contains(e.target)||e.target.closest('#screens,#viewportTools,#carOpen,#roadOpen,#skyOpen,#menu,.exactValue,#sheetDialog')||holdSpace||e.button===1)return;
  hidePalette();lettering.clear()
 },true);
 // A drag released outside its starting element can generate a click on
 // the common parent. Only an actual background press deselects artwork.
 let backgroundPress=false;
 stage.addEventListener('pointerdown',e=>{backgroundPress=e.target===stage},true);
 stage.addEventListener('click',e=>{if(!pinPosition&&e.target===stage&&backgroundPress){lettering.clear();hidePalette()}});
 stage.ondblclick=e=>{
  if(!ready||take||exporting||adjusting()||e.target.closest('button,#palette,#viewportTools,#formats,#tour')||e.target===stage&&!backgroundPress)return;
  if(stage.classList.contains('immersive'))return full();
  const holder=e.target.closest('#frame,#portrait');
  if(holder){
   const item=hit(e,holder===secondary);
   if(typeof item==='object'){
    e.preventDefault();
    return selectType(item.index,false,item.frame)
   }
   if(item!==-1)return
  }
  e.preventDefault();viewport.actual()
 };
 
 $('inspect').onclick=inspectToggle;
 viewport=installViewport({
  available:()=>ready&&!take&&!exporting&&!ui.busy()&&!adjusting(),space:()=>holdSpace,consume:()=>panned=true,
  move:()=>{if(over!==-1){over=-1;drawRim()}if(lettering?.active())lettering.paint()},
  settle:()=>{locatePalette();updateDetail()}
 });
 $('pin36').onclick=()=>{setPin36(pinPosition?null:[box.offsetLeft,box.offsetTop]);locatePalette()}
 $('dismiss').onclick=()=>{setPin36(null);hidePalette()};$('independentLocal').onclick=modeSwitch;
 $('materials').onclick=e=>{
  const b=e.target.closest('button');if(!b||!!state.settings.independent===(b.id==='modeText'))return
  modeSwitch()
 };
 $('undoSeed').onclick=()=>{if(selection==='sky'){before();currentSettings().skySeed=0;save();sync();return}if(!isPiece())return;before();delete material(selection).seed;save();sync()};
 $('randomize').onclick=()=>{
  if(selection==='sky'){before();const s=currentSettings();s.skySeed=(s.skySeed+1)%100000;save();sync();return}
  if(!isPiece())return;before();const p=material(selection);p.seed=(p.seed||0)+1;save();sync();
 };
 bar.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return;
  e.preventDefault();dragging=[e.clientX-box.offsetLeft,e.clientY-box.offsetTop];bar.setPointerCapture(e.pointerId);
 };
 bar.onpointermove=e=>{
  if(!dragging)return;
  setLocation(e.clientX-dragging[0],e.clientY-dragging[1]);
  locked=[box.offsetLeft,box.offsetTop];if(pinPosition)pinPosition=locked;
 };
 bar.onlostpointercapture=()=>{dragging=null};
 bar.ondblclick=e=>{if(!e.target.closest('button')){setPin36(null);locatePalette()}};
 const positionObserver=new ResizeObserver(locatePalette);positionObserver.observe(stage);positionObserver.observe(box);window.addEventListener('resize',locatePalette);
 const wake=()=>{
  if(!stage.classList.contains('immersive'))return;
  clearTimeout(wakeTimer);stage.classList.add('wake');wakeTimer=setTimeout(()=>stage.classList.remove('wake'),1700);
 };
 stage.addEventListener('pointermove',wake);stage.addEventListener('pointerdown',wake);
}

function full(){
  lettering?.clear();closeTour();hidePalette();
  const stage=$('stage'),on=stage.classList.toggle('immersive');
  if(on){stage.classList.add('wake');wakeTimer=setTimeout(()=>stage.classList.remove('wake'),1400);stage.requestFullscreen?.().catch(()=>{})}
  else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  $('tip').hidden=true;
}
import {themeClock} from './interface/theme.js'
const tones39=themeClock(()=>ui?.graph())
// UI paper is fixed. This never alters project Surface controls.
document.documentElement.dataset.grain='Fine'
function theme(change){
  const doc=document.documentElement;
  if(change){
    tones39.toggle();stylings.refresh()
    try{if(!practice36)localStorage.setItem(preview?'studio.preview.theme':'studio.theme',doc.dataset.theme)}catch{}
  }
  const light=doc.dataset.theme==='light';
  icon($('theme'),light?'moon':'sun');label($('theme'),light?'Dark theme':'Light theme');
  if(!change)requestAnimationFrame(()=>ui?.graph());
}
// Cancel a continuous edit as one transaction. Restoring each selected
// value independently matters when the starting values were mixed.
function watchDials(){
 let gesture
 window.addEventListener('pointerdown',e=>{
  if(gesture||!ready||!e.isPrimary||e.button!==0||take||exporting)return
  const row=e.target.closest?.('.dial')
  if(!row||!e.target.matches('output,input[type=range]'))return
  const r=row.querySelector('input[type=range]')
  if(!r||r.disabled||r.closest('dialog'))return
  gesture={r,id:e.pointerId,song:trackId,initial:r.value,undo:undo.slice(),redo:redo.slice(),state}
 },true)
 const clear=e=>{if(e.pointerId==null||gesture?.id===e.pointerId)gesture=null}
 window.addEventListener('pointerup',clear,true)
 window.addEventListener('pointercancel',clear,true)
 window.addEventListener('blur',clear)
 window.addEventListener('keydown',e=>{
  const g=gesture
  if(!g||g.song!==trackId||g.state!==state||e.key!=='Escape')return
  e.preventDefault();e.stopImmediatePropagation()
  const {r,id}=g,old=undo.at(-1)
  const out=r.parentElement?.querySelector('output')
  const target=out?.hasPointerCapture(id)?out:r
  target.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:id}))
  if(target.hasPointerCapture(id))target.releasePointerCapture(id)
  r.dispatchEvent(new Event('change',{bubbles:true}))
  if(old&&old!==g.undo.at(-1)){
   undo=g.undo;redo=g.redo
   history([old],[])
  }else if(r.value!==g.initial){
   r.value=g.initial
   for(const name of ['input','change'])r.dispatchEvent(new Event(name,{bubbles:true}))
  }
  // Cancel native tracking until this pointer is released.
  if(r.isConnected&&!r.disabled){
   r.disabled=true
   const unlock=()=>{r.disabled=false;window.removeEventListener('pointerup',unlock,true);window.removeEventListener('blur',unlock)}
   window.addEventListener('pointerup',unlock,true);window.addEventListener('blur',unlock)
  }
 },true)
}
function bind(){
  watchDials()
  $('take').onclick=toggleTake;takeUI(false);
  attachControls();installWheel();guides=installGuides({get:right=>viewState(!!right),album,read:storage,write:put,focus:()=>state.delivery.focus,scene:()=>scene,values:previewValues});
  $('ripple').onclick=setRipple;pressed($('ripple'),ripple);
  $('previewExit').onclick=()=>stopPreview();
  $('play').onclick=()=>audition?stopPreview():clock.playing?pause():scoreUI?.focused()?loopPart(scoreUI.focused()):start();
  bindTransport()
  $('loop').onclick=()=>{
    stopPreview();
    clock.setLoop(!clock.loop);
    pressed($('loop'),clock.loop);put('loop',clock.loop);
  };
  $('snap').onclick=()=>{snap=!snap;put('snap',snap);pressed($('snap'),snap)};
  $('insert').onclick=()=>picked.track==='lines'?editLyric(0,true):place(previewValues());
  $('remove').onclick=remove;
  $('restore').onclick=()=>{
    if(trackId!==bloomId)return
    if(state.cues.some(q=>q.pin))return status('Unpin Looks before resetting Night Bloom');before();state.cues=bloomCues();live=null;select(levelAt(state.cues,clock.frame));save();ui.icons();status('Night Bloom Looks restored');
  };
  $('clear').onclick=pinSafeClear;
  $('undo').onclick=()=>history(undo,redo);$('redo').onclick=()=>history(redo,undo);
  $('full').onclick=$('escape').onclick=full;
  document.onfullscreenchange=()=>{if(!document.fullscreenElement)$('stage').classList.remove('immersive')};
  $('theme').onclick=()=>theme(true);
  $('close').onclick=()=>$('details').close();
  $('details').onclick=e=>{if(e.target===$('details'))$('details').close()};
  $('issues').onclick=()=>{dialog('Review',[['',issueText]]);$('issues').hidden=true};
  $('information').onclick=()=>dialog('Playback',[
    ['Renderer',mode],['Graphics',device],['Composition',album.size.join(' × ')+' · '+album.fps+' fps'],['Display','sRGB'],['Print Rate',state.settings.printFps+' fps'],['Audio',clock.data?clock.data.sampleRate/1000+' kHz · '+clock.data.numberOfChannels+' ch':'Unavailable'],['Build',document.querySelector('.version').textContent]
  ]);
  let keyboardFocus=false;
  const held=new Map();
  keys=shortcuts({issue,run:command});
  $('help').onclick=()=>keys.open();
  document.addEventListener('pointerdown',()=>keyboardFocus=false);
  // A floating lyric editor can stay open while auditioning a block.
  // Only transport passes through, and only after focus leaves the sheet.
  const floatingLine=()=>popup.open&&popup.classList.contains('floating')&&body.querySelector('.timing');
  const busy=action=>$('details').open||keys.active()||exporting||rangeUI?.active()||
   popup.open&&!(action==='play'&&floatingLine()&&!popup.contains(document.activeElement));
  function command(action,e){
   if(!action||busy(action))return;
   if(ui.busy()||scoreUI.busy()){
    if(action==='snap'){e.preventDefault();$('snap').click()}
    return
   }
   if(!ready){
     const actionButton={openProject:'startFile',projects:'startLibrary',help:'help'}[action]
     if(actionButton){e.preventDefault();$(actionButton).click()}
     return
    }
    if(e.repeat&&!['back','ahead','rewind','skip','bigger','smaller','zoomIn','zoomOut'].includes(action)){e.preventDefault();return}
   if(action==='insert'&&e.target.tagName==='BUTTON'&&keyboardFocus&&e.key==='Enter')return;
   if(['lens','solo','play'].includes(action))held.set(e.code,action);
   e.preventDefault();
   if(laneSelection&&['remove','rippleDelete','duplicate','copy','paste','pin','split'].includes(action)){
     if(action==='remove')removeLane()
     return
    }
    if(viewport.keyboard(e,action))return;
   switch(action){
    case 'actual':case 'fitView':case 'frame':{
     if(take||adjusting()||$('stage').classList.contains('immersive'))return;
     if(action==='frame')return inspectToggle();
     if(action==='fitView')return viewport.reset();
     return viewport.actual()
    }
    case 'play':holdSpace=true;panned=false;viewport.cursor();return;
    case 'all':return selectLane();
    case 'duplicate':if(picked.ids.length)duplicate();return;
    case 'copy':if(picked.track==='cues')copyLook();return;
    case 'paste':if(copied&&picked.track==='cues')pasteAt();return;
    case 'marker':return markMoment(clock.frame);
    case 'section':return editSection();
    case 'split':return splitHere();
    case 'rippleDelete':return remove(true);
    case 'prev':case 'next':return jump(action==='prev'?-1:1)
    case 'nudgeL':case 'nudgeR':case 'nudgeLL':case 'nudgeRR':
     if(picked.ids.length&&!take)nudge({nudgeL:-1,nudgeR:1,nudgeLL:-10,nudgeRR:10}[action])
     return
    case 'back':case 'ahead':case 'rewind':case 'skip':{
     const delta={back:-1,ahead:1,rewind:-10,skip:10}[action];
     return navigate29(clock.frame+delta)
    }
    case 'fitPick':return ui.fitSelection();
    case 'transition':case 'menu':return keyMenu(action==='transition');
    case 'saveAs':return projects('saveAs');
    case 'openProject':return $('projectFile').click();
    case 'compose':case 'outputs':return workspace(action==='outputs');
    case 'outputPlay':if(outputMode)auditionOutput(activeId());return;
    case 'selection':return loopSelection();
    case 'solo':if(!guides.isolate(over>=0?over:selection))status('Hover or select a mountain to isolate it');return;
    case 'in':case 'out':{
     const k=action==='in'?'i':'o';
     return outputMode?markOutput(k):updateRange(k)
    }
   }
   if(/^look[1-6]$/.test(action))return dispatch(album.looks[Number(action.slice(-1))-1].values);
   $(action)?.click()
  }
  window.onkeydown=e=>{
    if(!ready&&!popup.open&&!e.isComposing){
     if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='o'){e.preventDefault();$('startFile').click();return}
     if(e.key==='?'){e.preventDefault();$('help').click();return}
    }
    if(window.recordsBridge){
     // Keep native button activation on the parent switch. Space and
     // Enter must not reach the embedded audio transport as well.
     if(e.target.closest?.('#recLeft button')&&[' ','Enter'].includes(e.key)){
      if(e.repeat)e.preventDefault()
      return
     }
     return $('recFrame')?.contentWindow.recordsKey?.(e)
    }
    if(e.defaultPrevented||e.isComposing)return;
    if(e.key==='Escape'&&floatingLine()){e.preventDefault();closeSheet();return}
    if(busy(keys.match(e)))return;
    if(e.key==='Tab')keyboardFocus=true;
    if(e.target.matches('textarea,input:not([type=range]):not([type=checkbox]):not([type=radio])')||e.target.isContentEditable||e.target.matches('select')){
     if(e.key==='Escape'||(e.key==='Enter'&&e.target.tagName==='INPUT'))e.target.blur();
     return
    }
    if(e.target.type==='range'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))return;
    if(e.key==='Escape'){
     e.preventDefault();
     if($('stage').classList.contains('immersive'))return full();
     if(laneSelection)return clearLane();
     if(scoreUI.busy())return scoreUI.cancel();
     if(ui.busy())return ui.cancel();
     if(viewport.keyboard(e))return;
     if(audition)return stopPreview();
     if(take)return finishTake(true);
     if(lettering?.active()){
      if(selection==='type')hidePalette();lettering.clear();if(picked.track==='lines')choose(emptyPick('lines'));return
     }
     if(selection!==null)return hidePalette();
     if(picked.ids.length&&!$('stage').classList.contains('immersive')&&$('tour').hidden)return choose(emptyPick(picked.track));
     if(viewport.zoomed()&&!$('stage').classList.contains('immersive'))return viewport.reset();
     if($('stage').classList.contains('immersive'))return full();
     if(!$('tour').hidden)return closeTour();
     return choose(emptyPick(picked.track))
    }
    if(e.key==='Alt'){viewport.keyboard(e);return}
    const action=held.get(e.code)||keys.match(e);
    command(action,e)
  };
  window.onkeyup=e=>{
   const action=held.get(e.code);
   held.delete(e.code);viewport.releaseKey(e,action);
   if(action==='solo')guides.restore();
   if(action==='play'&&holdSpace){holdSpace=false;viewport.cursor();if(!panned&&!busy(action))$('play').click()}
  };
  window.onblur=()=>{holdSpace=false;held.clear();viewport.cursor()};

}
async function init(){
  initIcons(el=>keys?.hint(el));theme(false);document.title='Studio'+(preview?' · Preview':'');
  clock.loop=storage('loop',true);
  await initFaces({deferDisplay:true}).catch(()=>issue('A font is unavailable.'))
  scene={thumb(){},photos:{use(){},revision:0}}
  paletteSource(s=>s.delivery?(s===state&&window.recordsBridge?.openingPrint||previewData(s,clock.frames,clock.cover,96)):null)
  panel();setupBeta();tab('looks');
  arrangeUI();
  ui=timeline({appearance:()=>studioGraph,state:()=>state,parts:()=>scoreUI.paint(),canEdit:canArrange,applyBlock,inspect:(name,target)=>{
    if(outputMode&&target==='top'){dockSync?.();return}
    if(name==='looks'&&picked.track==='cues'&&picked.ids.length>1)name='motion'
    if(name==='lyrics'){
      if(!outputMode&&!$('type').hidden&&!document.body.classList.contains('hideSide')){lineField();outlineType();return}
      rackTab('lyrics',null,true);const item=$('lyricList').querySelector('[data-cue="'+picked.active+'"]');
      if(item&&!matchMedia('(max-width:780px)').matches){
       const rack=document.querySelector('.rack'),edge=rack.getBoundingClientRect();
       if(item.getBoundingClientRect().bottom>edge.bottom)rack.scrollTop+=item.getBoundingClientRect().top-edge.top-58
      }
      return
    }
    rackTab(name,name==='motion'?'top':target,true)
  },pick:()=>picked,snap:()=>snap,choose,seek,start,pause:()=>pause(false),before,save,
    stopPreview,menu,ripple:()=>ripple,status,audition:()=>audition,
    range:commitRange,changed:refreshLyrics,line:editLyric,tick:tickLyrics,panning(){if(holdSpace)panned=true;return holdSpace}},clock,album,{thumb:(...args)=>scene.thumb(...args),revision:()=>artworkRevision});
  artwork();bind();setupFiles();watchDesk();setupHelp36();
  if(!practice36)upgradeLibrary481()
  bindStart()
  try{await startup()}catch(err){warn(err)}
  if(practice36&&ready){
   document.title='Practice · Studio'
   document.body.classList.add('practice36')
   requestAnimationFrame(()=>guide36.start(practice36))
  }
  awake481=true;requestPaint();
}
// The inspector and timeline both read and write the same project.
let typingField=false,faceKey='',lastActive=-1,scanJob=0,nowScanning=false;
const E=(tag,klass='',text='')=>{const n=document.createElement(tag);n.className=klass;n.textContent=text;return n};
const act=(name,fn,glyph,css='')=>{
 const b=E('button',css,name);if(glyph)icon(b,glyph);
 b.onclick=async e=>{try{await fn(e)}catch(err){warn(err)}};return b
};
function warn(err){
 const msg=err?.message||String(err);if(!ready)$('startMessage').textContent=msg;else{issue(msg);status(msg)}
 if($('sheetDialog').open){const p=E('p','hint',msg);p.setAttribute('role','alert');$('sheetContent').append(p)}
}
const popup=$('sheetDialog'),body=$('sheetContent');
const nearby=contextSheet(popup)
let cuePlayer=null;
function closeSheet(){if(!exporting){
 if(cuePlayer){cuePlayer.stop();cuePlayer=null;forcedText=null}
 popup.close();$('tip').hidden=true;mark()}}
function sheet(title,floating=false){
 stylings.close()
 if(popup.open)closeSheet();
 $('sheetTitle').textContent=title.replace(/(^|[ \u00b7-])([a-z])([a-z]*)/g,(full,space,c,rest)=>space&&['of','as','the','to','a','and','in','for'].includes(c+rest)?full:space+c.toUpperCase()+rest);body.replaceChildren();body.className='';
 popup.classList.toggle('floating',floating);popup.removeAttribute('style');
 $('sheetClose').disabled=false;$('tip').hidden=true;
 nearby.open(!['Project Library','Song Map','Export'].includes(title))
 if(floating)popup.show();else popup.showModal()
}
const hint=t=>{const e=E('p','hint',t);body.append(e);return e};
function actions(...buttons){const n=E('div','actions');n.append(...buttons);body.append(n);return n}
function field(name,node,parent=body){const label=E('label','field',name);node.setAttribute('aria-label',name);label.append(node);parent.append(label);return node}
function option(name,items,initial=0,parent=body){return optionRow(parent,name,items,initial)}
function number(name,value,min,max,step=1){
 const n=E('input');Object.assign(n,{type:'number',value,min,max,step});return field(name,n)
}
function check(name,yes){const n=E('input');n.type='checkbox';n.checked=yes;return field(name,n)}
function slider(host,title,lo,hi,step,value,onValue,reset=value,suffix='',onBegin=before,onEnd=save){
 const row=E('div','dial',title),out=E('output'),r=E('input');let moving=false;
 Object.assign(r,{type:'range',min:lo,max:hi,step,value});r.setAttribute('aria-label',title);
 const restore=resetControl(r,title,()=>r.ondblclick());
 const show=()=>{restore.disabled=Math.abs(+r.value-reset)<1e-5;out.textContent=suffix===' f'?r.value+' f · '+(+r.value/24).toFixed(2)+' s':r.value+suffix;r.style.setProperty('--fill',(+r.value-lo)/Math.max(.00001,+r.max-lo)*100+'%')};
 const apply=n=>{if(!moving){onBegin();moving=true}r.value=n;show();onValue(+r.value);mark()};
 const finish=()=>{if(moving){moving=false;onEnd()}};
 r.oninput=()=>apply(r.value);r.onchange=finish;r.ondblclick=()=>{apply(reset);finish()};
 bindContextRange(r,reset,suffix);r.refreshValue=show;show();row.append(restore,out,r);host.append(row);return r
}
function placementBar(global=false){
 const bar=E('div','placement47')
 bar.setAttribute('role','group');bar.setAttribute('aria-label',global?'Placement for new transitions':'Transition placement')
 for(const [v,t] of [['start','Start at Cut'],['center','Centered'],['end','End at Cut']]){
  const b=act(t,()=>{
   const rows=global?[state.recipe]:strokeRows().filter(q=>!q.pin&&q.cut!=='cut')
   if(!rows.length)return
   before()
   for(const q of rows)q.placement=v
   save();ui.icons();ui.clips();syncCut();refreshPlacements()
  })
  b.dataset.place=v;bar.append(b)
 }
 bar.update=()=>{
  const rows=global?[state.recipe]:strokeRows()
  for(const b of bar.children){
   b.disabled=rows.every(q=>q.pin||q.cut==='cut')
   pressed(b,rows.every(q=>(q.placement||'start')===b.dataset.place))
  }
 }
 bar.update();return bar
}
function refreshPlacements(){
 for(const el of all('.placement47'))el.update?.()
 const rows=strokeRows(),q=rows[0],hint=$('spanRead')
 if(hint){
  const i=state.cues.indexOf(q),t=i>0&&rows.length===1?boundary(state.cues,i,clock.frames):null
  hint.textContent=t?.span?t.left+' f before · '+t.right+' f after'+(t.span<(q.span||32)?' · Shortened':''):i<0?'For new transitions':''
  if(rows.length>1){
   const locked=looks().filter(i=>state.cues[i]?.pin).length
   hint.textContent=rows.filter(r=>!r.pin&&r.cut!=='cut').length+' Transitions'+(locked?' · '+locked+' Pinned':'')
  }
  hint.hidden=!hint.textContent
  $('setTransition').disabled=i<0||rows.every(r=>r.pin);motionDemo?.refresh()
 }
}
function syncPin(){
 const list=looks().map(i=>state.cues[i]).filter(Boolean),targets=cutTargets().map(i=>state.cues[i]);
 const pinned=list.filter(q=>q.pin).length;
 const button=$('pin'),lyrics=picked.track==='lines';
 button.disabled=lyrics||list.every(q=>q.gap);pressed(button,!lyrics&&pinned>0&&pinned===list.length);
 label($('insert'),lyrics?'Add lyric at playhead · Enter':'Place current look · Enter');
 label($('remove'),lyrics?'Remove selected lyrics · Delete':'Remove selected looks · Delete');
 button.classList.toggle('mixed',pinned>0&&pinned<list.length);
 label(button,pinned===list.length?'Unpin selection · P':'Pin selection · P');
 $('remove').disabled=picked.track==='lines'?!picked.ids.length:!editable().length;
 $('albumName').textContent=list.length>1?list.length+' looks'+(pinned?' · '+pinned+' pinned':''):state.name||album.title;
 if(!state.recipe)return;
 const rows=targets.length?targets:list.filter(q=>q.frame>0);
 const disabled=!!pinned&&!targets.length;
 const cuts=new Set(rows.map(q=>q.cut)),spans=new Set(rows.map(q=>q.span||spanDefault));
 const mixed=spans.size>1;
 cut=cuts.size>1?'mixed':rows[0]?.cut||state.recipe.cut||'step';
 const box=$('cutType');if(cut==='mixed')box.mixed([...cuts]);else box.value=cut;
 box.disabled=disabled;
 $('cutName').textContent=disabled?'Pinned':!rows.length?'Default':rows.length>1?rows.length+' Looks':'Selected Look'
 label($('cutName'),(!rows.length?'For future Looks':'For the selection')+' · '+titleOf(cut))
 const caps=spanLimits(state.cues,cutTargets(),clock.frames)
 const step=caps.size?Math.max(...Array.from(caps.keys(),i=>state.cues[i].span||spanDefault)):rows[0]?.span||state.recipe.span||spanDefault;
 const limit=durationLimit();
 const id=[picked.track,looks().join('.'),limit,step,cut,mixed,disabled,...rows.map(q=>q.span)].join('/');
 const host=$('durationPanel');refreshPlacements();
 strokeControl?.draw(strokeRows(),disabled);
 // Hold on to the actual input, including focus and pointer capture, while
 // the playhead crosses a cut or saves a fresh duration.
 let control=host.querySelector(':scope > .dial input[type=range]');
 if(!control){
  control=slider(host,'Duration',2,durationLimit(),1,step,x=>{
   setDurations(x,control)
  },spanDefault,' f');
  host.prepend(control.parentElement)
 }
 if(host.dataset.target!==id){
  host.dataset.target=id;
  control.max=limit;control.value=step;control.refreshValue();
  control.parentElement.classList.toggle('mixed',mixed);
  if(mixed){host.querySelector('output').textContent='Mixed';host.querySelector('.revert').disabled=false}
  suspend(control,disabled||cut==='cut')
 }
 durationText(control,caps)
}
function suspend(input,off){
 const row=input.parentElement;
 input.disabled=off;row.inert=off;
 row.classList.toggle('pausedDial',off);
 if(!off)input.refreshValue();
 if(row.classList.contains('mixed')){
  row.querySelector('output').textContent='Mixed';
  row.querySelector('.revert').disabled=false
 }
}
function togglePin(){
 if(picked.track==='lines'||!selectedCue())return;
 const on=!!editable().length;before();
 for(const i of looks())if(state.cues[i]&&!state.cues[i].gap)state.cues[i].pin=on;
 done();status(on?'Selection pinned':'Pins removed')
}
function syncPerformance(){pressed($('perform'),armed);pressed($('edit'),!armed&&!clock.playing)}
function syncBeta(){
 const s=state.settings;
 $('rateReset').disabled=s.printFps===album.settings.printFps;
 $('heldMotion').hidden=!s.wiggleFps;
 const fixed=s.lyricMode&&s.lyricMotion==='hold';
 $('fixedOptions').hidden=!fixed;
 $('letterFlow').hidden=false;
 pressed($('fixedWords'),!!s.fixedWords);pressed($('fixedFade'),!!s.fixedFade);
 $('letterFlow').classList.toggle('fixed',!s.lyricMode);
 $('motionDetail').inert=!s.lyricMode;
 pressed($('normalizeLyrics'),s.normalizeLyrics!==false);$('normalizeLyrics').disabled=!s.lyricMode;
 $('normalizeLyrics').hidden=false;$('openFlow47').hidden=!s.lyricMode;
 $('lyricMotion').value=s.lyricMotion;
 $('motionName').textContent=s.lyricMode?motion.find(m=>m[0]===s.lyricMotion)?.[1]||'':'Choose to use lyrics';
 $('resetWords').disabled=!Object.keys(inkDefaults).some(k=>/Rate$|Power$|Ease$/.test(k)&&s[k]!=null)&&['normalizeLyrics','lyricMotion','marqueeSpeed','marqueeGap','lyricSpeed','lyricGap','hop','ball'].every(k=>s[k]===(k==='lyricMotion'?initialLyrics.lyricMotion:album.settings[k]));
 wordNotice();
 const straight=s.lyricMode&&s.lyricMotion==='scroll'||!s.userArc&&(isBloom(state)||state.edition!=null||!!s.signal||!!state.cover)
 $('typeSource').value=s.lyricMode&&!fixed?'sheet':'fixed';$('typePlace').value=straight?'flat':s.place;
 $('patterns').selectedIndex=s.pattern;$('typePlace').disabled=s.lyricMode&&s.lyricMotion==='scroll';
 pressed($('inkTheme'),s.lightInk);
 $('albumName').textContent=state.name||album.title;syncPin();syncPerformance();showAxes();
 for(const b of all('[data-signal]'))pressed(b,Number(b.dataset.signal)===s.signal);
 const {z,dx,dy}=framing(viewState(false).settings,false);
 Object.assign($('rim').style,{left:(440*z+dx)/19.2+'%',top:(400*z+dy)/10.8+'%',width:1040*z/19.2+'%',height:448*z/10.8+'%'});
}
// Measure a new phrase only when the line, width or font changes.
function sampleText(){
 const el=$('specimen'),value=$('line').value.trim()||titleHere()
 libraryPanel?.refresh();if(el.textContent!==value)el.textContent=value
 if(!el.clientWidth)return
 const cfg={...currentSettings(),...artistPreview},w=el.clientWidth,h=el.clientHeight||48
 const styled=cfg.typeGlow||cfg.keyWidth>0||cfg.highlightMode===2||cfg.highlightMode===4
 let preview=el.querySelector('canvas')
 if(styled){
  const [family,weight,ratio]=sampleFont(cfg,cfg.face,value)
  const text=sampleCase(value,cfg.pattern??1)
  const stamp=[text,w,h,family,weight,cfg.size,cfg.spacing,cfg.keyWidth,cfg.normalizeStroke,cfg.keySide,cfg.keyJoin,cfg.typeGlow,cfg.keyAlpha,cfg.keyInk,cfg.highlightMode,cfg.accentInk,cfg.typeFill,cfg.typeOpacity,cfg.fillMethod,cfg.hitAmount].join('|')
  if(preview?.dataset.stamp===stamp)return
  if(!preview){preview=E('canvas');el.textContent='';preview.textContent=value;el.append(preview)}
  preview.dataset.stamp=stamp;preview.width=w*3;preview.height=h*3
  preview.style.cssText='display:block;width:100%;height:100%'
  const g=preview.getContext('2d'),em=cfg.size
  g.font=weight+' '+em+'px '+family+',serif';g.textAlign='center'
  if('letterSpacing' in g)g.letterSpacing=cfg.spacing/ratio+'px'
  const chunks=text.normalize('NFC').split(/(\s+)/u)
  const metrics=chunks.map(c=>g.measureText(c)),pad=2+(cfg.keyWidth||0)
  const width=metrics.reduce((total,m)=>total+m.width*ratio,0)
  const top=Math.max(1,...metrics.map(m=>m.actualBoundingBoxAscent)),bottom=Math.max(1,...metrics.map(m=>m.actualBoundingBoxDescent))
  const baseline=h*.68,k=Math.min((w-16)/Math.max(1,width+pad*2),(baseline-7)/(top+pad),(h-baseline-6)/(bottom+pad),32/em)
  g.translate(w*1.5,baseline*3);g.scale(k*3*ratio,k*3);g.translate(-width/(2*ratio),0);g.fillStyle=getComputedStyle(el).color
  chunks.forEach((c,i)=>{
   const advance=metrics[i].width
   g.translate(advance/2,0)
   if(c.trim())paintGlyph(g,cfg,{c,width:advance},em,{mode:cfg.highlightMode,on:i===0,p:i===0?1:0,left:0,frac:1,phase:1},null,1/3)
   g.translate(advance/2,0)
  })
  return
 }
 if(preview)el.textContent=value
 const c=E('canvas');el.replaceChildren(c);c.textContent=value
 c.width=w*3;c.height=h*3;c.style.cssText='display:block;width:100%;height:100%'
 const g=c.getContext('2d'),[family,weight,ratio]=sampleFont(cfg,cfg.face,value),text=sampleCase(value,cfg.pattern??1)
 g.font=weight+' 64px "'+family+'",serif';const m=g.measureText(text)
 const L=m.actualBoundingBoxLeft,R=m.actualBoundingBoxRight,B=h*.68
 const scale=Math.min(.51,(w-16)/Math.max(1,(R+L)*ratio),(B-7)/Math.max(1,m.actualBoundingBoxAscent),(h-B-6)/Math.max(1,m.actualBoundingBoxDescent))
 g.scale(3,3);g.translate(w/2-(R-L)*ratio*scale/2,B);g.scale(ratio*scale,scale)
 g.fillStyle=getComputedStyle(el).color;g.fillText(text,0,0)
}
function inspectorLine(){
 if(hoverLyric>=0&&state.lines[hoverLyric])return state.lines[hoverLyric]
 return lineAt(state,clock.frame)||(initialIdle?state.lines[0]:null)
}
function lineField(){
 if(direct){$('line').value=direct.field.value;return}
 if(document.activeElement===$('line'))return;
 const l=inspectorLine();
 $('line').value=state.settings.lyricMode?(l?.text||(initialIdle?state.lines[0]?.text:'')||''):state.settings.text;
 if($('specimen').textContent!==($('line').value.trim()||titleHere()))sampleText()
 $('line').placeholder=state.settings.lyricMode?'Add a lyric here':'Type a line';
}
function editLineField(){
 // A transient empty value during select-all / replacement is not a delete.
 if(state.settings.lyricMode&&!$('line').value.trim())return;
 const s=state.settings;if(!typingField){before();typingField=true}
 if(s.lyricMode){
  let l=inspectorLine();
  if(!l){if(picked.track==='lines')picked=emptyPick('lines');l={frame:clock.frame,text:'',end:Math.min(clock.frames,clock.frame+72)};state.lines.push(l);state.lines.sort((a,b)=>a.frame-b.frame)}
  if(l.text!==$('line').value){
   const next=retype(l,$('line').value,s.emphasis)
   Object.assign(l,next.line);confirmReading(l);if(next.emphasis)s.emphasis=next.emphasis
  }
  state.lines=settle(state.lines,clock.frames);refreshLyrics();ui.overlays()
 }else s.text=$('line').value;
 s.caption=true;save();sync();outlineType()
}
// Keep the library stationary. Only the controls inside its fixed dock
// change. Reuse each face's inputs so focus, drags and fine entry survive.
const axisSets=new Map();
function faceStyle(el,i){
 const f=faces[i],axes=axesAt(currentSettings(),i);
 el.style.fontFamily=f[3]+',serif';
 el.style.fontWeight=axes.find(([t])=>t==='wght')?.[5]??f[4];
 el.style.fontVariationSettings=variation(axes,i)||'normal'
}
function showAxes(){
 const s=currentSettings(),i=s.face,key=i+'|'+JSON.stringify(axesAt(s,i))+'|'+activeId();
 if(key===faceKey)return;
 faceKey=key;
 const list=$('faces'),host=$('variations'),axes=axesAt(s,i),family=faces[i]||faces[0];
 libraryPanel?.refresh()
 $('activeFace').textContent=family[1];
 $('axisStage').dataset.axes=axes.length;
 $('fontShelf').style.setProperty('--axis-count',axes.length)
 faceStyle($('specimen'),i);sampleText();
 let set=axisSets.get(i);
 if(!set){
  const root=document.createDocumentFragment();
  set=axes.map(([tag,name,lo,hi,step,val,reset])=>{
   const field=axisKey(i,tag)
   const r=slider(root,name,lo,hi,step,val,x=>{
    const s=currentSettings();if(s.face!==i)return
    s[field]=x
    if(!Object.hasOwn(profile(state,activeId()).own,field)){
     s.axes??={};s.axes[i]??={};s.axes[i][tag]=x
    }
    faceStyle($('specimen'),i);sampleText();lyricDemo?.frame();faceKey=''
   },reset)
   const link=chain(field,name)
   r.parentElement.append(link)
   r.dataset.axis=tag;return r
  });
  axisSets.set(i,set)
 }
 if(host.dataset.faceIndex!==String(i)){
  host.replaceChildren(...set.map(r=>r.parentElement));
  host.dataset.faceIndex=i;refreshLinks()
 }
 for(const [j,r] of set.entries()){
  if(+r.value!==axes[j][5]){r.value=axes[j][5];r.refreshValue()}
 }
}
let libraryPanel
function showFaces(){
 faceKey='';artistPreview=null
 axisSets.delete(localIndex)
 if($('variations').dataset.faceIndex===String(localIndex))delete $('variations').dataset.faceIndex
 libraryPanel??=typeBrowser({
  read:storage,store:put,
  get:()=>state?{s:currentSettings(),value:$('line').value.trim()||titleHere()}:null,
  hover(i){
   artistPreview=i==null?null:{face:i,caption:true}
   sampleText();lyricDemo?.frame();mark()
  },
  pick(i){
   artistPreview=null
   if(state.settings.face===i&&state.settings.caption){mark();return}
   before();state.settings.face=i;state.settings.caption=true
   if(!clock.playing&&state.settings.lyricMode&&state.lines.length&&!lineAt(state,clock.frame)){
    const l=state.lines.find(l=>l.frame>=clock.frame)||state.lines[0]
    seek(state.settings.lyricMotion==='crawl'?Math.floor((l.frame+l.end-1)/2):l.frame)
   }
   save();sync();mark()
  }
 })
 libraryPanel.build()
}
function wordNotice(){
 const s=state.settings;
 const l=lineAt(state,clock.frame)||(initialIdle?state.lines[0]:null);
 $('wordAlert').hidden=!(s.lyricMode&&['karaoke','step'].includes(s.lyricMotion)&&l&&(!l.starts||l.estimated))
}
function bindType(){
 $('type').addEventListener('pointerdown',e=>{
  if(!e.target.closest('#typeEye'))outlineType()
 },true);
 choices($('typeSource'),'Lyric style',[['sheet','Motion lyrics','lyrics','Motion'],['fixed','Fixed lyrics','type','Fixed']],'inline');
 for(const key of ['fixedWords','fixedFade'])$(key).onclick=()=>{
  before();const s=state.settings;s[key]=!s[key];save();sync()
 };
 choices($('typePlace'),'Text Placement',[['arc','Sun Arc','arc','Arc'],['flat','Straight','flat','Flat']],'inline');
 choices($('lyricMotion'),'Lyric Motion',motion,'tiles');
 const examples=['Orig','AA','aa','Aa Bb','Aa bb','AaAa','AA bb'];
 const pattern=choices($('patterns'),'Capitalization',cases.map((c,i)=>[String(i),c,null,examples[i]]),'inline');
 pattern.onchange=()=>{before();state.settings.pattern=pattern.selectedIndex;tempType=null;save();sync()};
 [...pattern.children].forEach((b,i)=>{
  if(i===1){
   b.id='caseToggle';
   b.addEventListener('click',e=>{
    if(state.settings.pattern===1){e.stopImmediatePropagation();pattern.selectedIndex=0;pattern.onchange()}
   },true)
  }
  b.onpointerenter=e=>{if(e.pointerType==='mouse'){tempType=i;mark()}};
  b.onpointerleave=()=>{tempType=null;mark()}
 });

 $('wordAlert').onclick=()=>{const i=state.lines.indexOf(lineAt(state,clock.frame));if(state.lines.length)editLyric(Math.max(0,i));const det=body.querySelector('.timing');if(det)det.open=true};
 $('openFlow47').onclick=()=>rackTab('lyrics','flow47')
 $('normalizeLyrics').onclick=()=>{
  before();state.settings.normalizeLyrics=state.settings.normalizeLyrics===false;if(state.settings.normalizeLyrics)state.lyricFlow??={master:{id:"adaptive"}};save();sync();
  status(state.settings.normalizeLyrics?'Following vocal timing':'Vocal timing off')
 };
 const restoreLyrics=act('Reset Lyric Style',()=>{
  before()
  for(const [k,v] of Object.entries(initialLyrics)){
   if(k in inkDefaults)currentSettings()[k]=v
   else state.settings[k]=v
  }
  state.settings.bloomPhrasing=false
  save();sync();lineField();mark()
 })
 restoreLyrics.id='restoreLyrics'
 $('type18').append(restoreLyrics)
 $('resetWords').onclick=()=>{before();for(const k of Object.keys(inkDefaults))if(/Rate$|Power$|Ease$/.test(k))delete currentSettings()[k];for(const k of ['normalizeLyrics','lyricMotion','marqueeSpeed','marqueeGap','lyricSpeed','lyricGap','hop','ball'])state.settings[k]=k==='lyricMotion'?initialLyrics.lyricMotion:album.settings[k];save();sync()};
 $('lyricMotion').onchange=e=>{
  before();const s=state.settings;
  if(e.target.value==='hold'){
   if(s.lyricMotion!=='hold')s.lastLyricMotion=s.lyricMotion;
   s.fixedWords??=true
  }
  if(isBloom(state))s.bloomPhrasing=false;
  s.lyricMode=true;s.lyricMotion=e.target.value;s.caption=true;
  if(s.normalizeLyrics!==false)state.lyricFlow??={master:{id:'adaptive'}}
  save();sync();mark();if(!$('type').hidden)outlineType()
 };

 $('typeSource').onchange=e=>{
  before();const s=state.settings,fixed=e.target.value==='fixed';if(isBloom(state))s.bloomPhrasing=false;
  s.caption=true;
  // Both styles follow the same lyric sheet. Retain intentional standalone
  // titles in legacy projects until a sheet style is explicitly chosen.
  s.lyricMode=!fixed||state.lines.length>0||s.lyricMode;
  if(fixed){
   if(s.lyricMotion!=='hold')s.lastLyricMotion=s.lyricMotion;
   s.lyricMotion='hold';s.fixedWords??=true;
  }else if(s.lyricMotion==='hold'){
   s.lyricMotion=motion.some(([k])=>k===s.lastLyricMotion&&k!=='hold')?s.lastLyricMotion:'crawl'
  }
  save();sync();lineField();lettering.clear();outlineType()
 };
 $('typePlace').addEventListener('pointerdown',e=>{if(direct)e.preventDefault()},true)
 $('typePlace').onchange=e=>{
  if(direct){direct.patch.place=e.target.value;direct.patch.userArc=true;mark();return}
  before();state.settings.place=e.target.value;state.settings.userArc=true;save();sync()};
 $('line').onfocus=()=>{
  if(clock.playing)pause();
  if(state.settings.lyricMode&&initialIdle&&state.lines.length)seek(state.settings.lyricMotion==='crawl'?Math.floor((state.lines[0].frame+state.lines[0].end-1)/2):state.lines[0].frame);
  const i=state.settings.lyricMode?state.lines.indexOf(lineAt(state,clock.frame)):-1;
  if(i>=0)choose(exclusive('lines',i));
  lettering.select(i)
 };
}
let bankPending=false
let bankSource
function paintBank(){
 if(!clock.features)return
 if(bankSource!==clock.features){bankSource=clock.features;$('bank').replaceChildren()}
 if(window.recordsBridge){bankPending=true;return}
 visualChoices.forEach(({id:i,name},index)=>{
  let b=$('bank').children[index];
  if(!b){
   b=act('',()=>{before();state.settings.signal=i;state.cover=false;hidePalette();save();sync()});
   const short={'Stereo Lissajous':'Lissajous','Vinyl grooves':'Vinyl','Dot waterfall':'Waterfall','Oscilloscope':'Scope'}
   b.dataset.signal=i;label(b,name);b.append(canvas(268,144),E('span','',short[name]||name));$('bank').append(b)
  }
  pressed(b,state.settings.signal===i)
  const stamp=[artworkRevision,state.settings.gain,state.settings.lightInk,currentSettings().visInk,currentSettings().visAccent,currentSettings().visPaper,i?0:state.edition,i?0:previewValues().join()].join('/')
  if(b.snapshot===stamp)return
  b.snapshot=stamp
  if(i){
   b.onpointerenter=e=>{
    if(e.pointerType!=='mouse'||clock.playing||take||exporting||b.preview)return
    const start=performance.now(),c=b.firstChild,g=c.getContext('2d')
    const still=canvas(c.width,c.height);still.getContext('2d').drawImage(c,0,0)
    let last=-100
    function end(){
     if(!b.preview)return
     cancelAnimationFrame(b.preview);b.preview=0;g.clearRect(0,0,c.width,c.height);g.drawImage(still,0,0)
    }
    b.onpointerleave=end
    function animate(now){
     if(!b.isConnected||clock.playing||document.hidden||take||exporting||window.recordsBridge||!b.matches(':hover')||!b.offsetWidth)return end()
     if(now-last>=65){
      last=now;g.clearRect(0,0,c.width,c.height)
      plot(g,c.width,c.height,i,clock.features,(clock.frame+Math.floor((now-start)*.024))%clock.frames,state.settings.gain,state.settings.lightInk,scene.botanical,currentSettings())
     }
     b.preview=requestAnimationFrame(animate)
    }
    b.preview=requestAnimationFrame(animate)
   }
  }
  const c=b.firstChild,ctx=c.getContext('2d',{willReadFrequently:true});ctx.clearRect(0,0,c.width,c.height);
  if(i)plot(ctx,c.width,c.height,i,clock.features,clock.frame||Math.min(144,clock.frames-1),state.settings.gain,state.settings.lightInk,scene.botanical,currentSettings());
  else if(state.edition!=null){
   const a=editionPrint(state.edition,196,state.settings,0,state.name,state.artist)
   ctx.drawImage(a,0,0,1,1,0,0,c.width,c.height);ctx.drawImage(a,(c.width-c.height)/2,0,c.height,c.height)
   b.lastChild.textContent='Artwork'
  }
  else{b.lastChild.textContent=isBloom(state)?'Night Bloom':name;ctx.fillStyle='#dfd8bf';ctx.fillRect(0,0,c.width,c.height);scene.thumb(c,previewValues())}
  pressed(b,state.settings.signal===i)
 })
}
function commitRange(){
 stopPreview(false);
 clock.setRange(state.range);clock.setLoop(true);put('loop',true);pressed($('loop'),true);
 ui?.overlays();mark()
}
function updateRange(key){
 before();const pair=state.range||[0,clock.frames],f=clock.frame;
 state.range=key==='i'?[f,pair[1]<=f?clock.frames:pair[1]]:[pair[0]>=f?0:pair[0],f+1];
 commitRange();save();status((key==='i'?'In  ':'Out  ')+code(f,24))
}
// Look bins contain only scene descriptors. UI thumbnails never enter a project.
let scoreUI,lookGroup='original',binStamp='',blockCopy=[];
const canArrange=()=>ready&&!take&&!exporting;
function correctFactoryLine(s){
 if(!s?.lines?.some(l=>l.text?.endsWith("ain't on the take")))return
 restoreMissingWord(s,master(freshSong(masterId,recordedFrames)),6,5)
}
// The original bundled demo shipped with Album Artwork switched on.
// A real palette choice also stores the last theme. Do not reset imported
// projects, saved copies, custom palettes or intentional shared choices.
function removeDemoTheme(s,id){
 if(id!==bloomId||!isBloom(s)||!s.timelineAppearance||storage('timeline.last.'+id,null))return
 const old=albumLook(),v=s.timelineAppearance
 if(Object.keys(v).length===Object.keys(old).length&&Object.keys(old).every(k=>v[k]===old[k]))delete s.timelineAppearance
}
function freshSong(id,frames=clock.frames){
 const s=defaults(id);
 if(id===bloomId)return seedBloom(s,newPart,ids)
 s.cues[0].gap=true;
 return s
}
function updateSong(){
 identify(state);
 const oldCues=state.cues;
 const issues=followLinks(state,clock.frames);
 if(oldCues!==state.cues&&ui){
  const where=i=>state.cues.findIndex(x=>x===oldCues[i]||oldCues[i]?.link&&oldCues[i].link===x.link);
  selected=where(selected)>=0?where(selected):levelAt(state.cues,clock.frame);
  if(picked.track==='cues'&&picked.ids.length){
   const ids=picked.ids.map(where).filter(i=>i>=0);
   picked={...picked,ids,active:where(picked.active),anchor:where(picked.anchor)}
  }
  ui.icons()
 }
 refreshGaps(state.cues);
 if(issues)status('Check '+issues+' timing link'+(issues===1?'':'s')+' · blocked or missing target');
 const input=$('sheet');
 if(state.sheetDraft==null&&document.activeElement!==input){
  const text=sheetText(state);if(input.value!==text){const y=input.scrollTop;input.value=text;input.scrollTop=y}
 }
 renderBin()
}
function applyBlock(result,origin=clock.frame){
 if(!result){status('No room here · check pins or trim the block');return}
 const was=state.cues;
 if(!keepPins(was,result.out,clock.frames))return status('Pinned block protected');
 before(origin);
 state.cues=result.out;state.cover=false;state.settings.signal=0;
 guide36?.notify('block');done(result.pick,result.a);status(result.name+' · '+code(result.a,24))
}
function splitHere(){
 if(picked.track==='lines'){
  const f=clock.frame,i=levelAt(state.lines,f),l=state.lines[i];
  if(!l||f<=l.frame||f>=l.end)return status('Place the playhead inside a line');
  const ws=l.text.trim().split(/\s+/);
  if(ws.length<2)return status('This line has only one word');
  const k=ws.map((_,j)=>j).slice(1).sort((a,b)=>Math.abs(wordFrame(l,a)-f)-Math.abs(wordFrame(l,b)-f))[0];
  const at=wordFrame(l,k);
  if(at<=l.frame||at>=l.end)return status('Check word timing first');
  const rows=[{text:ws.slice(0,k).join(' ')},{text:ws.slice(k).join(' ')}];
  const split=retimeText([l],rows);if(!split)return status('Not enough time for a split');
  before();state.lines.splice(i,1,...split);done(exclusive('lines',i+1),at);return
 }
 applyBlock(splitBlock(state.cues,clock.frames,clock.frame))
}
function pinSafeClear(){
 const ids=state.cues.map((q,i)=>i).filter(i=>!state.cues[i].pin);
 const next=removeBlocks(state.cues,clock.frames,ids);
 if(next){before();state.cues=next;done(emptyPick('cues'))}
}
function pasteAt(at=clock.frame){
 if(!blockCopy.length)return status('Copy a Look first');
 applyBlock(pasteBlocks(state.cues,clock.frames,blockCopy,at))
}
function tagLooks(){
 const ids=editable(),rows=ids.map(i=>state.cues[i]);if(!rows.length)return;
 const common=rows[0].tags?.filter(t=>rows.every(q=>q.tags?.includes(t)))||[];
 const names=[...new Set(rows.map(q=>state.sections.find(p=>p.from<=q.frame&&p.to>q.frame)?.name).filter(Boolean))];
 sheet('Tags & note');body.className='arrange';hint([rows.length+' Look'+(rows.length===1?'':'s'),...names].join(' · '));
 const field=shortField('Tags',common.join(', '));field.placeholder='Comma separated';
 const note=E('textarea');note.setAttribute('aria-label','Client Note');note.placeholder='Client Note';
 note.value=rows.every(q=>q.note===rows[0].note)?rows[0].note||'':'';
 let change=false;note.oninput=()=>{change=true};body.append(note);
 const confirm=()=>{
  before();for(const q of rows){
   q.tags=[...new Set([...(q.tags||[]).filter(t=>!common.includes(t)),...tags(field.value)])];
   if(change)q.note=note.value.trim()
  }
  closeSheet();done()
 };
 actions(act('Cancel',closeSheet),act('Save',confirm,'check','primary'));field.focus()
}
function saveCustom(values=previewValues(),entry=null){
 const source=values.slice();sheet(entry?'Custom Look':'Save Look');body.className='arrange';
 const card=canvas(470,202);card.className='lookSample';scene.thumb(card,source);body.append(card);
 const input=E('input');input.type='text';input.maxLength=54;input.value=entry?.name||'Look '+(state.savedLooks.length+1);field('Name',input);
 const confirm=()=>{
  if(!input.value.trim())return;
  before();
  if(entry)entry.name=input.value.trim();else state.savedLooks.push({name:input.value.trim(),values:source});
  closeSheet();selectGroup('custom');save();rackTab('looks')
 };
 const remove=act('Remove',()=>{before();state.savedLooks=state.savedLooks.filter(x=>x!==entry);closeSheet();save()},'trash','startAction');
 actions(...(entry?[remove]:[]),act('Cancel',closeSheet),act('Save',confirm,'check','primary'));
 input.onkeydown=e=>{if(e.key==='Enter')confirm()};input.select()
}
function selectGroup(group){
 lookGroup=group;$('lookGroups').value=group;
 $('pads').hidden=group!=='original';$('otherPads').hidden=group==='original';renderBin();mark()
}
function setupBin(){
 const groups=choices($('lookGroups'),'Look Library',[['original','Originals'],['custom','Custom'],['generated','Generated']],'inline');
 groups.onchange=()=>selectGroup(groups.value);
 $('saveLook').onclick=()=>saveCustom();
 $('splitClip').onclick=splitHere;
 $('newSection').onclick=$('addSection').onclick=()=>editSection();
 $('addMarker').onclick=()=>markMoment(clock.frame);
 $('addNote').onclick=()=>editMarker(null,clock.frame,null,'note');
}
function renderBin(){
 if(lookGroup==='original'||!ready)return;
 const custom=lookGroup==='custom',host=$('otherPads');
 const set=new Map();
 for(const q of state.cues)if(q.auto&&!q.gap&&!set.has(q.values.join('.')))set.set(q.values.join('.'),{name:q.lookName||'Mix '+String(set.size+1).padStart(2,'0'),values:q.values});
 const rows=custom?state.savedLooks:[...set.values()];
 const key=JSON.stringify([artworkRevision,trackId,lookGroup,rows]);
 if(key===binStamp)return;binStamp=key;host.replaceChildren();
 if(!rows.length){
  const cell=E('div','blankPad');
  cell.append(custom?act('Save current Look',()=>saveCustom(),'add'):act('Auto Animate',()=>generate(false),'dice'));host.append(cell)
 }
 for(const q of rows){
  const b=act('',()=>dispatch(q.values),'','pad'),pic=canvas(376,162),top=E('div','patch');
  scene.thumb(pic,q.values);top.append(pic);b.append(top,E('div','bottom',q.name));
  b.look28=q;label(b,q.name+' · Drag to Looks');b.onpointerdown=e=>ui.armPad(e,q);
  b.oncontextmenu=e=>{e.preventDefault();saveCustom(q.values,custom?q:null)};
  host.append(b)
 }
}
function arrangeUI(){
 scoreUI=score({isOutput:()=>outputMode,applySectionRange,state:()=>state,canEdit:canArrange,pan:()=>holdSpace,stop:()=>stopPreview(false),snap:()=>snap,before,
  finish:()=>{flowMap(state,clock.frames);done(emptyPick('cues'))},seek:f=>{pause();choose(emptyPick('cues'));seek(f)},mark:markMoment,
  edit:(isPart,item,a,b)=>isPart?editSection(item,a,b):editMarker(item,a,b)
 },clock);
 setupBin()
 for(const host of [$('pads'),$('otherPads')]){
  const pads=()=>[...host.querySelectorAll('.pad')]
  area(host,'.pad',()=>pads().flatMap((b,i)=>b.classList.contains('picked28')?[i]:[]),rows=>pads().forEach((b,i)=>b.classList.toggle('picked28',rows.includes(i))))
  host.addEventListener('contextmenu',e=>{
   const selected=pads().filter(b=>b.classList.contains('picked28')&&b.look28)
   if(selected.length<2||!selected.includes(e.target.closest('.pad')))return
   e.stopPropagation();e.preventDefault()
   openMenu(e,selected.length+' Looks',[{name:'Copy to saved Looks',glyph:'duplicate',key:'',fn:()=>{
    before()
    for(const b of selected){const q=b.look28;state.savedLooks.push({name:q.name+' copy',values:q.values.slice()});b.classList.remove('picked28')}
    save();selectGroup('custom')
   }}])
  },true)
 }
 area($('lyricList'),'.songRow',()=>picked.track==='lines'?picked.ids:[],rows=>{
  choose({...emptyPick('lines'),ids:rows,active:rows.at(-1)??-1,anchor:rows[0]??-1})
  markRows28()
 })
}
function loopPart(part){
 stopPreview(false);
 audition={kind:'section',frame:clock.frame,range:clock.range,loop:clock.loop,playing:clock.playing};
 clock.pause();clock.loop=true;clock.range=[part.from,part.to];seek(part.from,true);
 $('previewExit').textContent=part.name+'  ×';$('previewExit').hidden=false;
 $('deck').classList.add('previewing');pressed($('loop'),true);ui.overlays();start()
}
function markMoment(frame){
 before();const m={id:uid(),frame,kind:'moment',name:'M'+String(state.markers.length+1).padStart(2,'0')};
 state.markers.push(m);state.markers.sort((a,b)=>a.frame-b.frame);save();scoreUI.paint();status('Marker · '+code(frame,24))
}
const sec=f=>+(f/24).toFixed(3);
function secondsPair(a,b){
 const x=number('Start · s',sec(a),0,clock.duration,.01),y=number('End · s',sec(b),0,clock.duration,.01);
 const both=E('div','duo');both.append(x.parentElement,y.parentElement);body.append(both);
 return ()=>[clamp(Math.round(+x.value*24),0,clock.frames-1),clamp(Math.round(+y.value*24),0,clock.frames)]
}
function shortField(labelName,value){
 const text=E('input');text.type='text';text.maxLength=120;text.value=value;field(labelName,text);return text
}
function editMarker(m,a=clock.frame,b=null,kind='moment'){
 stopPreview(false);pause();sheet('Marker');body.className='arrange';
 const choice=option('Kind',[['moment','Moment'],['note','Client Note']],(m?.kind??kind)==='note'?1:0);
 const name=shortField('Label',m?.name||'');
 const bounds=secondsPair(m?.frame??a,m?.end??b??m?.frame??a);
 const note=E('textarea');note.setAttribute('aria-label','Details');note.placeholder='Details';note.value=m?.note||'';note.rows=3;body.append(note);
 const saveMarker=()=>{
  const [start,end]=bounds();
  const item={id:m?.id||uid(),frame:start,kind:choice.value,name:name.value.trim()||(choice.value==='note'?'Note':'Moment'),note:note.value};
  if(end>start)item.end=end;
  before();state.markers=state.markers.filter(x=>x!==m).concat(item).sort((x,y)=>x.frame-y.frame);closeSheet();done(emptyPick('cues'))
 };
 actions(...(m?[act('Remove',()=>{before();state.markers=state.markers.filter(x=>x!==m);closeSheet();done(emptyPick('cues'))},'trash','startAction')]:[]),
  act('Cancel',closeSheet),act('Save',saveMarker,'check','primary'));
 name.onkeydown=e=>{if(e.key==='Enter')saveMarker()};name.select()
}
function editSection(p=null,a,b){
 stopPreview(false);pause();
 const range=p?[p.from,p.to]:a!=null?[a,b??state.sections.find(x=>x.from>a)?.from??clock.frames]:
   bounds(state,picked,clock.frames)||state.range||[clock.frame,state.sections.find(x=>x.from>clock.frame)?.from??clock.frames];
 sheet(p?'Edit section':'New Section');body.className='arrange';
 const type=option('Section',types,Math.max(0,types.indexOf(p?.type||'Verse')));type.classList.add('many');
 const name=shortField('Name',p?.name||'Verse');
 const span=secondsPair(...range);
 const labels=shortField('Tags',(p?.tags||[]).join(', '));labels.placeholder='Comma separated';
 const chips=E('div','tagChips');
 for(const t of ['Slow','Fast','Sparse','No lyrics','Heavy Texture','Approved']){
  const b=act(t,()=>{const list=tags(labels.value);labels.value=(list.includes(t)?list.filter(k=>k!==t):[...list,t]).join(', ');refresh()});
  chips.append(b)
 }
 function refresh(){for(const b of chips.children)pressed(b,tags(labels.value).includes(b.textContent))}
 labels.oninput=refresh;refresh();body.append(chips);
 const mode=option('Chorus behavior',[['repeat','Repeat'],['variation','Variation'],['independent','Independent']],1);
 const chorusHelp=E('p','detailLine');body.append(chorusHelp);
 const setMode=()=>{
  mode.parentElement.hidden=type.value!=='Chorus';chorusHelp.hidden=type.value!=='Chorus';
  chorusHelp.textContent=mode.value==='repeat'?'Generate to copy the first chorus and scale its cuts to this section.':mode.value==='variation'?'Auto uses the first chorus settings with new imagery.':'Auto uses this chorus’s own settings.'
 };
 mode.onchange=setMode;
 if(p?.mode)mode.value=p.mode;setMode();
 type.onchange=()=>{name.value=type.value==='Custom'?'':type.value;mode.value=type.value==='Chorus'?'variation':'independent';setMode();if(!name.value)name.focus()};
 const note=E('div','detailLine',p?.review?'Check this estimated boundary. Saving confirms it.':'Use a Look name as a tag to direct Auto Animate.');
 body.append(note);
 const commit=(auto=false)=>{
  const [from,to]=span(),title=name.value.replace(/[[\]|\r\n]/g,'').trim()||type.value;
  if(to<=from){note.textContent='End must follow start.';return}
  const part=p?structuredClone(p):newPart(state,title,from,to);
  if(type.value!==p?.type)part.settings=structuredClone(behavior(type.value,state.recipe));
  if(type.value!==p?.type)delete part.inherit;
  Object.assign(part,{name:title,type:type.value,mode:type.value==='Chorus'?mode.value:'independent',tags:tags(labels.value),manual:true,review:false,from,to});
  before();
  if(p){
   const prev=state.sections[state.sections.indexOf(p)-1],next=state.sections[state.sections.indexOf(p)+1];
   if(prev?.to===p.from&&prev.from<from)prev.to=from;
   if(next?.from===p.to&&next.to>to)next.from=to
  }
  setPart(state,part);closeSheet();done(emptyPick('cues'));
  if(auto)generate(false,part)
 };
 const remove=()=>{before();mergePart(state,p);closeSheet();done(emptyPick('cues'))};
 actions(...(p?[act('Merge',remove,'trash','startAction'),act('Loop',()=>{closeSheet();loopPart(p)},'loop'),act('Duplicate',()=>duplicatePart(p),'duplicate')]:[]),act('Behavior',()=>commit(true),'dice'),act('Save',()=>commit(),'check','primary'));
 name.onkeydown=e=>{if(e.key==='Enter')commit()}
}
function duplicatePart(src){
 sheet('Duplicate section');body.className='arrange';
 const len=src.to-src.from;
 const name=shortField('Name',src.name+' copy'),start=number('Destination · seconds',sec(src.to),0,clock.duration,.01);
 const info=E('p','detailLine','Copies lyrics and Looks into open time. Your recording stays fixed.');body.append(info);
 const copy=()=>{
  const a=Math.round(+start.value*24),b=a+len;
  const failure=()=>{info.classList.add('warn');info.textContent='Choose an open interval long enough for the section.'};
  if(a<0||b>clock.frames||state.sections.some(p=>p.from<b&&p.to>a)||intervals(state.cues,clock.frames).some(x=>!x.q.gap&&x.a<b&&x.b>a))return failure();
  const target={...structuredClone(src),name:name.value.trim()||src.name,id:uid(),from:a,to:b};
  const trial=structuredClone(state);
  if(!copySection(trial,clock.frames,src,target,true))return failure();
  before();state.lines=trial.lines;state.cues=trial.cues;setPart(state,target);closeSheet();done(emptyPick('cues'),a)
 };
 actions(act('Cancel',closeSheet),act('Duplicate',copy,'duplicate','primary'))
}

function timingLink(){
 const q=selectedCue();if(!q||q.pin||q.gap)return status('Select an unlocked Look');
 pause();sheet('Timing Link');body.className='arrange';
 const old=q.link;
 const kind=option('Follow',[['time','Time'],['section','Section'],['line','Lyric'],['word','Word'],['beat','Beat'],['marker','Marker']]);
 kind.classList.add('many');
 const alignment=option('Link Block Timing',[['start','Start'],['center','Center'],['end','End']]);
 alignment.value=old?.align||'start';
 const time=number('Time · seconds',sec(old?.at??clock.frame),0,clock.duration,.01);
 const list=E('div','targetList'),feedback=E('p','detailLine');body.append(list,feedback);
 kind.value=old?.kind||'time';
 let chosen;
 const update=()=>{
  const f=kind.value==='time'?Math.round(+time.value*24):chosen?.at;
  feedback.textContent=f==null?'No available target here.':code(f,24)+' · Block starts '+code(Math.max(0,f-advance(q,alignment.value)),24)
 };
 const draw=()=>{
  list.replaceChildren();chosen=null;
  const k=kind.value;time.parentElement.hidden=k!=='time';list.hidden=k==='time';
  const items=[];
  if(k==='beat')for(const [j,f] of (clock.beats||[]).entries())items.push({name:'Beat '+(j+1),at:f});
  if(k==='marker')for(const m of state.markers)items.push({name:m.name,id:m.id,at:m.frame});
  if(k==='section')for(const p of state.sections)items.push({name:p.name,id:p.id,at:p.from});
  if(k==='line'||k==='word')for(const l of state.lines){
   if(k==='line')items.push({name:l.text,id:l.id,at:l.frame});
   else l.text.trim().split(/\s+/).forEach((name,word)=>items.push({name,id:l.id,word,at:wordFrame(l,word)}))
  }
  const near=old?.kind===k?targetFrame(state,old)??clock.frame:clock.frame;
  chosen=items.reduce((best,x)=>!best||Math.abs(x.at-near)<Math.abs(best.at-near)?x:best,null);
  for(const x of items){
   const btn=act('',()=>{const prev=list.querySelector('[aria-pressed=true]');if(prev)pressed(prev,false);chosen=x;pressed(btn,true);update()});
   btn.append(E('small','mono',code(x.at,24)),E('span','',x.name));
   pressed(btn,chosen===x);list.append(btn)
  }
  const active=list.querySelector('[aria-pressed=true]');
  if(active)list.scrollTop=active.offsetTop-list.clientHeight/2+14;
  update()
 };
 kind.onchange=draw;alignment.onchange=update;time.oninput=update;
 const apply=()=>{
  if(kind.value!=='time'&&!chosen)return;
  const link={kind:kind.value,align:alignment.value};
  if(link.kind==='time')link.at=Math.round(+time.value*24);
  else if(link.kind==='beat')link.at=chosen.at;
  else{link.id=chosen.id;if(link.kind==='word')link.word=chosen.word}
  const trial={...state,cues:structuredClone(state.cues)},item=trial.cues[selected];item.link=link;
  followLinks(trial,clock.frames);
  if(link.issue){feedback.classList.add('warn');feedback.textContent='No room for this timing. Move the Look closer or shorten its transition.';return}
  before();state.cues=trial.cues;closeSheet();
  const i=levelAt(state.cues,targetFrame(state,link)-advance(q,link.align));done(exclusive('cues',i),state.cues[i].frame)
 };
 actions(...(old?[act('Unlink',()=>{before();delete q.link;closeSheet();done()},'detach','startAction')]:[]),act('Cancel',closeSheet),act('Link',apply,'chain','primary'));draw()
}


function generate(showRange=false,part=null){
 stopPreview();
 const recipe=structuredClone(part?.settings||state.recipe);
 if(!showRange)guide36?.notify('autoOpen')
 sheet(showRange?'Loop & sections':part?part.name+' · Behavior':'Auto Animate');body.className='arrange generator';
 const selection=bounds(state,picked,clock.frames)||state.range;
 const [lo,hi]=part?[part.from,part.to]:state.range||[0,clock.frames];
 const open=intervals(state.cues,clock.frames).some(x=>x.q.gap&&x.a<hi&&x.b>lo);
 const mode=option('Edit',[['fill','Fill Gaps'],['regenerate','Regenerate'],['selection','Selection']],open?0:1);
 mode.block(2,!selection||!!part);mode.parentElement.hidden=showRange;
 const message=E('p','detailLine');message.hidden=showRange;body.append(message);
 const x=number('In · seconds',+(lo/24).toFixed(3),0,clock.duration,.01),y=number('Out · seconds',+(hi/24).toFixed(3),0,clock.duration,.01);
 const limits=E('div','dimensions');limits.append(x.parentElement,y.parentElement);body.append(limits);
 const names=['Custom','Intro','Verse','Pre-chorus','Chorus','Bridge','Instrumental','Outro',...(showRange?['Remove']:[])],selectRule=option(showRange?'Section preset':'Starting behavior',names,0);
 selectRule.classList.add('many');
 const setMode=()=>{
  const sel=mode.value==='selection';
  const [a,b]=sel?selection:[lo,hi];
  x.value=sec(a);y.value=sec(b);x.disabled=y.disabled=sel||!!part;
  message.textContent=mode.value==='fill'?'Only open time changes. Placed Looks stay exactly where you put them.':sel?'Rebuild the selection. Pins and timing links stay fixed.':'Replace unlocked Looks in this range. Pins and timing links stay fixed.';
 };
 mode.onchange=setMode;setMode();
 const knobs=E('div');body.append(knobs);
 const range=()=>{const a=clamp(Math.round(+x.value*24),0,clock.frames-1),b=clamp(Math.round(+y.value*24),a+1,clock.frames);return [a,b]};
 function dials(){
  knobs.replaceChildren();if(showRange)return;const duo=E('div','duo');knobs.append(duo);
  const rows=[['pace','Change Every',.5,22,.25,' s'],['changes','Pieces',1,6,1,''],['cover','Cover Chance',0,100,1,'%'],['cliffs','Cliffs Chance',0,100,1,'%'],['cool','Repeat After',0,45,1,' s'],['mix','Texture',0,150,1,'%']];
  const noop=()=>{};
  for(const [key,title,a,b,step,unit] of rows)slider(duo,title,a,b,step,recipe[key],v=>recipe[key]=v,baseline[key],unit,noop,noop);
  const block=E('div','recipeCut'),head=E('div','toolRow'),current=E('span','',techniques[recipe.cut]);
  head.append(E('b','','Transition'),current);
  const sel=choices(E('div'),'Transition',cuts,'tiles');sel.value=recipe.cut;
  block.append(head,sel);knobs.prepend(block);
  const foot=E('div');block.append(foot);
  const span=slider(foot,'Duration',2,Math.max(2,clock.frames),1,recipe.span,x=>recipe.span=x,baseline.span,' f',noop,noop);
  const autoStroke=durationRack(foot,recipe);
  const showCut=()=>{autoStroke.draw([recipe]);current.textContent=titleOf(recipe.cut);suspend(span,recipe.cut==='cut');mark()};
  sel.onchange=()=>{recipe.cut=sel.value;showCut()};showCut();
  const n=E('input');Object.assign(n,{type:'number',value:recipe.seed,min:0,max:999999,step:1});field('Seed',n,knobs);n.oninput=()=>recipe.seed=+n.value;
  const details=E('div','duo weights');knobs.append(E('hr'),E('b','','Image Weights'),details);
  album.looks.slice(0,5).forEach((v,i)=>slider(details,v.name,0,100,1,Math.round(recipe.weights[i]*50),x=>recipe.weights[i]=x/50,50,'',noop,noop))
 }
 dials();selectRule.onchange=()=>{Object.assign(recipe,behavior(selectRule.value,recipe));dials()};
 if(showRange)hint('Shift-drag the ruler to set this range. Auto generates looks for the section.');
 const apply=run=>{
  const [a,b]=range();before();
  if(showRange){
   state.range=a||b<clock.frames?[a,b]:null;
   if(selectRule.selectedIndex){
    const target={...state,recipe};chooseSection(target,a,b,selectRule.value);state.sections=target.sections
   }
   commitRange()
  }else if(part){
   part.settings=recipe;delete part.inherit
  }else{
   // A global dial edits that property alone across the score, leaving other
   // section differences intact. A named starting behavior replaces the recipe.
   const keys=Object.keys(recipe).filter(k=>selectRule.selectedIndex||JSON.stringify(state.recipe[k])!==JSON.stringify(recipe[k]));
   for(const p of state.sections){
    if(p.to<=a||p.from>=b||p.inherit||p.from<a||p.to>b||mode.value==='selection')continue;
    for(const k of keys)p.settings[k]=structuredClone(recipe[k])
   }
   state.recipe=recipe
  }
  if(run){
   const only=mode.value==='selection'&&picked.track==='cues'&&picked.ids.length?new Set(picked.ids):null;
   const config={...state,recipe,only,lookNames:[...album.looks,...state.savedLooks],override:!!part||selectRule.selectedIndex>0||mode.value==='selection'};
   const next=sequence(config,clock,a,b,mode.value);
   if(next===state.cues){status('No editable time in this range')}
   if(next!==state.cues)guide36?.notify('generated')
   state.cues=next;live=null;picked=emptyPick();if(next.some(q=>q.auto)){state.cover=false;state.settings.signal=0}
  }
  closeSheet();done(run?emptyPick():picked,run||showRange?a:undefined)
 };
 if(showRange)actions(act('Clear Loop',()=>{before();state.range=null;commitRange();save();closeSheet()}),act('Apply',()=>apply(false),null,'primary'));
 else actions(act('Save Settings',()=>apply(false)),act('Generate',()=>apply(true),'dice','primary'))
}
// UI and delivery workflow
const viewStateFor=id=>resolved(state,id,clock.frames);
const boardSignature=()=>{const d=state.delivery,p=d.profiles[d.other];return [d.other,p.width,p.height].join('/')};
const titleFor=id=>outputs[id].short;
function focusSide(right){
 if(view!=='both'||!ready)return;
 const id=right?state.delivery.other:'youtube';if(state.delivery.focus===id)return;
 if(audition?.kind==='output')stopPreview(false);
 hidePalette();lettering?.clear();state.delivery.focus=id;updateBoards();sync();
 if(outputMode)outputPanel()
}
function updateBoards(){
 const d=state.delivery,p=d.profiles[d.other],name=outputs[d.other],format=$('formats');
 const a=p.width/p.height,root=$('screens');
 root.style.setProperty('--aspect',a);root.style.setProperty('--sum',a+16/9);
 $('frame').dataset.native=profile(state,'youtube').width;$('portrait').dataset.native=p.width;$('portrait').dataset.format=d.other;
 format.querySelector('[data-view=tall] span').textContent=name.short;
 label(format.querySelector('[data-view=tall]'),name.name+' · '+p.width+' × '+p.height);
 root.dataset.focus=activeId()==='youtube'?'wide':'tall';
 if(scene&&wideOutput&&boardKey!==boardSignature()){viewport?.clear();buildOutputs(true)}
 if(ready){readout();syncScope();refreshLinks();guides?.refresh();viewport?.remeasure()}
}
function activate(id){
 const left=outputMode?viewport?.beforePreview():null
 const d=state.delivery;if(id!=='youtube')d.other=id;d.focus=id;
 setView(view==='both'?'both':id==='youtube'?'wide':'tall');
 if(outputMode)viewport?.preview(left)
 save();sync();mark()
}
function chain(k,name,frame=false){
 const b=E('button','linkControl');b.type='button';b.dataset.property=k;b.dataset.name=name;
 if(frame)b.dataset.framing='true';
 b.onclick=e=>{
  e.preventDefault();e.stopPropagation();before();
  const id=activeId(),d=state.delivery,p=profile(state,id);
  if(frame){
   detach(state,id)
   if(p.frame[k]===null)p.frame[k]=d.shared[k];
   else{if(!ids.some(t=>profile(state,t).frame[k]==null))d.shared[k]=p.frame[k];p.frame[k]=null}
  }else{
   if(k.startsWith('axis')&&!Object.hasOwn(p.own,k)){
    const match=axesAt(state.settings).find(a=>axisKey(state.settings.face,a[0])===k)
    if(match)state.settings[k]=match[5]
   }
   linkProperty(state,id,k)
  }
  const linked=frame?p.frame[k]===null:!Object.hasOwn(p.own,k);
  save();sync();if(frame)outputPanel();
  status(name+' · '+(linked?'Linked':titleFor(id)+' only'))
 };
 return b
}
function refreshLinks(){
 const id=activeId(),p=profile(state,id);
 for(const b of all('button.linkControl')){
  const k=b.dataset.property,linked=b.dataset.framing?p.frame[k]===null:!Object.hasOwn(p.own,k);
  const stamp=id+'-'+linked;
  if(b.dataset.mode===stamp)continue;
  b.dataset.mode=stamp;icon(b,linked?'chain':'detach');pressed(b,linked);
  label(b,(linked?'Unlink ':'Relink ')+b.dataset.name+' · '+(linked?'Edit only '+titleFor(id):'Inherit the shared value'))
 }
}
function controlButton(glyph,title,fn,style=''){
 const b=act('',fn,glyph,style);label(b,title);return b
}
function bindOutputs(){
 const bar=$('qualityBar'),levels=['auto','full','medium','low'];
 for(const [i,name] of ['Auto','Full','Med','Lite'].entries()){
  const b=act(name,()=>{
   const pref=levels[i];put('quality',pref);
   detail=false;deviceLevel=[1,0,1,3][i];buildOutputs();updateDetail();
   for(const n of bar.children)pressed(n,n===b)
  });
  b.dataset.quality=levels[i];pressed(b,storage('quality','auto')===levels[i]);
  label(b,i===0?'Auto · Prepare upcoming artwork while keeping preview size steady':(['Adaptive','Full','Medium','Light'][i])+' preview · Viewer only');bar.append(b)
 }
 // Car drags move the car. In Outputs, drag elsewhere to reframe.
 // Space and middle mouse are always reserved for inspecting the viewport.
 for(const holder of [$('frame'),$('portrait')]){
  const secondary=holder===$('portrait');let drag=null,swallow=false;
  function startDrag(e){
   swallow=false;
   if(!ready||e.button||holdSpace||e.pointerType==='touch'&&viewport?.zoomed()||exporting||take||$('stage').matches('.immersive,.lens,.panning')||e.target.closest('button,input'))return;
   const r=holder.getBoundingClientRect(),s=viewState(secondary).settings,a=s.board;
   const {z,dx,dy,ox,oy}=framing(s,a.tall);
   const x=((e.clientX-r.left)*a.width/r.width+a.x-dx)/z-ox,y=((e.clientY-r.top)*a.height/r.height+a.y-dy)/z-oy;
   const car=state.edition==null&&!s.signal&&!state.cover&&scene.actor(x,y,s)==='car';
   const art=outputMode&&!car;
   if(!art&&!car)return;
   focusSide(secondary);
   const id=activeId(),k=art?localFrame(state,id,'Zoom')/100:z;
   if(art&&k<=1)return;
   drag={id,art,x:e.clientX,y:e.clientY,u:art?localFrame(state,id,'X'):s.carX,v:art?localFrame(state,id,'Y'):s.carY,
    mx:art?200/(r.width*(k-1)):a.width/r.width/k,my:art?200/(r.height*(k-1)):a.height/r.height/k,ptr:e.pointerId,moved:false};
  }
  holder.addEventListener('pointerdown',startDrag);
  holder.addEventListener('pointermove',e=>{
   if(!drag||drag.ptr!==e.pointerId||!e.buttons)return;
   const {x,y,id,art,u,v,mx,my}=drag,delta=e.clientX-x,dy=e.clientY-y;
   if(!drag.moved){
    if(Math.hypot(delta,dy)<4)return;
    before();drag.moved=true;holder.setPointerCapture(e.pointerId);
    if(!art&&id!=='youtube'){
     const p=profile(state,id);p.own.carX=u;p.own.carY=v
    }
   }
   const snapValue=(n,min,max)=>clamp(snap&&!e.altKey&&Math.abs(n)<3?0:Math.round(n),min,max);
   if(art){
    setFrame(state,id,'X',guides.align(id,'X',u+delta*mx,Math.min(5,Math.abs(mx)*5),e.altKey||e.shiftKey));setFrame(state,id,'Y',guides.align(id,'Y',v+dy*my,Math.min(5,Math.abs(my)*5),e.altKey||e.shiftKey));
    refreshFrameDials()
   }else{
    const s=actorSettings(state,id);s.carX=snapValue(u+delta*mx,-350,350);s.carY=snapValue(v+dy*my,-140,65);refreshPalette()
   }
   e.preventDefault();e.stopPropagation();mark()
  },true);
  const end=e=>{
   if(!drag||e.pointerId!==drag.ptr)return;
   const d=drag;drag=null;
   if(d.moved){swallow=true;save();sync();if(!d.art)openPalette('car',e)}
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture'])holder.addEventListener(event,end);
  holder.addEventListener('click',e=>{
   if(swallow){
    swallow=false;e.stopImmediatePropagation();e.preventDefault();
   }
  },true)
 }
}
function refreshFrameDials(){
 for(const el of dock.querySelectorAll('input[data-axis]')){
  el.value=localFrame(state,activeId(),el.dataset.axis);el.refreshValue()
 }
}
const cardImages=new Map();
const thumbnailStamp=new Map();
function cardBank(parent,mode,chosen,select){
 const host=E('div','artboards '+mode),cardList=new Map();parent.append(host);
 
 for(const id of ids){
  const p=profile(state,id),item=outputs[id],card=act('',()=>select(id),null,'artboard');
  card.dataset.board=id;card.setAttribute('aria-label',item.name+' · '+p.width+' × '+p.height);
  const view=E('div','boardImage'),c=cardImages.get(id)||canvas(1,1);
  view.style.setProperty('--ratio',p.width/p.height);cardImages.set(id,c);view.append(c);
  card.append(view,E('span','boardName',item.short));cardList.set(id,{card,c,key:''});host.append(card)
 }
 function indicate(){
  for(const [id,{card}] of cardList){
   pressed(card,chosen().includes(id));
   const master=id===coverId(state)
   card.classList.toggle('albumMaster',master)
   if(master)card.setAttribute('aria-description','Album Cover')
   else card.removeAttribute('aria-description')
   const flags=mode==='choose'&&deliveryJobs().includes(id)?flags28(id):[],issue=flags.find(f=>f.block)||flags[0]
   const lamp=card.parentElement.querySelector(':scope > .flag28')
   if(lamp){lamp.hidden=!issue;lamp.classList.toggle('error28',!!issue?.block);if(issue)label(lamp,issue.text)}
   card.classList.toggle('warning',false);
   const p=profile(state,id);
   label(card,'Edit '+outputs[id].name+' · '+p.width+' × '+p.height+(master?' · Album cover':'')+(issue?' · '+issue.text:''))
  }
 }
 indicate();
 let index=0,last=-Infinity,cache=new Map(),lastPaint=-Infinity;
 const blit=(c,source)=>{
  if(c.width!==source.width||c.height!==source.height){c.width=source.width;c.height=source.height}
  c.getContext('2d').drawImage(source,0,0)
 };
 function paint(frame,one=null){
  if(!host.isConnected||!ready||!outputMode)return;
  // Update visible outputs directly from their finished frame. Other
  // thumbnails share two small CPU renderers and refresh in rotation.
  for(const [id,{c}] of cardList){
   if(state.coverFrame==null&&!one&&!exporting&&(id==='youtube'?view!=='tall':id===state.delivery.other&&view!=='wide')&&(!clock.playing||performance.now()-lastPaint>110)){
    const source=$(id==='youtube'?'art':'vertical');
    const scale=Math.min(142/source.width,220/source.height);
    const w=Math.max(1,Math.round(source.width*scale)),h=Math.max(1,Math.round(source.height*scale));
    if(c.width!==w||c.height!==h){c.width=w;c.height=h}
    c.getContext('2d').drawImage(source,0,0,w,h);thumbnailStamp.delete(id)
   }
  }
  if(!one&&performance.now()-lastPaint>110)lastPaint=performance.now();
  if(!one&&state.coverFrame!=null&&clock.playing)return;
  if(!one&&(performance.now()-last<430||exporting||!clock.playing))return;
  last=performance.now();
  const list=[one||ids[index++%ids.length]];
  for(const id of list){
   if(state.coverFrame==null&&(id==='youtube'?view!=='tall':id===state.delivery.other&&view!=='wide'))continue;
   const cfg=viewStateFor(id),a=cfg.settings.board;
   const at=state.coverFrame??clamp(frame,a.start,Math.max(a.start,Math.min(a.start+a.count,clock.frames)-1));
   // Keep a finished miniature between layout changes. Its render depends
   // on the visible cue, wording and resolved settings, never queue state.
   const idx=levelAt(state.cues,at),ln=levelAt(state.lines,at);
   const stamp=JSON.stringify([artworkRevision,trackId,state.name,state.artist,at,cfg.settings,state.cover,state.cues[idx-1],state.cues[idx],state.cues[idx+1],state.lines[ln],live?.values]);
   if((one||state.coverFrame!=null)&&thumbnailStamp.get(id)===stamp)continue;
   const aspect=a.width/a.height,w=Math.max(1,Math.round(Math.min(134,134*aspect))),h=Math.max(1,Math.round(Math.min(134,134/aspect)));
   const key=(a.tall?'vertical':'wide')+!!scene.botanical;
   let item=cache.get(key);
   if(!item||item.canvas.width!==w||item.canvas.height!==h){
    item?.release();const c=canvas(w,h);
    item=output(c,scene,a.tall,true);cache.set(key,item)
   }
   cfg.thumbnail=true;
   item.draw(at,cfg,clock,live?.values);blit(cardList.get(id).c,item.canvas);thumbnailStamp.set(id,stamp)
  }
 }
 drawingCards=paint;
 // Reuse existing pictures on every redraw. Spread new work across
 // idle slots so clicking a different card never blocks on all seven.
 const pending=ids.slice().sort((a,b)=>cardList.get(a).c.width-cardList.get(b).c.width);
 const schedule=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:140}):setTimeout(fn,36);
 function next(){
  if(!host.isConnected||drawingCards!==paint||exporting||!outputMode||document.body.classList.contains('hideSide'))return;
  if(window.recordsBridge){resumeCards=()=>schedule(next);return}
  if(pending.length)paint(clock.frame,pending.shift());
  if(pending.length)schedule(next)
 }
 mark();requestAnimationFrame(()=>schedule(next));
 return {indicate,paint}
}
// The editor, output inspector and export review share one project and clock.
let outputMode=false,dockSync=null,rangeUI=null,outputScroll=0;
const dock=$('outputDock');
const getQueue=()=>state.delivery.queue;
const deliveryJobs=()=>getQueue().length?getQueue().slice():paired([activeId()]);
function queueUI(){
 const n=getQueue().length;
 $('exportCount').textContent=n||deliveryJobs().length;
 label($('exportOpen'),n?'Export '+n+' selected files':'Export '+outputs[activeId()].name+(outputs[activeId()].apple?' pair':''));
 const num=$('selectedCount');if(num)num.textContent=n?n+' selected':outputs[activeId()].apple?'Current pair':'Current output';
 for(const box of dock.querySelectorAll('[data-queue]')){
  const id=box.dataset.queue,on=getQueue().includes(id);
  box.setAttribute('aria-checked',on);
  box.setAttribute('aria-label','Include '+outputs[id].name+' in export')
 }
 packageStatus28()
}
function setQueue(list){
 before();state.delivery.queue=paired(list);save();queueUI();dockSync?.()
}
function toggleQueue(id){
 const list=getQueue();
 setQueue(list.includes(id)?list.filter(v=>v!==id&&!(outputs[id].apple&&outputs[v].apple)):[...list,id])
}
function syncScope(){
 const id=activeId(),p=profile(state,id);
 $('screens').dataset.focus=id==='youtube'?'wide':'tall';
 for(const [sel,k] of [['frame','youtube'],['portrait',state.delivery.other]]){
  const t=$(sel).querySelector('.boardTitle'),q=profile(state,k);
  t.firstElementChild.lastChild.textContent=titleFor(k);
  t.lastElementChild.textContent=q.width+' × '+q.height;
  const glyph=q.width===q.height?'square':q.width<q.height?'tall':'wide';
  if(t.dataset.glyph!==glyph){icon(t.firstElementChild,glyph);t.dataset.glyph=glyph}
 }
 const local=frameKeys.some(k=>p.frame[k]!=null),linked=frameKeys.some(k=>p.frame[k]==null);
 const scope=$('scopeName');scope.textContent=follows(state,id)?'Framing · Follows album cover':!local?'Linked framing':linked?'Mixed links · '+titleFor(id):'Framing · '+titleFor(id)+' only';
 icon(scope,local?'detach':'chain');
 const right=$('formats').querySelector('[data-view=tall]'),q=profile(state,state.delivery.other);
 icon(right,q.width===q.height?'square':q.width>q.height?'wide':'tall');
 queueUI();rangeUI?.refresh()
}
const modeScroll={compose:0,outputs:0};
function workspace(show,forceOpen=true){
 finishRail()
 if(take||exporting||!ready)return;
 const main=document.querySelector('main'),rack=document.querySelector('.rack');
 const mobile=matchMedia('(max-width:780px)').matches,wasHidden=document.body.classList.contains('hideSide');
 const changed=show!==outputMode;
 const key=document.querySelector('[data-tab][aria-selected=true]')?.dataset.tab;
 if(forceOpen){document.body.classList.remove('hideSide');pressed($('sideToggle'),false)}
 if(show!==outputMode){
  if(rangeUI?.active())rangeUI.cancel();
  if(audition?.kind==='output')stopPreview();
  if(!restoringDesk){
   if(outputMode)outputScroll=dock.scrollTop;
   else if(key&&rack.clientWidth)offsets.set(key,rack.scrollTop);
   if(mobile&&!wasHidden)modeScroll[outputMode?'outputs':'compose']=main.scrollTop
  }
  if(show)flowPanel?.leave()
  outputMode=show;closeMenu();hidePalette();lettering?.clear();
  document.body.classList.toggle('delivering',show);scoreUI?.paint()
  $('composeTools').hidden=show;dock.hidden=!show;
  pressed($('compose'),!show);pressed($('outputs'),show);
  if(show){if(!restoringDesk)viewport?.preview();outputPanel();$('tip').hidden=true}
  else{drawingCards=null;dockSync=null;dock.replaceChildren();rack.scrollTop=offsets.get(key)||0}
  syncScope();sync();mark();ui?.overlays()
 }
 if(forceOpen&&mobile&&(changed||wasHidden)){
  const edge=$('stage').offsetHeight;
  main.scrollTop=Math.max(modeScroll[show?'outputs':'compose'],Math.min(edge,edge+150-main.clientHeight))
 }
}
function switchOutput(id){
 if(take||exporting)return;
 if(audition?.kind==='output')stopPreview();
 if(activeId()!==id)activate(id);else viewport.preview();
 if(!outputMode)workspace(true);else{if(document.body.classList.contains('hideSide'))workspace(true);syncScope();outputPanel()}
}
function setTrim(id,start,count,full=false){
 trim(state,id,clock.frames,start,count,full);
 if(activeId()===id)dockSync?.();rangeUI?.refresh();mark()
}
function restoreTrim(id,values){
 const p=profile(state,id);Object.assign(p,values);
 if(outputs[id].apple)Object.assign(profile(state,id==='apple34'?'apple11':'apple34'),values)
}
function readTrim(id){
 const {start,count,full,manualRange}=profile(state,id);return {start,count,full,manualRange}
}
const stopDelivery=()=>{if(audition?.kind==='output')stopPreview()};
function editTrim(id,start,count,full=false){
 stopDelivery();before();setTrim(id,start,count,full);save()
}
function markOutput(key,f=clock.frame,id=activeId()){
 const {a,b,min,max,loop}=limits(state,id,clock.frames);
 if(key==='i'){
  const start=clamp(f,0,clock.frames-1);
  editTrim(id,start,clamp(b-start,min,max))
 }else{
  const end=clamp(f+1,min,Math.max(min,clock.frames)),start=clamp(a,Math.max(0,end-max),end-min);
  editTrim(id,start,end-start)
 }
}
function useInterval(id){
 const region=bounds(state,picked,clock.frames)||state.range;if(!region)return;
 editTrim(id,region[0],region[1]-region[0])
}
function resetFrame(id){
 before();const p=profile(state,id);p.follow=false;
 for(const k of frameKeys)p.frame[k]=k==='Zoom'?100:0;
 save();syncScope();if(outputMode)outputPanel()
}
function resetOutput(id){
 before();stopDelivery();const other={settings:structuredClone(album.settings)};
 prepare(other,clock.frames,{});state.delivery.profiles[id]=profile(other,id);
 if(outputs[id].apple)restoreTrim(id,readTrim(id));
 updateBoards();save();sync();if(outputMode)outputPanel()
}
function boardMenu(e,id){
 e.preventDefault();e.stopPropagation();
 const yes=getQueue().includes(id),both=!!outputs[id].apple;
 const item=(name,glyph,fn,off=false,key='')=>({name,glyph,fn,off,key});
 openMenu(e,outputs[id].name,[
  item(id===coverId(state)?'Album Cover':'Set as Album Cover','sleeveStar',()=>{
   before();designate(state,id);save();queuePreview();if(outputMode)outputPanel()
   status(outputs[id].name+' · Album cover')
  },id===coverId(state)),
  ...(id!==coverId(state)?[item(follows(state,id)?'Use independent framing':'Follow album framing','chain',()=>{
    before()
    if(follows(state,id))detach(state,id)
    else profile(state,id).follow=true
    save();syncScope();outputPanel()
  })]:[]),
  ...(id===coverId(state)?[
   item('Set Current Frame as Cover','sleeveStar',()=>{before();state.coverFrame=clock.frame;save();queuePreview();outputPanel();status('Cover still saved')}),
   item('Reset Cover Frame','reset',()=>{before();delete state.coverFrame;save();queuePreview();outputPanel()},state.coverFrame==null),
   item('Export Cover PNG','upload',async()=>{
    const src=state
    let c
    try{
     if(src.settings.fills)await scene.photos.detail(src.settings.fills,3)
     if(src!==state)return
     c=previewData(src,clock.frames,clock.cover,2048)
    }catch(e){warn(e);return}finally{scene.photos.release()}
    if(!c)return issue('Cover unavailable')
    c.toBlob(blob=>blob?download(blob,titleHere()+' - Cover.png'):issue('Could not encode cover'),'image/png')
   })]:[]),
  item(yes?'Remove from export':'Include in export',yes?'minus':'check',()=>toggleQueue(id),false,both?'Pair':''),
  item('Export this '+(both?'pair':'output'),'upload',()=>exportPanel(paired([id]))),
  null,item('Play Range','audition',()=>{if(id!==activeId())switchOutput(id);auditionOutput(id)},false,'⇧ A'),
  item('Use Selection','region',()=>useInterval(id),!state.range&&!picked.ids.length),
  item('Start at Playhead','markIn',()=>editTrim(id,clock.frame,timeRange(profile(state,id),clock.frames)[1])),
  null,...['Framing','Timing','Content'].map(k=>item('Copy '+k.toLowerCase()+' to selected','copy',()=>copy28(id,k),!getQueue().some(n=>n!==id))),
  item('Show me · '+(id==='canvas'?'Canvas':'Framing'),'tour',()=>{switchOutput(id);guide36.start(id==='canvas'?'canvas':'frame')}),
  null,item('Reset Frame','crop',()=>resetFrame(id)),item('Reset Output','reset',()=>resetOutput(id))
 ])
}
function rangeMenu(e){
 const rect=$('timeline').getBoundingClientRect(),f=clamp(Math.round((e.clientX-rect.left)*clock.frames/rect.width),0,clock.frames-1);
 const id=activeId();
 openMenu(e,outputs[id].name,[
  {name:'Set in Here',glyph:'markIn',key:'I',fn:()=>markOutput('i',f)},
  {name:'Set Out Here',glyph:'markOut',key:'O',fn:()=>markOutput('o',f)},
  {name:'Play Range',glyph:'audition',key:'⇧ A',fn:()=>auditionOutput(id)},
  {name:'Use Selection',glyph:'region',key:'',fn:()=>useInterval(id),off:!state.range&&!picked.ids.length},
  {name:outputs[id].min?'Reset loop':'Full Song',glyph:'reset',key:'',fn:()=>editTrim(id,0,outputs[id].min?192:clock.frames,true)}
 ])
}
let lastBoard28=null;
function outputPanel(){
 if(!ready||take||exporting)return;
 if(!outputMode){workspace(true);return}
 const body=dock,scroll=body.childElementCount?body.scrollTop:outputScroll;
 const main=body.closest('main'),y=main.scrollTop;
 const was=body.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')?document.activeElement:null;
 const id=activeId(),p=profile(state,id),item=outputs[id],loop=!!item.min;
 dockSync=null;body.replaceChildren();body.className='outputSetup';
 packageBar(body);
 const title=E('div','toolRow deliveryTitle'),allCheck=act('',()=>setQueue(getQueue().length===ids.length?[]:ids),'all','mini');
 const count=E('span','subtle');count.id='selectedCount';
 title.append(E('b','','Formats'),count,act('Presets',presetPanel,'family','presets28'),allCheck);body.append(title);
 const bank=cardBank(body,'choose',()=>[id],k=>{
  if(lastBoard28?.id===k&&performance.now()-lastBoard28.t<390){setView(k==='youtube'?'wide':'tall');viewport.preview();syncScope();save();lastBoard28=null;return}
  lastBoard28={id:k,t:performance.now()};if(k!==id)switchOutput(k);else viewport.preview()
 });
 const cards=body.querySelector('.artboards');
 for(const card of [...cards.children]){
  const key=card.dataset.board,holder=E('div','boardChoice');
  const box=act('',()=>toggleQueue(key),'check','include');box.dataset.queue=key;box.setAttribute('role','checkbox');
  label(box,'Include '+outputs[key].name+(outputs[key].apple?' pair':'')+' in export');
  const flag=act('!',e=>review28(e,key),null,'flag28');flag.hidden=true
  flag.oncontextmenu=e=>review28(e,key)
  card.replaceWith(holder);holder.append(card,box,flag);
  card.ondblclick=()=>{setView(key==='youtube'?'wide':'tall');viewport.preview();syncScope();save()}
  holder.oncontextmenu=e=>boardMenu(e,key);
  box.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.stopPropagation();e.preventDefault();if(!e.repeat)box.click()}}
 }
 area(cards,'.boardChoice',()=>getQueue().map(k=>ids.indexOf(k)),rows=>setQueue(rows.map(i=>ids[i])),'.include',i=>outputs[ids[i]].apple?[2,3]:[i])
 cards.setAttribute('aria-label','Formats · drag checks or select across the gaps')

 const spec=E('div','outSpec'),size=E('span','mono');
 spec.append(E('b','',item.name),size);body.append(spec);
 const dims=E('div','setupSizes');
 function segment(data,val,fn){
  const box=E('div','segments');
  for(const [k,title] of data){
   const btn=act(title,()=>{if(val!==k){before();fn(k);updateBoards();save();outputPanel()}});
   btn.dataset.choice=k;pressed(btn,k===val);box.append(btn)
  }return box
 }
 if(id==='youtube')dims.append(segment([[1920,'1080p'],[3840,'4K'],[7680,'8K']],p.width,w=>{p.width=w;p.height=w*9/16}));
 else if(id==='custom'){
  for(const key of ['width','height']){
   const n=E('input');Object.assign(n,{type:'number',min:64,max:8192,step:2,value:p[key]});
   n.setAttribute('aria-label','Output '+key);dims.append(n);
   n.onchange=()=>{
    const x=clamp(Math.round((+n.value||p[key])/2)*2,64,8192);
    n.value=x;if(x===p[key])return;
    before();p[key]=x;updateBoards();save();dockSync()
   };n.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();n.blur()}}
  }
  dims.append(segment([[24,'24 fps'],[30,'30 fps']],p.fps,v=>p.fps=v))
 }else dims.append(E('span','specDetail',item.apple?'Paired · 8–35 s':loop?'Silent · 3–8 s':id==='feed'?'Portrait · 4:5':'Vertical · 9:16'));
 if(id!=='custom')dims.append(E('span','mono',p.fps+' fps'));
 body.append(dims);
 const frame=E('div','composeGroup');body.append(frame);
 const axes=[];
 for(const [k,n,min,max,def] of [['Zoom','Scale',100,240,100],['X','Horizontal',-100,100,0],['Y','Vertical',-100,100,0]]){
  const f=slider(frame,n,min,max,1,localFrame(state,id,k),v=>{setFrame(state,id,k,v);position();scopeTip()},def,'%');
  f.dataset.axis=k;f.dataset.frameControl=(id==='youtube'?'wide':'tall')+k;axes.push(f);
  f.parentElement.classList.add('chainDial');f.parentElement.append(chain(k,n,true))
 }
 function position(){
  for(const f of axes){
   f.value=localFrame(state,id,f.dataset.axis);f.refreshValue();
   if(f!==axes[0])suspend(f,localFrame(state,id,'Zoom')===100)
  }
 }
 const section=E('div','timeLineHeader'),timings=E('div','timeDials');
 const fromHead=controlButton('markIn','Start at Playhead',()=>editTrim(id,clock.frame,timeRange(p,clock.frames)[1]),'mini');
 const selection=act('Selection',()=>useInterval(id));
 const full=act(loop?'8 sec':'Full',()=>editTrim(id,0,loop?192:clock.frames,true));
 const six=act('6 sec',()=>editTrim(id,clock.frame,144));six.hidden=loop;
 const titleTime=E('b','',loop?'Loop':'Range');
 label(six,'Next Six Seconds');label(full,loop?'Reset the loop to eight seconds':'Use the full song');label(selection,'Use selected clips or work area');
 section.append(titleTime,fromHead,selection,six,full)
 const mini28=miniTrim28(id);body.append(section,timings,mini28.rail,suggestRow(id));
 const [start,length]=timeRange(p,clock.frames);
 function update(){
  stopDelivery();setTrim(id,+from.value,+len.value)
 }
 const from=slider(timings,'Start',0,Math.max(0,clock.frames-1),1,start,update,0,' f');
 const len=slider(timings,loop?'Loop':'Length',item.min||1,item.max||Math.max(1,clock.frames-start),1,length,update,loop?192:Math.min(clock.frames,360),' f');
 const opts=E('div','segments toggles');
 for(const [key,n,glyph,disabled] of [['audio','Audio','wave',loop],['lyrics','Lyrics','lyrics',loop],...(!state.cover&&state.edition==null&&!state.settings.signal?[['brand','Brand','type',false]]:[])]){
  const b=act(n,()=>{stopDelivery();before();p[key]=!p[key];save();dockSync()},glyph);
  b.dataset.option=key;b.disabled=disabled||key==='audio'&&p.codec==='png';
  label(b,key==='brand'?'Artist and album lettering for this format':loop?n+' off for silent artwork':n+' · '+item.name);opts.append(b)
 }
 body.append(opts);
 const foot=E('div','deliveryFoot'),reset=act('Reset Frame',()=>resetFrame(id),'reset'),play=act('Play Range',()=>auditionOutput(id),'audition');
 play.id='auditionOutput';label(play,'Play range · Shift A');reset.id='resetFrame';
 foot.append(reset,play);body.append(foot);
 const msg=E('div','issueLine');body.append(msg);
 function scopeTip(){
  const warning=deliveryJobs().includes(id)?flags28(id)[0]:null;
  msg.textContent=warning?.text||(item.apple?'Apple crops share one loop.':localFrame(state,id,'Zoom')>100?'Drag the artwork to frame it.':'Increase Scale to position the artwork.');
  msg.classList.toggle('caution',!!warning);msg.classList.toggle('error28',!!warning?.block)
  msg.onclick=warning?e=>review28(e,id):null;msg.tabIndex=warning?0:-1;msg.onkeydown=e=>{if(e.key==='Enter')msg.click()}
 }
 dockSync=()=>{
  if(!outputMode||id!==activeId()||profile(state,id)!==p)return;
  size.textContent=p.width+' × '+p.height;
  const [a,n]=timeRange(p,clock.frames);
  from.value=a;len.max=item.max||Math.max(1,clock.frames-a);len.value=n;
  from.refreshValue();len.refreshValue();
  for(const el of [from,len]){
   const output=el.parentElement.querySelector('output');
   output.textContent=code(+el.value,24);
   output.dataset.tip=el.value+' frames · Click to enter frames';
   el.setAttribute('aria-valuetext',output.textContent)
  }
  for(const el of opts.children)pressed(el,p[el.dataset.option]&&!el.disabled);
  pressed(play,audition?.kind==='output');
  selection.disabled=!state.range&&!picked.ids.length;
  count.textContent=getQueue().length?getQueue().length+' selected':'Current output';label(allCheck,getQueue().length===ids.length?'Clear export selection':'Select all outputs');
  scopeTip();position();refreshLinks();bank.indicate();mini28.refresh(a,n);packageStatus28()
 };
 dockSync();syncScope();body.scrollTop=scroll;if(y>0)main.scrollTop=y;
 if(was?.dataset.board)dock.querySelector('[data-board="'+id+'"]')?.focus({preventScroll:true});
 mark()
}
function installDock(){
 $('outputs').onclick=()=>workspace(true);
 $('compose').onclick=()=>workspace(false);
 $('rangeTitle').onclick=()=>auditionOutput(activeId());
 $('rangeTitle').oncontextmenu=e=>boardMenu(e,activeId());
 for(const b of all('#formats [data-view]'))b.oncontextmenu=e=>boardMenu(e,b.dataset.view==='wide'?'youtube':b.dataset.view==='tall'?state.delivery.other:activeId());
 rangeUI=installOutputRange({
  current:()=>outputMode&&ready?activeId():null,state:()=>state,snap:()=>snap,
  pan:()=>{if(holdSpace)panned=true;return holdSpace},stop:stopDelivery,snapshot:readTrim,
  play:()=>auditionOutput(activeId()),menu:rangeMenu,change:setTrim,
  done:(id,old,cancel)=>{
   const next=readTrim(id);restoreTrim(id,old);
   if(!cancel&&JSON.stringify(next)!==JSON.stringify(old)){before();restoreTrim(id,next);save()}
   dockSync?.();mark()
  }
 },clock)
}
function auditionOutput(id){
 if(audition){stopPreview();return}
 if(!outputMode)workspace(true);
 const p=profile(state,id),[l,n]=timeRange(p,clock.frames);
 pressed($('auditionOutput'),true);audition={kind:'output',frame:clock.frame,range:clock.range,loop:clock.loop,playing:clock.playing};
 clock.pause();clock.silent=!p.audio||p.codec==='png';clock.loop=true;clock.range=[l,Math.min(clock.frames,l+n)];
 seek(l,true);$('previewExit').textContent=titleFor(id)+'  ×';$('previewExit').hidden=false;
 $('deck').classList.add('previewing');pressed($('loop'),true);ui.overlays();start()
}
function presetPanel(){
 const presets=storage('deliveries',[]);let favorite=storage('favoriteOutput','');
 sheet('Album presets');body.className='deliverPresets';
 const recipes=E('div','factoryPresets');
 for(const [name,width,height,codec,tall] of renderPresets){
  const id=name==='Custom'?'custom':tall?'canvas':'youtube';
  const detail=id==='custom'?'Size, rate and codec':(tall?width+' × '+height:height+'p')+' · '+({prores:'ProRes 422 HQ',png:'PNG ZIP',avc:'H.264'})[codec];
  const b=act(name,()=>{
   const p=profile(state,id);before();
   if(id!=='custom')Object.assign(p,{codec,width,height});
   closeSheet();activate(id);outputPanel()
  });b.append(E('span','mono',detail));recipes.append(b)
 }
 body.append(recipes);
 const list=E('div','savedSets'),form=E('form','saveDelivery'),input=E('input');
 input.placeholder='Preset Name';input.maxLength=48;input.setAttribute('aria-label','Preset Name');
 const saveB=E('button','primary','Save');saveB.type='submit';form.append(input,saveB);body.append(form,list);
 const remember=()=>{put('deliveries',presets);put('favoriteOutput',favorite);show()};
 function show(){
  list.replaceChildren();
  if(!presets.length)list.append(E('p','hint','Save framing, timing, local adjustments and your export selection together.'));
  for(const row of presets){
   const el=E('div','presetEntry'),load=act(row.name,()=>{
    before();prepare(state,clock.frames,structuredClone(row.delivery));
    const id=state.delivery.focus;closeSheet();activate(id);outputPanel()
   });
   const star=controlButton('check','Use for new songs · '+row.name,()=>{favorite=favorite===row.name?'':row.name;remember()},'mini');
   pressed(star,favorite===row.name);
   const drop=controlButton('close','Remove preset · '+row.name,()=>{
    const i=presets.indexOf(row);presets.splice(i,1);
    const old=favorite;if(favorite===row.name)favorite='';remember();
    const undoB=act('Undo Removal',()=>{presets.splice(i,0,row);favorite=old;remember()});list.append(undoB)
   },'mini');
   el.append(load,star,drop);list.append(el)
  }
 }
 form.onsubmit=e=>{
  e.preventDefault();const name=input.value.trim()||'Delivery '+(presets.length+1);
  if(presets.some(p=>p.name===name)){input.setCustomValidity('Choose another name.');input.reportValidity();return}
  presets.push({name,delivery:structuredClone(state.delivery)});input.value='';remember()
 };
 input.oninput=()=>input.setCustomValidity('');
 show();hint('Click a name to apply it. Check a preset to use it on new songs in this album.');actions(act('Done',closeSheet))
}
// Keep the last automatic download available after closing Export. Blob URLs
// are owned by this tab. A local movie is served by the running launcher.
let latestDownload=null;
function rememberDownload({source,name}){
 if(latestDownload?.blob){
  const old=latestDownload.href;setTimeout(()=>URL.revokeObjectURL(old),60000)
 }
 const blob=source instanceof Blob;
 latestDownload={name,blob,href:blob?URL.createObjectURL(source):source,until:blob?Infinity:Date.now()+30*60000}
}
function exportPanel(explicit=null){
 if(!ready||take||exporting)return;
 stopPreview(false);hidePalette();
 const tasks=explicit||deliveryJobs(),title=$('audioName').textContent.trim()||state.name||'Untitled';
 sheet('Export');body.className='dispatch';if(state.awaitingAudio)hint('Silent rehearsal • provisional timing only');
 const list=E('div','exportList'),summary=E('div','dispatchSummary'),bar=E('progress');
 const options=E('div','dispatchOptions');
 let current=storage('encoder','auto'),local={},folderHandle=null;
 const host=E('div','segments engines');
 for(const [key,title] of [['auto','Auto'],['cpu','Local CPU'],['web','Browser']]){
  const b=act(title,()=>{current=key;put('encoder',current);refresh()});b.dataset.engine=key;label(b,({auto:'Auto · Use the available local or browser encoder',cpu:'Local CPU · Encode on this computer without GPU acceleration',web:'Browser · Encode in this tab'})[key]);host.append(b)
 }
 const folder=controlButton('folder','Choose a folder for separate files',async()=>{
  if(folderHandle)folderHandle=null;
  else try{folderHandle=await window.showDirectoryPicker({mode:'readwrite'})}
  catch(err){if(err.name!=='AbortError')cap.textContent=err.message;return}
  pressed(folder,!!folderHandle);refresh()
 });
 folder.hidden=tasks.length<2||!window.showDirectoryPicker;pressed(folder,false);options.append(host,folder);
 const cap=E('div','exportStatus'),errors=E('div','issueLine'),rows=new Map();
 const encodings=[['avc','H.264'],['hevc','HEVC'],['prores','ProRes HQ'],['png','PNG ZIP']];
 for(const id of tasks){
  const line=E('div','outputRow'),p=profile(state,id);
  line.dataset.id=id;
  const edit=act(outputs[id].name,()=>{closeSheet();switchOutput(id);workspace(true)},'crop');
  label(edit,'Frame '+outputs[id].name);
  const info=E('span','mono'),light=E('i','lamp');
  const meter=E('div','fileMeter'),phase=E('span'),percent=E('span','mono'),track=E('progress');
  meter.hidden=true;track.max=100;track.value=0;track.setAttribute('aria-label',outputs[id].name+' progress');
  meter.append(phase,track,percent);
  line.append(edit,info,meter,light);list.append(line);
  const codecs=E('div','segments customCodecs');codecs.setAttribute('role','group');
  codecs.setAttribute('aria-label',outputs[id].name+' encoding');codecs.dataset.for=id;
  if(['youtube','custom','canvas'].includes(id)){
   for(const [k,n] of encodings){
    const b=act(n,()=>{if(p.codec!==k){before();p.codec=k;save();refresh()}});
    b.dataset.codec=k;label(b,({avc:'H.264 · MP4',hevc:'HEVC · MP4',prores:'ProRes 422 HQ · MOV',png:'PNG sequence · ZIP'})[k]);codecs.append(b)
   }
   list.append(codecs)
  }
  rows.set(id,{line,light,info,codecs,edit,meter,phase,track,percent})
 }
 bar.max=1;bar.value=0;cap.setAttribute('aria-live','polite');
 bar.setAttribute('aria-label','Overall Export Progress');
 const receipt=E('div','exportReceipt'),filename=E('span','receiptName'),again=E('a','downloadAgain','Download Again');
 again.rel='noopener';icon(again,'download');receipt.append(filename,again);
 const report=E('div','dispatchReport'),slot=E('div','dispatchInfo');
 slot.append(errors,receipt);report.append(bar,cap,slot);
 body.append(summary,list,options,report);
 const shortcut=/Win/.test(navigator.platform)?' · Ctrl+J':'';
 const browserStatus='Download requested'+shortcut;
 let expiry;
 popup.addEventListener('close',()=>clearTimeout(expiry),{once:true});
 function showDownload(last=false){
  clearTimeout(expiry);
  const file=latestDownload;
  receipt.hidden=!file||file.until<=Date.now();
  errors.hidden=!receipt.hidden;
  if(receipt.hidden)return;
  filename.textContent=(last?'Last export · ':'')+file.name;
  label(filename,file.name);again.href=file.href;again.download=file.name;
  label(again,'Download again · '+file.name);
  if(!file.blob)expiry=setTimeout(()=>{
   if(!receipt.isConnected||file!==latestDownload)return;
   receipt.hidden=true;errors.hidden=false;
   if(!last)cap.textContent='Check browser downloads · Local copy expired'
  },file.until-Date.now())
 }
 again.onclick=()=>{
  if(latestDownload&&!latestDownload.blob){
   latestDownload.until=Date.now()+30*60000;showDownload()
  }
  cap.textContent=browserStatus
 };
 const change=act('Outputs',()=>{closeSheet();workspace(true)},'pair');
 const cancel=act('Close',()=>{if(exporting){stopFilm=true;cancel.disabled=true;cancel.textContent='Stopping…';cap.textContent='Stopping export…'}else closeSheet()});
 guide36?.notify('exportOpen')
 const go=act('Export',run,'upload','primary');go.id='renderSet';
 label(change,'Outputs · Edit formats, framing and ranges');
 actions(change,cancel,go);
 let fault=false;
 function refresh(){
  if(exporting)return;
  const useLocal=current!=='web'&&!!local.available;
  bar.value=0;showDownload(true);
  summary.textContent=tasks.length>1?tasks.length+' files · '+(folderHandle?'Folder · '+folderHandle.name:'One ZIP · Auto-download'):'1 file · Auto-download';
  label(folder,folderHandle?'Switch back to automatic ZIP download':'Choose a folder for separate files');
  label(go,folderHandle?'Render and save to '+folderHandle.name:'Render and download automatically');
  const notes=[];fault=false;
  for(const id of tasks){
   const p=profile(state,id),{line,light,info,codecs}=rows.get(id),[start,count]=timeRange(p,clock.frames);
   const flags=flags28(id,useLocal);light.classList.toggle('error28',flags.some(f=>f.block));
   if(flags.some(f=>f.block))fault=true;
   const row=rows.get(id);
   row.meter.hidden=true;info.hidden=false;
   row.edit.dataset.tip='Frame '+outputs[id].name+' · '+job(state,id,clock.frames,title).name;
   light.className='lamp'+(flags.length?' caution':'')+(flags.some(f=>f.block)?' error28':'');light.title=flags.map(f=>f.text).join(' ')||'Ready';light.dataset.tip=flags.map(f=>f.text).join(' ');
   info.textContent=p.width+' × '+p.height+' · '+(count/24).toFixed(2)+' s · '+p.fps+' fps'+(!codecs.childElementCount?' · H.264':'');
   info.textContent+=' · '+(flags.some(f=>f.block)?'Blocked':flags.length?'Review':'Ready')
   light.onclick=()=>row.edit.click()
   for(const k of codecs.children)pressed(k,k.dataset.codec===p.codec);
   for(const f of flags)notes.push({...f,text:outputs[id].short+' · '+f.text})
  }
  for(const el of host.children){
   pressed(el,el.dataset.engine===current);el.disabled=el.dataset.engine==='cpu'&&!local.available
  }
  errors.textContent=notes.find(f=>f.block)?.text||notes[0]?.text||(tasks.includes('apple11')?'Both Apple crops included.':'Select a file name to adjust its framing and range.');
  errors.classList.toggle('caution',!!notes.length);
  cap.textContent=tasks.every(k=>profile(state,k).codec==='png')?'Lossless image sequence':useLocal?'Local renderer available':'Browser encoder';
  if(!receipt.hidden&&notes.length)cap.textContent=errors.textContent;
  go.textContent='Export '+tasks.length;icon(go,'upload');go.disabled=fault||!tasks.length
 }
 refresh();
 nativeReady.then(x=>{local=x;if(!x.available&&current==='cpu')current='auto';if(cap.isConnected)refresh()});
 function step(id,text,value,detail=''){
  const r=rows.get(id);
  r.info.hidden=true;r.meter.hidden=false;r.phase.textContent=text;
  r.percent.textContent=value+'%';r.track.value=value;
  r.meter.dataset.tip=detail||r.edit.dataset.tip.split(' · ').at(-1);
  r.light.className='lamp '+(text==='Failed'?'caution':value===100?'done':['Queued','Cancelled','Skipped'].includes(text)?'':'working');
  r.light.dataset.tip=detail||text
 }
 async function run(){
  if(exporting||fault||!tasks.length)return;
  const frozen=structuredClone(state),ids=tasks.slice(),count=ids.length;
  live=null;pause();exporting=true;stopFilm=false;bar.value=0;
  clearTimeout(expiry);receipt.hidden=true;errors.hidden=false;
  cancel.textContent='Cancel';$('sheetClose').disabled=true;
  const buttons=[...body.querySelectorAll('button')].filter(el=>el!==cancel&&!el.disabled);
  buttons.forEach(el=>el.disabled=true);
  for(const id of ids)step(id,'Queued',0);
  let active=ids[0],last=-Infinity,previous='',saved=0;
  cap.textContent='Preparing export';
  errors.textContent=folderHandle?'Saving to '+folderHandle.name:count>1?'The ZIP downloads automatically when all files are ready.':'The file downloads automatically when ready.';
  errors.classList.remove('caution');
  function progress(id,amount,phase,i,n,detail){
   if(stopFilm)return;
   const now=performance.now(),key=id+phase;
   if(key===previous&&i!==n&&now-last<75)return;
   if(id!==active||!previous){
    const rect=rows.get(id).line.getBoundingClientRect(),area=list.getBoundingClientRect();
    if(rect.top<area.top)list.scrollTop+=rect.top-area.top;
    else if(rect.bottom>area.bottom)list.scrollTop+=rect.bottom-area.bottom
   }
   previous=key;last=now;active=id;
   const done=phase==='Packed'||phase==='Saved';
   const batch=phase==='Finishing ZIP'||phase==='Requesting download';
   if(phase==='Saved')saved++;
   bar.value=Math.min(.99,amount);
   const brief=phase.startsWith('Preparing')?'Preparing':phase==='Starting encoder'?'Starting':phase==='Adding to ZIP'?'Packing':phase;
   if(!batch)step(id,brief,done?100:Math.min(99,Math.floor(i*100/n)),detail);
   cap.textContent=batch?phase:(count>1?(ids.indexOf(id)+1)+' of '+count+' · ':'')+outputs[id].short+' · '+phase+(phase==='Rendering'?' '+i+' / '+n:'')
  }
  function interrupted(message,failed=false){
   for(const [id,r] of rows){
    if(r.phase.textContent==='Saved')continue;
    const stage=r.phase.textContent==='Queued'?'Skipped':id===active&&failed?'Failed':'Cancelled';
    step(id,stage,Math.min(99,r.track.value))
   }
   bar.value=saved/count;
   cap.textContent=(failed?'Export stopped · ':'Export cancelled · ')+message+(saved?' · '+saved+' saved':'');
   errors.textContent=failed?outputs[active].name:'Adjust the range or start again when ready.';
   errors.classList.toggle('caution',failed);
   showDownload(true)
  }
  try{
   if(frozen.settings.fills)await scene.photos.detail(frozen.settings.fills,Math.min(4,Math.ceil(Math.max(...ids.map(id=>profile(frozen,id).width))/1920)))
   const ok=await renderSet({state:frozen,clock,scene,ids,title,local:await nativeReady,engine:current,cpu:modeCPU,folder:folderHandle,
    stop:()=>stopFilm,progress,delivered:rememberDownload});
   if(!ok){interrupted(folderHandle?'Folder export stopped':'No download requested');return}
   bar.value=1;guide36?.notify('rendered')
   if(folderHandle){
    cap.textContent='Complete · '+count+' files saved to '+folderHandle.name;
    errors.textContent='Hover over each result for its filename.'
   }else{
    for(const id of ids)step(id,'Ready',100);
    cap.textContent='Complete · '+browserStatus;
    errors.textContent='Find '+(count>1?'the ZIP':'your file')+' in browser downloads.';
    showDownload()
   }
  }catch(e){interrupted(e.message,true);issue(e.message)}
  finally{scene.photos.release();exporting=false;cancel.textContent='Close';cancel.disabled=false;$('sheetClose').disabled=false;buttons.forEach(el=>el.disabled=false);mark()}
 }
}

function setView(next){
 if(audition?.kind==='output')stopPreview(false);
 lettering?.clear();hidePalette();view=next;
 if(next!=='both')state.delivery.focus=next==='wide'?'youtube':state.delivery.other;
 updateBoards();readout();$('screens').dataset.view=view;put('view',view);
 for(const el of all('[data-view]'))if(el.tagName==='BUTTON')pressed(el,el.dataset.view===view);
 mark()
}
import {installShowMe} from './interface/show-me.js'
let guide36
function performancePanel(){
 sheet('Performance')
 const box=E('pre','monitor481'),note=E('small','', 'Audio interruptions count context suspensions during playback. Device dropouts may go undetected.')
 body.append(box,note)
 const base=()=>({peak:0,miss:0,previous:0,ticks:0,frames:0,samples:0,render:0,timeline:0})
 let last=performance.now(),suspensions=0
 probe481=base()
 const ctx=clock.ctx,watch=()=>{if(clock.playing&&ctx.state!=='running')suspensions++}
 ctx?.addEventListener('statechange',watch)
 function refresh(){
  if(!box.isConnected||!popup.open)return clear()
  const q=probe481,now=performance.now(),seconds=Math.max(.01,(now-last)/1000)
  const ms=(n,d)=>d?(n/d).toFixed(2)+' ms':'Idle'
  box.textContent=[
   ['UI Refresh',Math.round(q.ticks/seconds)+' fps'],['Frame Time',ms(seconds*1000,q.ticks)],
   ['Longest frame',Math.round(q.peak)+' ms'],['Gaps over 32 ms',q.miss],
   ['Audio output',ctx?.getOutputTimestamp?'Device clock with fallback':'Latency estimate'],
   ['Preview',Math.round(q.frames/seconds)+' fps'],['Render Time',ms(q.render,q.frames)],
   ['Timeline',ms(q.timeline,q.samples)],['Active Loops',[raf481?'Studio':'',...Array.from($('bank').children).filter(b=>b.preview).map(()=>'Thumbnail'),window.recordsBridge?'Records':''].filter(Boolean).join(', ')||'Idle'],
   ['Audio',ctx?ctx.state+' · '+ctx.sampleRate+' Hz':'Idle'],['Interruptions',suspensions],
   ['Preview Quality',storage('quality','auto')+' · '+$('readout').textContent],['Renderer',mode],['Device',device],
   ['JS Heap',performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MB':'Unavailable']
  ].map(([k,v])=>k.padEnd(18)+v).join('\n')
  last=now;probe481=base()
 }
 function clear(){clearInterval(timer);probe481=null;ctx?.removeEventListener('statechange',watch);popup.removeEventListener('close',clear)}
 actions(act('Copy Diagnostics',async()=>{try{await navigator.clipboard.writeText(box.textContent);note.textContent='Copied'}catch{note.textContent='Select the readings to copy them manually.'}}))
 const timer=setInterval(refresh,700)
 popup.addEventListener('close',clear);refresh()
}
function feedback(title){
 sheet(title)
 const box=E('textarea','feedback48')
 box.placeholder=title.includes('Bug')?'What happened? What steps reproduce it?':'What would you like to do? How would it help?'
 box.setAttribute('aria-label',title)
 const opt=E('input'),detail=E('small','diagnostics48')
 opt.type='checkbox';body.append(box)
 field('Include Project and Playback Details',opt)
 body.append(detail)
 const version=document.querySelector('.version').textContent
 const details=[version,titleHere(),view,mode,'Frame '+clock.frame+' / '+clock.frames,innerWidth+' × '+innerHeight].join(' · ')
 opt.onchange=()=>{detail.textContent=opt.checked?details:version};opt.onchange()
 const info=hint('Copy or save this report to share it. Nothing is sent automatically.')
 const text=()=>title+'\n'+detail.textContent+'\n\n'+box.value.trim()
 const copy=act('Copy',async()=>{
  try{await navigator.clipboard.writeText(text());info.textContent='Copied to Clipboard'}
  catch{info.textContent='Clipboard unavailable. Save a text file instead.'}
 })
 const download=act('Save Text File',()=>{
  const url=URL.createObjectURL(new Blob([text()],{type:'text/plain'}))
  const a=E('a');a.href=url;a.download=title.replaceAll(' ','-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 })
 actions(copy,download)
 box.oninput=()=>{copy.disabled=download.disabled=!box.value.trim()};box.oninput();box.focus()
}
function setupHelp36(){
 guide36=installShowMe({feedback,performancePanel,
  locate({panel,anchor,node,press}){
   if(exporting||take||window.recordsBridge)return
   if(press){
    projects('examples').then(()=>{
     const target=body.querySelector('[data-project="'+press+'"]')
     if(target){target.scrollIntoView({block:'center'});target.focus({preventScroll:true})}
    }).catch(warn)
    return
   }
   if(!ready&&panel!=='projects')return
   if(panel==='projects'){
    projects()
    requestAnimationFrame(()=>spotlight($(anchor==='projectMenu'?'openProject':anchor)||document.querySelector('.projectTools')))
    return
   }
   if(panel==='records'){
    $('recordsOpen').click()
    const until=performance.now()+15000
    const follow=()=>{
     const bridge=window.recordsBridge,w=$('recFrame')?.contentWindow
     if((!bridge||bridge.loading||bridge.moving||!w?.revealControl)&&performance.now()<until)return setTimeout(follow,70)
     if(!w?.revealControl)return
     const toolbar={recordsOpen:'recBrowse',browse:'recBrowse',prefs:'recPrefs',rotate:'recRotate',theme:'theme',full:'window36'}
     const parent=toolbar[anchor]||(/^rec[A-Z]/.test(anchor)?anchor:null)
     if(parent&&$(parent)){
      bridge.showBar(3600)
      spotlight($(parent),{scroll:false})
      return
     }
     const el=w.revealControl(anchor)
     if(el&&el.id!=='browse')spotlight(el)
     else{
      bridge.showBar(3600)
      spotlight($('recLeft'),{scroll:false})
      status('Switch between Player and Browse to use this control.')
     }
    }
    follow();return
   }
   if(panel==='map'){mapSong();requestAnimationFrame(()=>spotlight(document.querySelector('#sheetContent .mapLine,#sheetContent .mapRow')));return}
   if(!['timeline','studio'].includes(panel)){
    if(document.body.classList.contains('hideSide'))$('sideToggle').click()
    workspace(panel==='outputs')
    if(panel!=='outputs')tab(panel,'top')
   }
   if(anchor==='pads')selectGroup('original')
   if((panel==='timeline'||anchor==='events')&&document.body.classList.contains('hideDeck'))$('deckToggle').click()
   requestAnimationFrame(()=>{
    const el=(anchor&&$(anchor))||node
    const drawer=el?.closest('#elementGroup > div[hidden]')
    if(drawer)document.querySelector('[data-drawer="'+drawer.id+'"]')?.click()
    if(el?.closest('details'))el.closest('details').open=true
    if(!el?.getClientRects().length||el.closest('[inert]')){
     const fallback=el?.closest('#motionDetail,#timing18')?'lyricMotion':el?.closest('#durationPanel')?'cutType':el?.closest('#type18')?'ink-highlightMode':null
     if(fallback)spotlight($(fallback))
     status(fallback==='lyricMotion'?'Choose the matching Lyric Motion first.':fallback==='cutType'?'Choose a transition that uses this setting.':fallback?'Choose the matching Word Highlight first.':'This control requires a compatible project or selection.')
     return
    }
    if(el.matches(':disabled'))status('This setting is unavailable for the current selection.')
    spotlight(el,{group:el.matches('h3,#cutType,#lyricMotion,#bank,#pads')})
   })
  },
  practice:!!practice36,
  read:()=>storage('guide36',null),save:v=>put('guide36',v),
  state:()=>({
   bloom:isBloom(state),edition:state.edition!=null,awaiting:state.awaitingAudio,audio:!!sourceFile&&!state.awaitingAudio,lines:state.lines.some(l=>!l.sample),scanning:nowScanning,
   chorus:state.sections.some(x=>x.type==='Chorus'),blocks:state.cues.filter(c=>!c.gap).length,
   focus:activeId(),outputs:outputMode,queue:getQueue().length,canvas:getQueue().includes('canvas')
  }),
  snapshot:()=>({outputs:outputMode,tab:queryTab(),side:document.body.classList.contains('hideSide'),deck:document.body.classList.contains('hideDeck'),track:trackId}),
  restore:h=>{
   if(!h||h.track!==trackId||window.recordsBridge||exporting)return
   if(!popup.open){
    workspace(h.outputs,false);if(!h.outputs&&h.tab)tab(h.tab)
   }
   document.body.classList.toggle('hideSide',h.side);pressed($('sideToggle'),h.side)
   document.body.classList.toggle('hideDeck',h.deck);pressed($('deckToggle'),h.deck)
  },
  go:where=>{
   if(!ready||exporting||window.recordsBridge)return
   if(popup.open&&!['map','auto','export'].includes(where))closeSheet()
   if(['looks','visual','timeline','lyrics','motion'].includes(where)&&document.body.classList.contains('hideDeck'))$('deckToggle').click()
   if(['botanical','surface','visualizers','type'].includes(where)){
    workspace(false);tab(where==='botanical'?'motion':where==='visualizers'?'looks':where,'top');return
   }
   if(where==='map'){if(!popup.open)mapSong();return}
   if(where==='auto'){if(!popup.open)generate(false);return}
   if(where==='export'){if(!popup.open)exportPanel();return}
   if(where==='canvas'){if(activeId()!=='canvas'||!outputMode)switchOutput('canvas');return}
   if(where==='outputs'){workspace(true);return}
   if(['looks','motion','lyrics','visual','studio'].includes(where)){
    workspace(false);if(where!=='studio')tab(where==='visual'?'motion':where,where==='visual'?'movement':'top')
   }
  }
 })
 function queryTab(){return document.querySelector('[data-tab][aria-selected=true]')?.dataset.tab}
}
const closeTour=()=>guide36?.close()
function refreshLyrics(){
 flowPanel?.refresh()
 ui?.invalidateLyrics?.();lyricButton()
 const list=$('lyricList');list.replaceChildren();lastActive=-1;
 const warnings=state.awaitingAudio?0:state.lines.filter(needsReview).length;
 $('matchCount').textContent=state.lines.length+' lines';$('amber').hidden=!warnings&&!nowScanning;
 $('review').textContent=state.awaitingAudio?'Untimed':warnings?'Review '+warnings:state.lines.length?'Reviewed':'Review';$('review').disabled=!warnings;$('review').classList.toggle('review',!!warnings);
 if(!state.lines.length){list.append(E('p','hint','Paste a lyric sheet or drop TXT, LRC, SRT, VTT, PDF or DOCX here. Each phrase gets its own line.'))}

 const parts=state.sections.slice();let j=0;
 const heading=p=>{
  const b=act(p.name,()=>editSection(p),null,'headingCue');
  b.replaceChildren(E('span','tag26',p.name));b.style.setProperty('--tone',tones[p.type]||tones.Custom);b.append(E('small','',code(p.from,24).slice(0,5)));list.append(b)
 };
 state.lines.forEach((l,i)=>{
  while(parts[j]&&parts[j].from<=l.frame)heading(parts[j++]);
  const b=act('',e=>{
   const word=e.target.closest('[data-word]');
   pause();choose(exclusive('lines',i));
   if(word&&e.detail<2){seek(wordFrame(l,+word.dataset.word),true);return}
   seek(l.frame,true);editLyric(i)
  },null,'songRow'+(needsReview(l)?' review':''));
  const text=E('span'),edit=E('b');icon(edit,'edit');
  l.text.trim().split(/\s+/).forEach((w,j)=>{
   const el=E('i','',w);el.dataset.word=j;if(j)text.append(' ');text.append(el)
  });
  b.dataset.cue=i;label(b,(tightCue(l)?'Short reading time · ':'')+'Click a word to seek · Double-click to edit');
  b.oncontextmenu=e=>{e.preventDefault();if(picked.track!=='lines'||!picked.ids.includes(i))choose(exclusive('lines',i));menu(e,'lines')}
  b.append(E('small','',code(l.frame,24).slice(0,5)),text,edit);list.append(b)
 });
 while(parts[j])heading(parts[j++]);
 tickLyrics()
}
let litWord=null;
function markRows28(){
 for(const row of $('lyricList').querySelectorAll('.songRow'))row.classList.toggle('picked28',picked.track==='lines'&&picked.ids.includes(+row.dataset.cue))
}
function tickLyrics(){
 if(outputMode){
  const head=$('trimHead')
  if(head&&!ui?.isScrubbing())head.style.left=(clock.frame*100/clock.frames)+'%'
 }
 if(!state.lines)return;
 const l=lineAt(state,clock.frame),i=l?state.lines.indexOf(l):-1;
 const list=$('lyricList'),row=i<0?null:list.querySelector('[data-cue="'+i+'"]');
 if(row){
  const t=(clock.frame+.5-l.frame)/Math.max(1,l.end-l.frame);
  const j=wordStarts(l).findLastIndex(v=>v<=t);
  const next=row.querySelector('span').children[j];
  if(litWord!==next){litWord?.classList.remove('now');next?.classList.add('now');litWord=next}
  if(i!==lastActive&&clock.playing&&audition?.kind!=='flow'&&(!state.lyricFlow||$('flow47').getBoundingClientRect().bottom<document.querySelector('.rack').getBoundingClientRect().top+24)&&$('followWords').getAttribute('aria-pressed')==='true'&&list.offsetWidth&&document.activeElement!==$('sheet')){
   const rack=list.closest('.rack'),r=row.getBoundingClientRect(),v=rack?.getBoundingClientRect();
   if(v&&(r.top<v.top+22||r.bottom>v.bottom-32))rack.scrollTo({top:rack.scrollTop+r.top-v.top-v.height*.35,behavior:'smooth'})
  }
 }else{litWord?.classList.remove('now');litWord=null}
 if(lastActive===i&&(!l||$('lineTrack').children[i]?.classList.contains('active')&&$('lyricList').querySelector('[data-cue="'+i+'"]')?.classList.contains('current')))return;
 for(const k of [lastActive,i]){
  if(k<0)continue;
  $('lyricList').querySelector('[data-cue="'+k+'"]')?.classList.toggle('current',k===i);
  $('lineTrack').children[k]?.classList.toggle('active',k===i);
 }
 lastActive=i;lineField();lyricDemo?.frame();wordNotice();
 if(i>=0&&!$('type').hidden&&picked.track==='lines'&&picked.active===i)outlineType()
}
function applyLines(lines,raw,replace=false){
 const next={...state,lines:settle(lines,clock.frames)};
 if(raw){
  const names=ls=>ls.map(l=>l.text.trim().toLowerCase());
  const same=pair(names(next.lines),names(state.lines));
  for(const [i,l] of next.lines.entries()){
   const prev=state.lines[same.get(i)];
   if(!l.id&&prev?.id)l.id=prev.id
  }
  structureFromSheet(next,raw,clock.frames,replace);delete next.conforming;
  next.sourceText=raw;delete next.sheetDraft
  if(lines.length)guide36?.notify('words')
 }
 if(raw&&state.sheetDraft===raw)delete state.sheetDraft;
 next.cues=structuredClone(state.cues);flowMap(next,clock.frames);
 before();state=next;
 if(picked.track==='lines')picked=emptyPick('lines');state.settings.caption=true;state.settings.lyricMode=true;
 save();ui.icons();refreshLyrics();sync();mark()
}
function localSheet(raw){
 const parsed=parseSheet(raw,clock.frames);
 if(raw.length>500000||parsed.length>Math.min(5000,clock.frames))throw Error('Please use a shorter lyric sheet.');
 const edits=retimeText(state.lines,parsed,clock.frames);
 if(!edits){
  if(!parsed.length&&headings(raw,clock.frames).length&&!state.lines.length){applyLines([],raw,true);return true}
  return false
 }
 cancelScan('Sheet updated · timing retained');
 applyLines(edits,raw,true);status('Updated '+edits.length+' lines');return true
}
function editLyric(index,adding=false){
 if(!ready)return;stopPreview(false);pause();
 const lines=structuredClone(state.lines);
 if(adding){
  const f=clock.frame;index=lines.findIndex(l=>l.frame>=f);if(index<0)index=lines.length;
  if(lines[index]?.frame!==f){
   if(index&&lines[index-1].end>f)lines[index-1].end=f;
   lines.splice(index,0,{frame:f,end:Math.min(lines[index]?.frame||clock.frames,f+72),text:''});
  }
 }
 if(index<0||!lines[index])return editLyric(0,true);
 const l=lines[index];seek(l.frame);sheet(needsReview(l)?'Review Line':'Lyric Line',true);
 if(tightCue(l))hint('Short reading time. Check the in and out points or split at a vocal pause.');
 const input=E('input');input.type='text';input.value=l.text;input.placeholder='Lyric';input.setAttribute('aria-label','Lyric Line');body.append(input);
 const from=number('Start · seconds',+(l.frame/24).toFixed(3),0,clock.duration,.01);
 const to=number('End · seconds',+(l.end/24).toFixed(3),0,clock.duration,.01);
  const timing=E('details','timing'),times=E('div','wordList'),message=E('p','hint');
 timing.append(E('summary','',l.starts&&!l.estimated?'Word Timing':'Word timing · estimated'),times,message);
 const anchorFields=[];let manual=false,previousText=l.text.trim();
 const listen=act('Loop Line',()=>{pause();return preview.listen()},'loop','lineLoop');
 const preview=cuePlayer=wordAudition(clock,()=>[+from.value,+to.value],anchorFields,on=>{
  listen.setAttribute('aria-pressed',String(on));icon(listen,on?'pause':'loop')
 });
 listen.setAttribute('aria-pressed','false');
 listen.dataset.tip='Repeat this line with a little audio on either side';
 const box=E('div','lineAudio');box.append(timing,listen);body.append(box);
 function populate(){
  times.replaceChildren();anchorFields.length=0;manual=false;
  const text=input.value.trim(),duration=Math.max(1,Math.round(+to.value*24)-Math.round(+from.value*24));
  if(!text){timing.hidden=true;return}
  timing.hidden=false;
  const starts=wordStarts(text===l.text.trim()?l:{text});
  text.split(/\s+/).forEach((word,i)=>{
   const t=E('input');Object.assign(t,{type:'number',min:0,step:.01,max:duration/24,value:+(starts[i]*duration/24).toFixed(3)});
   t.oninput=()=>{manual=true;message.textContent='Seconds from the start of this line.'};
   t.onchange=()=>{if(+t.value>=0)seek(Math.round(24*(+from.value + +t.value)))};
   const jump=act(word,()=>{pause();seek(Math.round(24*(+from.value + +t.value)));return preview.listen(i)},'play');jump.dataset.tip='Hear this word';
   t.setAttribute('aria-label',word+' · seconds');const row=E('div');row.append(jump,t);times.append(row);anchorFields.push(t)
  });
  message.textContent='Seconds from the start of this line. Click a word to hear it.'
 }
 populate();from.onchange=to.onchange=()=>{if(!manual)populate()};
 input.oninput=()=>{forcedText=input.value;mark();if(previousText!==input.value.trim()){previousText=input.value.trim();populate()}};

 popup.addEventListener('close',()=>{
  if(cuePlayer===preview&&!popup.open){preview.stop();cuePlayer=null;forcedText=null;mark()}
 },{once:true});
 function accept(next=false){
  if(!input.value.trim())return input.focus();
  const start=clamp(Math.round(24*+from.value),(lines[index-1]?.frame??-1)+1,(lines[index+1]?.frame??clock.frames)-1);
  const end=clamp(Math.round(+to.value*24),start+1,lines[index+1]?.frame??clock.frames);
  if(manual||timing.open&&(!l.starts||l.estimated)){
   const times=anchorFields.map(x=>x.value===''?NaN:Math.round(+x.value*24));
   const invalid=times.findIndex((f,i)=>!Number.isFinite(f)||f<0||f>=end-start||(i>0&&f<=times[i-1]));
   if(invalid!==-1){timing.open=true;message.textContent='Keep each word after the last and inside this line.';anchorFields[invalid].focus();return}
   l.starts=times.map(f=>f/(end-start));l.estimated=false
  }else if(input.value.trim()!==l.text.trim()){
   const next=retype(l,input.value.trim())
   Object.assign(l,next.line)
  }
  if(index&&lines[index-1].end>start)lines[index-1].end=start;
  Object.assign(l,{frame:start,end,text:input.value.trim(),sample:false});confirmReading(l);
  applyLines(lines);seek(start);closeSheet();guide36?.notify('review');
  if(next===true){
   let n=state.lines.findIndex((q,j)=>j>index&&needsReview(q));
   if(n<0)n=state.lines.findIndex(needsReview);
   if(n>=0)editLyric(n)
  }
 }
 input.onkeydown=e=>{if(e.key==='Enter')accept()};
 const remove=act('',()=>{lines.splice(index,1);applyLines(lines);closeSheet()},'trash','removeLine');
 label(remove,'Remove Lyric Line');
 actions(remove,...(lines.some((q,j)=>needsReview(q)&&j!==index)?[act('Confirm & next',()=>accept(true),'next')]:[]),act('Confirm',()=>accept(),'check','primary'));input.focus();input.select()
}
const meter=scanView();
let activeJob=null,pasteTimer=0,waitingForSong=null;
function cancelScan(message=''){
 clearTimeout(pasteTimer);pasteTimer=0;
 scanJob++;recognizer?.terminate();recognizer=null;nowScanning=false;
 activeJob=null;meter.finish(message);
 $('amber').hidden=!state.lines.some(needsReview)
}
function sheetLines(raw){
 const lines=parseSheet(raw,clock.frames);
 if(!lines.length)throw Error('No readable lines found.');
 if(lines.length>Math.min(clock.frames,5000)||raw.length>500000)throw Error('Please use a shorter lyric sheet.');
 const mapped=withLocks(lines,state.lines,parseSheet(state.sourceText||'',clock.frames));
 // Never take a frame from a confirmed line to fit an impossible insert.
 if(mapped.some(l=>l.locked)){
  let cursor=0;
  for(const l of mapped){
   if(l.locked||l.timed){
    if(l.frame<cursor)throw Error('Lines overlap a confirmed cue. Check the lines around it before aligning.');
    cursor=l.end??l.frame+1
   }else cursor++;
  }
  if(cursor>clock.frames)throw Error('No room after the last confirmed cue. Check the ending before aligning.')
 }
 return mapped
}
function reviewSheet(raw){
 clearTimeout(pasteTimer);pasteTimer=0;
 if(waitingForSong){waitingForSong.sheet=raw;return}
 if(!parseSheet(raw,clock.frames).length&&headings(raw,clock.frames).length){
  const next={...state,lines:[]};structureFromSheet(next,raw,clock.frames,true);
  delete state.sheetDraft;before();state.sections=next.sections;done();status('Estimated sections · drag the edges to refine');return
 }
 const lines=sheetLines(raw);
 if(headings(raw,clock.frames).length>Math.min(clock.frames,2000))throw Error('Too many section headings.');
 if($('sheet').value!==raw)$('sheet').value=raw;
 state.sheetDraft=raw;save();
 if(lines.every(l=>l.timed||l.locked)){
  library.checkpoint('Before lyrics');cancelScan('Saved timing retained');
  applyLines(lines,raw);status('Lyrics placed · '+lines.length+' lines');return
 }
 if(activeJob?.pass==='listen'){
  activeJob.raw=raw;
  $('sheetMessage').textContent='Lyrics ready for matching';
  status('Lyrics ready · matching follows the scan');return
 }
 startScan(raw)
}
function startScan(raw=''){
 if(state.awaitingAudio){
  if(raw&&!localSheet(raw)){
   const lines=parseSheet(raw,clock.frames)
   if(!lines.length||lines.length>clock.frames)throw Error('Check the lyric sheet length.')
   applyLines(lines.map((l,i)=>({...l,frame:Math.floor(i*clock.frames/lines.length),end:Math.floor((i+1)*clock.frames/lines.length),review:true})),raw,true)
  }
  status('Rehearsal · attach audio to align');return
 }
 if(!ready)return;
 cancelScan();const seq=scanJob,id=trackId;
 const job=activeJob={raw,pass:raw&&state.words?.length?'match':'listen',initial:JSON.stringify(state.lines)};
 const current=()=>seq===scanJob&&id===trackId;
 nowScanning=true;meter.step('prepare');
 const report=text=>{if(current()){cancelScan('Scan stopped');issue(text);status(text)}};
 function finish(result){
  if(!current())return;
  if(ui.busy()||scoreUI.busy()||rangeUI?.active()||exporting||take||editing&&document.activeElement===$('line')||popup.open&&body.querySelector('.timing')){
   meter.step('wait');setTimeout(()=>finish(result),250);return
  }
  const changed=JSON.stringify(state.lines)!==job.initial;
  if(changed){
   cancelScan('Timing edits kept · click Align to use the current sheet');
   status('Your edits were kept. Align again when ready.');return
  }
  if(job.raw&&$('sheet').value!==job.raw){
   cancelScan('New draft saved · click Align when ready');return
  }
  const count=result.lines.length;
  const errors=result.failed||0;
  const summary=job.raw?(errors?'Some timing estimated · check amber dots':'Words aligned · '+count+' lines'):'Vocal draft · paste lyrics for closer timing';
  library.checkpoint('Before lyrics');cancelScan(summary);applyLines(result.lines,job.raw);
  if(job.raw)guide36?.notify('aligned')
  if(errors)issue(errors+' passages used estimated timing. Review the amber dots.');
  status((job.raw?'Lyrics placed':'Scan complete')+' · '+count+' lines')
 }
 function matching(){
  const sheet=sheetLines(job.raw);
  job.pass='match';return {sheet,words:state.words,frames:clock.frames}
 }
 function fallback(error){
  if(!current())return;
  if(job.raw){
   try{
    const guide=prepareGuide(sheetLines(job.raw),state.words,clock.frames);
    finish({lines:finishGuide(guide),failed:1});
    issue('Acoustic alignment unavailable. Timing is estimated. '+error);return
   }catch{}
  }
  report('Vocal scan unavailable. '+error)
 }
 try{
  const w=recognizer=new Worker(new URL('./modules/voice.js',import.meta.url),{type:'module'});
  w.onerror=()=>fallback('Check the local model files.');
  w.onmessage=({data:d})=>{
   if(!current())return;
   try{
    if(d.error)return fallback(d.error.slice(0,90));
    if(d.phase){meter.step(d.phase,d.done,d.total);return}
    if(d.lines)return finish(d);
    if(!d.words?.length&&!job.raw)return report('No clear words detected. Paste a lyric sheet for timing.');
    state.words=d.words||[];save();
    if(job.raw){w.postMessage(matching());return}
    finish({lines:linesFromWords(d.words)})
   }catch(e){report(e.message)}
  };
  listen(clock.data,w,job.pass==='match'?matching():{},current).catch(e=>fallback(e.message))
 }catch(e){fallback(e.message)}
}
function bindSheet(){
 const input=$('sheet');
 const assign=()=>{
  pasteTimer=0;
  if(!input.value.trim())return;
  try{reviewSheet(input.value)}catch(e){warn(e)}
 };
 input.addEventListener('input',e=>{
  clearTimeout(pasteTimer);pasteTimer=0;
  if(activeJob?.pass==='match'&&activeJob.raw!==input.value)cancelScan('Draft saved · click Align when ready');
  if(activeJob?.pass==='listen'&&activeJob.raw!==input.value)activeJob.raw='';
  if(e.isComposing)return;
  if(e.inputType==='insertFromPaste'||e.inputType==='insertFromDrop'||(e.data||'').includes('\n')){
   pasteTimer=setTimeout(()=>{
    pasteTimer=0;
    if(!activeJob&&state.lines.length&&input.value.trim()){
     const parsed=parseSheet(input.value,clock.frames);
     const current=state.lines.map(l=>l.text.trim().toLowerCase());
     // A paste that only changes headings, line breaks or a spelling correction
     // should not launch a fresh vocal pass.
     const incoming=parsed.map(l=>l.text.trim().toLowerCase());
     if(current.join(' ')===incoming.join(' ')||current.length>=4&&pair(current,incoming).size>=current.length*.8){
      try{if(localSheet(input.value))return}catch(e){warn(e);return}
     }
    }
    assign()
   },230)
  }
 });
 const update=force=>{
  if(!input.value.trim()||waitingForSong)return;
  try{
   if(!localSheet(input.value)){
    if(force)assign();else $('sheetMessage').textContent='Draft saved · Align to match new lines'
   }
  }catch(e){warn(e)}
 };
 $('applySheet').onclick=()=>{clearTimeout(pasteTimer);pasteTimer=0;update(true)};
 input.addEventListener('blur',e=>{
  if(state.sheetDraft==null||pasteTimer||activeJob||['applySheet','align','sheetOpen','scan','copyLines'].includes(e.relatedTarget?.id))return;
  if(input.value!==sheetText(state))update(false);else delete state.sheetDraft
 });
 const follow=$('followWords'),rack=$('lyricList').closest('.rack');
 const suspend=()=>{if(clock.playing&&$('lyricList').offsetWidth)pressed(follow,false)};
 for(const name of ['wheel','touchmove'])rack.addEventListener(name,suspend,{passive:true});
 rack.addEventListener('pointerdown',e=>{if(e.target===rack)suspend()});
 follow.onclick=()=>{
  const on=follow.getAttribute('aria-pressed')!=='true';pressed(follow,on);
  if(on)$('lyricList').querySelector('.current')?.scrollIntoView({block:'nearest',behavior:'smooth'})
 };
 $('scan').onclick=()=>{
  const protectedLines=state.lines.some(l=>l.locked||l.timed);
  const draft=input.value.trim()?input.value:state.sourceText||(protectedLines?state.lines.map(l=>l.text).join('\n'):'');
  if(draft)assignSheet(draft);
  else startScan()
 };
 function assignSheet(raw){try{reviewSheet(raw)}catch(e){warn(e)}}
 $('scanCancel').onclick=()=>{cancelScan('Cancelled · existing timing kept');status('Cancelled')};
 $('sheetOpen').onclick=()=>$('sheetFile').click();
 input.onkeydown=e=>{
  if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('align').click()}
  if(e.key==='Escape')input.blur()
 };
 $('copyLines').onclick=()=>{input.value=sheetText(state);delete state.sheetDraft;save();input.focus();input.select()};
 $('align').onclick=()=>assignSheet(input.value)
}
async function setImage(file){
 if(!file)return;
 const owner=trackId,bitmap=await createImageBitmap(file);
 if(owner!==trackId){bitmap.close();return}
 before();artworkRevision++;artFile=file;clock.cover=bitmap;state.cover=true;state.settings.signal=0;
 state.name=file.name.replace(/\.[^.]+$/,'');hidePalette();save();sync();
 try{await media.put(root+'art:'+trackId,file)}catch{library.report('Keep the project file to restore this image.')}
}
async function packProject(){
 const name=titleHere(),song=sourceFile,art=artFile,font=fontFile;
 saveDesk(true);library.checkpoint('Saved copy');rememberPreview();noteHere();
 const payload={version:1,surfaceRevision:2,album:isBloom(state)?bloomId:album.id,state:structuredClone(state),rate:album.fps,frames:clock.frames,files:{}},items={};
 async function add(key,blob){
  if(!blob)return;
  payload.files[key]={name:blob.name||key,type:blob.type,modified:blob.lastModified||0};
  items[key]=new Uint8Array(await blob.arrayBuffer())
 }
 await add('song',song||await bundledSong());
 await add('art',art);await add('font',font);
 if(payload.state.recordLabel?.asset){
  const label=await media.get(root+'label:'+payload.state.recordLabel.asset)
  if(!label)throw Error('Reimport the missing record label in Records before saving.')
  await add('label',new File([label],'record-label.png',{type:'image/png'}))
  payload.state.recordLabel.asset='label'
 }
 items['project.json']=strToU8(JSON.stringify(payload));
 const filename=(name||'Studio').replace(/[^\p{L}\p{N}._ -]/gu,'_').slice(0,110).replace(/\.avs$/i,'')+'.avs';
 download(new Blob([zipSync(items,{level:0})],{type:'application/zip'}),filename);guide36?.notify('saved')
 closeSheet();status('Download started · '+filename)
}
async function openProject(file,seq=++newTrack){
 let data
 try{
  let bytes=0
  const seen=new Set()
  const buffer=await file.arrayBuffer()
  if(seq!==newTrack)return
  data=unzipSync(new Uint8Array(buffer),{filter:f=>{
   if(!['project.json','song','art','font','label'].includes(f.name))return false
   if(seen.has(f.name))throw Error('Duplicate project file')
   seen.add(f.name)
   bytes+=f.originalSize
   if(bytes>740000000||f.name==='project.json'&&f.originalSize>48000000)throw Error('Project too large')
   return true
  }})
 }catch{throw Error('Damaged ZIP or AVS package. Try another copy.')}
 if(!data['project.json']||!data.song?.length)throw Error('Choose a project collected from Studio.');
 let pack
 try{pack=JSON.parse(strFromU8(data['project.json']))}catch{throw Error('Studio project data is damaged. Try another copy.')}
 const s=pack?.state;
 if(!pack?.files?.song||!s||s.edition!=null&&(!Number.isInteger(s.edition)||s.edition<0||s.edition>=60)||pack.version!==1||(pack.album!==album.id&&!(pack.album===bloomId&&isBloom(s)))||!s?.settings||!Array.isArray(s.lines)||!Array.isArray(s.cues)||!s.cues.length||s.cues[0]?.frame!==0||s.cues.some((c,i)=>!Array.isArray(c?.values)||c.values.length!==6||!c.values.every(v=>Number.isInteger(v)&&v>=0&&v<5)||!Number.isInteger(c.frame)||(i&&c.frame<=s.cues[i-1].frame)))throw Error('Incompatible Studio project.');
 for(const k of ['song','art','label','font'])if(data[k]&&!pack.files[k]?.name||pack.files[k]&&!data[k]?.length)throw Error('Incomplete Studio project. Check the '+k+' file.')
 if(s.lines.some(l=>!l||typeof l.text!=='string'||!Number.isFinite(l.frame))||['sections','words','markers'].some(name=>s[name]!=null&&!Array.isArray(s[name])))throw Error('Invalid timeline in this Studio project.')
 if(!pack.surfaceRevision){
  for(const [k,v] of Object.entries({grain:35,flecks:70,print:40,fiber:55}))if(s.settings[k]===v)s.settings[k]=album.settings[k];
  // Older projects called the pixel sweep Ink, and index 7 was the wireframe.
  if(s.settings.signal===7)s.settings.signal=8;
  for(const q of [...s.cues,s.recipe,...(s.sections||[]).map(x=>x.settings)])if(q?.cut==='ink')q.cut='pixel'
 }
 const get=k=>data[k]?new File([data[k]],pack.files[k].name,{type:pack.files[k].type,lastModified:pack.files[k].modified}):null;
 if(s.recordLabel?.asset){
  if(!data.label||!pack.files?.label)throw Error('This project is missing its record label.')
  const asset=newId()
  await media.put(root+'label:'+asset,get('label'));s.recordLabel.asset=asset
 }
 return setSong(get('song'),false,{state:s,id:newId(),art:get('art'),font:get('font')},seq);
}
async function importFiles(files){
 const primary=files.filter(f=>/\.(avs|zip|wav|flac|mp3|mp4|aac|m4a|ogg|aif.?|opus)$/i.test(f.name)||f.type.startsWith('audio/'))
 if(primary.length>1)return warn('Open one recording or Studio project at a time.')
 if(!ready&&!primary.length)return warn('Choose audio, an AVS project or a compatible ZIP file.')
 const progress=primary.length?loadingStart(primary[0].name):null
 try{
  const [song]=primary
  const remaining=files.filter(f=>f!==song)
  if(song&&!await (/\.(avs|zip)$/i.test(song.name)?openProject(song):incoming(song)))return
  for(const f of remaining){
   if(/\.(ttf|otf|woff2?)$/i.test(f.name))await handleFont(f);
   else if(f.type.startsWith('image/'))await setImage(f);
   else if(/\.(txt|lrc|srt|vtt|csv|tsv|json)$/i.test(f.name)){rackTab('lyrics');reviewSheet(await readSheet(f))}else throw Error('Unsupported file. Choose audio, a Studio project or supported media.')
  }
 }catch(e){warn(e)}finally{progress?.()}
}
function uniqueName(base,suffix='',kind=''){
 const used=new Set(library.recent().map(p=>p.name.toLocaleLowerCase()));
 const stem=((base||'Untitled').trim()+suffix).slice(0,90);
 if(!used.has(stem.toLocaleLowerCase()))return stem;
 let n=2;while(used.has((stem+' '+n).toLocaleLowerCase()))n++;
 return stem+' '+n
}
const newId=()=> 'project-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
const titleHere=()=>state.name||$('audioName').textContent;
const noteHere=()=>library.note(trackId,titleHere(),$('audioName').textContent,{frames:clock.frames,artist:state.artist,hasAudio:!state.awaitingAudio,hasLyrics:!!state.lines.length});
function bundledSong(){throw Error('Reopen your audio before saving a portable copy.')}
function previewData(source=state,frames=clock.frames,cover=clock.cover,edge=0){
 try{
  const master=coverId(source),cfg=resolved(source,master,frames);
  const at=source.coverFrame??0
  cfg.thumbnail=true;
  cfg.settings={...cfg.settings,caption:false}
  const context={...clock,frames,cover,range:null};
  {
   const size=edge||384
   const proof=output(canvas(size,size),forBotanical(source)?printScene(source):(landscape||scene),!!cfg.settings.board?.tall,true)
   if(cfg.settings.board)cfg.sleevePose={from:cfg.settings,progress:1}
   try{
    proof.draw(clamp(at,0,frames-1),cfg,context)
    return edge?proof.canvas:proof.canvas.toDataURL('image/webp',.84)
   }finally{proof.release()}
  }
 }catch(e){console.warn('Preview unavailable',e);return null}
}
let previewTimer,deferredPreview;
function rememberPreview(){
 clearTimeout(previewTimer);deferredPreview=null;
 if(!ready||!scene||!state.delivery||exporting)return;
 const value=previewData();if(!value)return;
 media.put(root+'preview:'+trackId,value).catch(()=>{})
}
function queuePreview(){
 clearTimeout(previewTimer);
 previewTimer=setTimeout(()=>{
  if(window.recordsBridge){deferredPreview=trackId;return}
  if(!clock.playing&&!adjusting()&&!ui.busy())rememberPreview()
 },1300)
}
async function projectPreview(item,edge=0){
 if(item.id===trackId)return previewData(state,clock.frames,clock.cover,edge)
 {
  const saved=!edge&&await media.get(root+'preview:'+item.id);
  if(saved)return saved;
  const record=await library.recall(item.id);
  if(record.state?.delivery){
   const image=record.state.cover&&await media.get(root+'art:'+item.id);
   const art=image?await createImageBitmap(image):null;
   if(!forBotanical(record.state))await prepareLandscape()
   if(record.state.edition>=30)await preparePress(record.state.edition)
   await prepareFills(record.state.settings.fills);
   const src=previewData(record.state,item.frames||clock.frames,art,edge);
   art?.close();refreshFills();
   if(edge)return src
   if(src){media.put(root+'preview:'+item.id,src).catch(()=>{});return src}
  }
 }
 return null
}
async function switchToCopy(s,song,art,font,reason,seq){
 if(seq!==newTrack)return false
 if(!song)throw Error('The song is unavailable. Open your portable .avs copy.');
 closeSheet();
 await setSong(song,false,{id:newId(),state:s,art,font},seq);
 if(state===s){library.checkpoint(reason);status(reason+' · '+titleHere());return true}
 return false
}
async function forkHere(kind,name){
 const seq=kind==='template'?newTrack:++newTrack
 const snapshot=structuredClone(state);snapshot.name=name;
 const id=trackId,art=artFile,font=fontFile;
 const song=sourceFile||await bundledSong();
 if(id!==trackId||seq!==newTrack)return;
 if(kind==='template'){
  const key='template-'+newId();
  const doc={state:snapshot,song,art,font};
  await media.put(root+key,doc);
  const src=previewData();
  if(src)await media.put(root+'preview:'+key,src).catch(()=>{});
  library.register(key,name,$('audioName').textContent,{frames:clock.frames,pinned:true,template:true});return
 }
 if(await switchToCopy(snapshot,song,art,font,kind==='saveAs'?'Saved as':'Duplicate',seq)){
  if(kind==='saveAs')await packProject()
 }
}
async function openEntry(entry){
 const seq=++newTrack
 if(entry.id===trackId){closeSheet();return}
 if(entry.template){
  const doc=await media.get(root+entry.id);
  if(seq!==newTrack)return
  if(!doc?.song)throw Error('This template is unavailable in this browser.');
  doc.state.name=uniqueName(doc.state.name,' copy');
  return switchToCopy(doc.state,doc.song,doc.art,doc.font,'Template Copy',seq)
 }
 return switchProject(entry.id,seq)
}
async function restoreEntry(v){
 const seq=++newTrack
 const s=JSON.parse(v.raw);
 s.name=uniqueName(s.name||titleHere(),' restored');
 return switchToCopy(s,sourceFile||await bundledSong(),v.art,v.font,'Restored Copy',seq)
}
async function batchProjects(items,action,appearance){
 await library.flush()
 for(const item of items){
  const id=item.id,here=id===trackId
  const template=item.template?await media.get(root+id):null
  let src=here?state:template?.state||(await library.recall(id)).state

  if(!src&&item.example){src=freshSong(id,item.frames);seedEdition(src,item,item.frames);prepare(src,item.frames)}
  if(!src)throw Error('Could not read '+item.name+'. Open this project to check it.')
  const copy=structuredClone(src)
  if(action==='copy'){
   const key=newId()
   copy.name=uniqueName(item.name||src.name,' copy')
   const file=template?.song||(here?sourceFile:item.example?(await prepareEdition(id))?.file:await media.get(root+'audio:'+id))
   if(!file)throw Error('Missing audio for '+item.name)
   await media.put(root+'audio:'+key,file)
   for(const kind of ['art','font','preview']){
    const asset=here&&kind!=='preview'?(kind==='art'?artFile:fontFile):template?.[kind]||await media.get(root+kind+':'+id)
    if(asset)await media.put(root+kind+':'+key,asset)
   }
   await library.writeProject(key,copy)
   library.register(key,copy.name,file.name,{frames:item.frames||1056,artist:copy.artist,hasAudio:!copy.awaitingAudio,hasLyrics:!!copy.lines.length})
  }else if(!template){
   if(here){before();if(appearance)state.timelineAppearance=appearance;else delete state.timelineAppearance;save()}
   else{
    if(appearance)copy.timelineAppearance=appearance;else delete copy.timelineAppearance
    await library.writeProject(id,copy)
    if(item.example)editionCache.set(id,copy)
   }
  }
 }
}
async function projects(mode){
 await warmEditions()
 if(exporting||take)return;
 if(ready){saveDesk(true);noteHere()}
 sheet('Project Library');
 projectPanel({
  playbackBadge,body,button:act,id:trackId,name:ready?titleHere():'',library,warn,closeProject,hasArt:!!artFile,cover:!!state.cover,
  bloomId,examples:editionCatalog(),isEdition,openEdition,read:storage,write:put,
  batch:batchProjects,saved:()=>stylings.saved(),
  bundledTests:[homeId],
  listed,include,home:storage('primary27',masterId),open:openEntry,fork:forkHere,restore:restoreEntry,suggest:uniqueName,preview:projectPreview,
  pick:key=>{closeSheet();$(key).click()},
  rename:text=>{before();state.name=text;save();noteHere();sync()},
  toggleArt:()=>{before();state.cover=!state.cover;state.settings.signal=0;save();sync();closeSheet()},
  save:()=>packProject()
 },mode)
}
let flowPanel
function passage47(i,rate=1){
 const l=state.lines[i]
 if(!l||!canArrange())return
 if(audition?.kind!=='flow'){
  stopPreview(false)
  audition={kind:'flow',frame:clock.frame,range:clock.range,loop:clock.loop,playing:clock.playing,zoom:ui.snapshot()}
 }
 const a=Math.max(0,l.frame-36),b=Math.min(clock.frames,l.end+36)
 clock.pause();clock.reviewRate=rate;clock.loop=true;clock.range=[a,b];seek(a,true)
 const zoom=clock.frames/(b-a)*.78
 ui.resume({zoom,start:(a+b)/2/clock.frames-.5/zoom})
 $('previewExit').textContent='Passage  ×';$('previewExit').hidden=false
 $('deck').classList.add('previewing');pressed($('loop'),true);ui.overlays();start()
}
import {elements,decorate} from './interface/motion-icons.js'
import {transfer as sampleTransfer} from './engine/transfer.js'
let motionDemo,lyricDemo,hoverLyric=-1,inkDrag=false
function setupMotionReview(){
 const stage=$('durationPanel'),picture=canvas(384,216),g=picture.getContext('2d',{willReadFrequently:true})
 const buttons=[...$('inspectOpen').children]
 elements(buttons)
 const chooseLayer=n=>{
  buttons.forEach((b,i)=>{pressed(b,i===n);$(b.dataset.drawer).hidden=i!==n})
  $('mountainActions').hidden=n!==1
 }
 buttons.forEach((b,i)=>b.onclick=()=>chooseLayer(i))
 chooseLayer(0)
 let bloomFrame,request=0,showing=null,plates,signature,player,owner,current=0,token=0,layered,compose
 function stop(){
  token++;cancelAnimationFrame(request);stage.classList.remove('proofing');delete stage.dataset.effect
 }
 function capture(){
  const list=state.cues.filter(q=>!q.gap),rows=strokeRows(),chosen=rows.find(q=>q===state.cues[picked.active])||rows[0]
  const ix=Math.max(1,list.indexOf(chosen)),prev=list[ix-1]||list[0]
  const next=list[ix]||prev
  if(!next)return
  const source=viewState(false),key=JSON.stringify([trackId,artworkRevision,source.settings,prev.values,next.values,prev.frame,next.frame,state.edition,state.name])
  if(signature===key&&owner===scene)return
  owner=scene
  const pic=canvas(384,216)
  player?.release();player=output(pic,scene,false,true)
  const cfg={...source,settings:{...source.settings,caption:false,cycleLooks:false}}
  bloomFrame=null
  if(isBloom(source)&&!source.cover&&!cfg.settings.signal){
   const index=state.cues.indexOf(next)
   const show=(config,f,override)=>{player.draw(f,config,clock,override);draw(pic)}
   plates=null;showing=null;signature=key
   bloomFrame=kind=>{
    const cfg=viewState(false),cues=structuredClone(state.cues)
    cfg.cues=cues
    const ids=cutTargets()
    const target=index>0?index:1
    if(!cues[target])cues.push({...state.recipe,frame:Math.floor(clock.frames/2),values:prev.values.map(n=>(n+1)%5)})
    const q=cues[target]
    if(!ids.length&&chosen===state.recipe){
     Object.assign(q,{span:state.recipe.span,placement:state.recipe.placement})
     copyTuning(q,state.recipe)
    }
    assignTransition(cues,ids.includes(target)?ids:[target],kind)
    const timing=boundary(cues,target,clock.frames)
    const duration=kind==='cut'?12:Math.max(1,timing.span)
    const start=kind==='cut'?q.frame-6:timing.start
    return {duration,draw:n=>show(cfg,clamp(start+n,0,clock.frames-1),null)}
   }
   show(cfg,prev.frame,prev.values)
   return
  }
  layered=!isBloom(source)&&source.edition==null&&!source.cover&&!cfg.settings.signal&&prev&&next&&!same(prev.values,next.values)
  compose=values=>{player.draw(next.frame,cfg,clock,values);return pic}
  plates=[prev,next].map((q,i)=>{
   const f=clamp(q.frame+(next===prev&&i?Math.floor(clock.frames*.42):0),0,clock.frames-1)
   player.draw(layered?next.frame:f,cfg,clock,q.values)
   const v=canvas(pic.width,pic.height),ctx=v.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(pic,0,0)
   return {v,values:q.values,pixels:new Uint32Array(ctx.getImageData(0,0,v.width,v.height).data.buffer),xy:[0,0],a:null}
  })
  signature=key;current=0;showing=null
 }
 let detailOnly=false,detailKey=''
 function draw(v){
  if(!detailOnly)g.drawImage(v,0,0,picture.width,picture.height)
  drawDetail(v)
 }
 function detail(){
  const rows=strokeRows(),q=rows[0],kind=rows.every(r=>r.cut===q.cut)?q.cut:'mixed'
  const glass=$('durationPanel').querySelector('.transitionLoupe')
  if(!glass||isPaint(kind)||!stage.isConnected)return
  const key=JSON.stringify([signature,kind,q,clock.frames])
  if(key===detailKey&&glass.dataset.ready)return
  detailKey=key
  const split=kind==='mixed'||kind==='cut'||kind==='peel'
  detailOnly=true
  try{
   if(bloomFrame){
    const test=bloomFrame(split?'cut':kind)
    if(split){
     test.draw(0)
     const a=canvas(172,172);a.getContext('2d').drawImage(glass,0,0)
     test.draw(test.duration-1)
     glass.getContext('2d').drawImage(a,0,0,86,172,0,0,86,172)
    }else test.draw(Math.floor(test.duration*.48))
   }else if(plates){
    if(split||kind==='step')drawDetail(plates[0].v,plates[1].v)
    else{
     const render=sampleTransfer({art:{stock:scene.art?.stock||plates[0].v},plate:(_,n)=>plates[n?1:0]})
     const v=render([0,0],[1,0],kind,48384,.49,1,null,null,previewHeading(q),false,strength(q),tearMix(q))?.[0]
     drawDetail(v||plates[0].v)
    }
   }
  }finally{detailOnly=false}
 }
 function preview(kind){
  if(stage.hidden||$('motion').hidden||!state||!scene)return
  capture();detailKey='';if(!plates&&!bloomFrame)return
  const id=++token;cancelAnimationFrame(request);stage.dataset.effect=kind;stage.classList.add('proofing')
  if(bloomFrame){
   const test=bloomFrame(kind)
   let begin=performance.now(),last=-1
   const tick=now=>{
    if(id!==token)return
    if(stage.hidden||$('motion').hidden||document.hidden){stop();return}
    const n=clamp(Math.floor((now-begin)*.024),0,test.duration-1)
    if(last!==n){
     const start=performance.now()
     test.draw(n);last=n
     begin+=Math.max(0,performance.now()-start-42)
    }
    if(n===test.duration-1)return
    request=requestAnimationFrame(tick)
   }
   request=requestAnimationFrame(tick);return
  }
  const q=strokeRows()[0],duration=kind==='cut'?1:Math.max(2,q.span||state.recipe.span||32)
  const startPlate=showing||plates[current],target=1-current,endPlate=plates[target]
  const sequence=layered&&kind==='step'?[{frame:0,cut:'cut',values:plates[current].values},{...q,frame:duration+1,span:duration,placement:'start',cut:'step',values:endPlate.values}]:null
  let previousPose
  const render=sampleTransfer({art:{stock:scene.art?.stock||plates[0].v},plate:(_,n)=>n?endPlate:startPlate})
  let last=-1,begin=performance.now(),finish=0
  const frame=now=>{
   if(id!==token)return
   if(stage.hidden||$('motion').hidden||document.hidden){stop();return}
   const n=Math.floor(Math.max(0,now-begin)*.024)
   if(n>=duration||kind==='cut'){
    draw(endPlate.v);showing=null;current=target
    return
   }
   if(last!==n){
    const a=performance.now(),u=n/duration
    last=n
    if(!n)draw(startPlate.v)
    else if(sequence){
     const pose=poseAt(sequence,duration+1+n,album.order,duration*3+4,album.panelIds)
     if(!previousPose||!same(previousPose,pose)){draw(compose(pose));previousPose=pose}
    }else if(kind==='step'){
     draw(startPlate.v)
     for(const [i,k] of [1,4,3,2,0,5].entries())if(u>i/6){
      const w=endPlate.v.width/3,h=endPlate.v.height/2,x=(k%3)*w,y=(k>2?1:0)*h
      g.drawImage(endPlate.v,x,y,w,h,x,y,w,h)
     }
    }else{
     const v=render([0,0],[1,0],kind,48384,u,1,null,null,previewHeading({...q,cut:kind}),false,strength({...q,cut:kind}),tearMix(q))?.[0]
     if(v)draw(v)
    }
    showing={v:picture,xy:[0,0],a:null,pixels:new Uint32Array(g.getImageData(0,0,picture.width,picture.height).data.buffer)}
    begin+=Math.max(0,performance.now()-a-42)
   }
   request=requestAnimationFrame(frame)
  }
  request=requestAnimationFrame(frame)
 }
 function refresh(){
  if($('motion').hidden||!ready){if(owner!==scene){stop();g.clearRect(0,0,picture.width,picture.height);signature=null;plates=null}return}
  const old=signature;capture()
  if(old!==signature){stop();if(plates)draw(plates[0].v)}
  detail()
 }
 function leave(){
  if(!stage.dataset.effect)return
  stop();showing=null;current=0;detailKey=''
  if(!$('motion').hidden)detail()
 }
 decorate($('cutType'),2,preview,leave)
 for(const b of $('cutType').children){
  b.addEventListener('pointerleave',leave);b.addEventListener('blur',leave)
 }
 stop()
 $('setTransition').onclick=()=>{
  const q=strokeRows().find(x=>x===state.cues[picked.active])||strokeRows()[0]
  if(q===state.recipe||q.pin)return
  before();Object.assign(state.recipe,{cut:q.cut,span:q.span||state.recipe.span,placement:q.placement||'center'});copyTuning(state.recipe,q);if(q.stroke)state.recipe.stroke={...q.stroke};save();syncCut();status('Transition Default Saved')
 }
 return {refresh,stop,select(key){const i=buttons.findIndex(x=>x.id===key+'Open');if(i>=0)chooseLayer(i)}}
}

// Use the Records rail curve for inspector-only travel as well. Resize
// the viewport continuously, keeping the inspector at its native width.
let railRide
function finishRail(){
 if(!railRide)return
 const {motion,closed,panel,main}=railRide
 railRide=null
 document.body.classList.toggle('hideSide',closed)
 panel.style.removeProperty('width')
 main.classList.remove('railRide')
 motion.cancel()
 pressed($('sideToggle'),closed)
 queuePixels();mark()
}
function toggleRail(){
 if(railRide){
  railRide.closed=!railRide.closed
  pressed($('sideToggle'),railRide.closed)
  railRide.motion.reverse()
  return
 }
 const panel=document.querySelector('main>aside'),main=panel.parentElement
 const closed=!document.body.classList.contains('hideSide')
 pressed($('sideToggle'),closed)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const stacked=getComputedStyle(main).display!=='grid'
 const stage=$('stage')
 const before=stage.getBoundingClientRect().height
 document.body.classList.remove('hideSide')
 if(!closed&&outputMode)outputPanel()
 if(reduced||!panel.offsetWidth){
  document.body.classList.toggle('hideSide',closed);mark();return
 }
 const width=panel.getBoundingClientRect().width
 const h=stage.getBoundingClientRect().height
 const end=closed?main.clientHeight:before
 if(!stacked)panel.style.width=width+'px'
 main.classList.add('railRide')
 const frames=Array.from({length:41},(_,i)=>{
  const u=railProgress(i/40)
  return stacked?{height:(h+(end-h)*u)+'px'}:
   {gridTemplateColumns:'minmax(0,1fr) '+width*(1-u)+'px'}
 })
 const motion=(stacked?stage:main).animate(frames,{duration:travelDuration*.68,direction:closed?'normal':'reverse',fill:'both'})
 railRide={motion,closed,panel,main}
 motion.onfinish=()=>{if(railRide?.motion===motion)finishRail()}
}
window.addEventListener('resize',finishRail)
function setupBeta(){
 const nav=$('sideToggle').closest('nav'),side=$('sideToggle').parentNode
 const help=$('help').parentNode
 nav.insertBefore(side.previousElementSibling,help)
 nav.insertBefore(side,help.previousElementSibling)
 side.prepend($('mapSong'))
 side.setAttribute('aria-label','Workspace')
 const output=$('exportOpen').parentNode
 output.classList.add('outputCommands')
 const bar=nav.parentNode
 const align=()=>bar.style.setProperty('--out-width',output.offsetWidth+'px')
 new ResizeObserver(align).observe(output);align()

 settlePanels()
 flowPanel=makeFlow({activate,state:()=>state,clock,activeId,slider,before,save,mark,sync,seek,loop:passage47,finish:stopPreview,reviewing:()=>audition?.kind==='flow',status,outputs})

 $('cutAlignment').prepend(placementBar())
 bindType();motionDemo=setupMotionReview()
 inkGroup('signalColors',$('visualizers'),[['visPaper','Paper'],['visInk','Signal'],['visAccent','Accent']])
 inkGroup('petalColors',$('bloomPanel').querySelector('.section'),[['bloomPaper','Sky'],['petalInk','Petals'],['orbitInk','Orbit']])
 inkGroup('surfaceColors',$('masterDial'),[['surfaceInk','Surface Tint']])
 lyricDemo=buildType({pick,openInk,get(){
  const s={...state.settings,...profile(state,activeId()).own,...(artistPreview||{}),...colorDraft}
  const l=inspectorLine()||(picked.track==='lines'?state.lines[picked.active]:null)||state.lines[0]
  s.board={...s.board,id:activeId()};return {state,s,l,frame:clock.frame,playing:clock.playing}
 },edit(fn,live=false,global=false){
  if(!inkDrag)before()
  inkDrag=live
  const s=global?state.settings:currentSettings()
  fn(s);state.settings.caption=true
  if(!live){save();sync()}else lyricDemo?.frame()
  mark()
 },chain,addControls,hover(i){hoverLyric=i;lineField()}})
 setView(storage('view','both'));bindOutputs();
 for(const b of all('button[data-view]'))b.onclick=()=>{setView(b.dataset.view);if(outputMode)viewport?.preview();if(ready){save();sync();if(outputMode)outputPanel()}};
 $('collect').onclick=async()=>{
  if(!ready||exporting||take)return;
  $('collect').disabled=true;
  try{await packProject()}catch(err){warn(err)}finally{$('collect').disabled=false}
 };
 $('projectMenu').onclick=()=>projects();$('exportOpen').onclick=()=>exportPanel();
 $('sheetClose').onclick=closeSheet;popup.oncancel=e=>{e.preventDefault();if(!exporting)closeSheet()};
 popup.onclick=e=>{
  if(e.target!==popup)return;const r=popup.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()
 };
 const handle=popup.firstElementChild;let grab=null;
 window.addEventListener('resize',()=>{
  resizeWave(storage('audioHeight',0));
  if(popup.open)nearby.resize()
 });
 handle.style.touchAction='none';handle.style.cursor='move';
 handle.onpointerdown=e=>{
  if(e.target.closest('button,summary'))return;
  const r=popup.getBoundingClientRect();grab=[e.clientX-r.x,e.clientY-r.y];
  handle.setPointerCapture(e.pointerId);
 };
 handle.onpointermove=e=>{
  if(!grab)return;
  nearby.drag();Object.assign(popup.style,{position:'fixed',margin:'0',inset:'auto',left:clamp(e.clientX-grab[0],0,Math.max(0,innerWidth-popup.offsetWidth))+'px',top:clamp(e.clientY-grab[1],0,Math.max(0,innerHeight-popup.offsetHeight))+'px'})
 };
 handle.onlostpointercapture=()=>grab=null;
 handle.ondblclick=e=>{if(!e.target.closest('button,summary'))nearby.reset()};
 installDock();
 for(const [id,css] of [['sideToggle','hideSide'],['deckToggle','hideDeck']]){
  $(id).onclick=id==='sideToggle'?toggleRail:()=>{finishRail();const on=document.body.classList.toggle(css);pressed($(id),on);mark()}
 }
 $('pin').onclick=togglePin;$('auto').onclick=()=>generate(false);$('range').onclick=()=>generate(true);
 $('edit').onclick=()=>{stopPreview(false);pause()};$('perform').onclick=arm;
 $('inkTheme').onclick=()=>{before();state.settings.lightInk=!state.settings.lightInk;save();sync();paintBank()};
 choices($('spectrum'),'Waveform Style',waves,'waveIcons',storage('wave',1));
 const spectrum=$('spectrum'),cycle=$('waveCycle')
 function labelGraph(){
  const i=spectrum.selectedIndex
  cycle.replaceChildren(spectrum.children[i].querySelector('svg').cloneNode(true))
  const name=waves[i][3]+' · Click for '+waves[(i+1)%waves.length][3]+' · Shift + click for previous · Hold for all styles'
  label(cycle,name);cycle.setAttribute('aria-label',name)
 }
 configureButton(cycle,{hint:'Waveform style',toggle:(_,e)=>{
  spectrum.selectedIndex=(spectrum.selectedIndex+(e.shiftKey?3:1))%4;spectrum.onchange()
 },open:()=>{
  const r=cycle.getBoundingClientRect()
  openMenu({clientX:r.left-85,clientY:r.top-125,target:cycle},'Waveform',[],quickTools('wave',0))
  $('quickMenu').classList.add('wavePicker')
 }})
 spectrum.onchange=()=>{put('wave',spectrum.selectedIndex);labelGraph();ui.graph()}
 labelGraph()
 const grip=$('grip');let lift=null;
 function resizeWave(h){
  const root=document.documentElement;
  if(h)root.style.setProperty('--audioH',clamp(Math.round(h),28,Math.max(45,innerHeight*.35))+'px');
  else root.style.removeProperty('--audioH');
  if(ui)requestAnimationFrame(()=>ui.graph())
 }
 resizeWave(storage('audioHeight',0));grip.tabIndex=0;
 grip.onpointerdown=e=>{
  e.preventDefault();lift=[e.clientY,$('wave').clientHeight];grip.setPointerCapture(e.pointerId)
 };
 grip.onpointermove=e=>{if(lift)resizeWave(lift[1]+lift[0]-e.clientY)};
 grip.onlostpointercapture=()=>{lift=null;put('audioHeight',$('wave').clientHeight)};
 grip.ondblclick=()=>{resizeWave(0);put('audioHeight',0)};
 grip.onkeydown=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){resizeWave($('wave').clientHeight+(e.key==='ArrowUp'?12:-12));e.stopPropagation();e.preventDefault()}};
 // iPadOS Files may grey out custom extensions before Studio can validate them.
 if(touchFiles)$('projectFile').removeAttribute('accept')
 for(const k of ['projectFile','imageFile','sheetFile'])$(k).onchange=e=>{
  const files=Array.from(e.target.files);e.target.value=''
  if(!files.length)return
  importFiles(files)
 };
 bindSheet();
 $('review').oncontextmenu=e=>{
  e.preventDefault()
  const rows=picked.track==='lines'?picked.ids.filter(i=>state.lines[i]&&needsReview(state.lines[i])):[]
  const approve=list=>{before();for(const l of list)confirmReading(l);save();refreshLyrics();ui.icons();mark();guide36?.notify('review')}
  openMenu(e,'Confirm timing and lock',[
   {name:'Selected lines',key:String(rows.length),glyph:'check',off:!rows.length,fn:()=>approve(rows.map(i=>state.lines[i]))},
   {name:'All flagged lines',key:'',glyph:'all',fn:()=>approve(state.lines.filter(needsReview))}
  ])
 }
 $('review').onclick=()=>{
  let i=state.lines.findIndex(l=>l.review&&l.frame>=clock.frame);if(i<0)i=state.lines.findIndex(needsReview);
  if(i>=0)editLyric(i)
 };
 $('newLine').onclick=$('plusLyric').onclick=()=>editLyric(0,true);
 $('lineEdit').onclick=()=>editLyric(state.lines.indexOf(lineAt(state,clock.frame)));
 for(const [id,track,name] of [['looksOpen','cues','looks'],['lyricsOpen','lines','lyrics']])$(id).onclick=()=>{
  if(picked.track!==track)choose(emptyPick(track));
  rackTab(name)
 };

}

init().catch(err=>{
 console.error(err)
 $('busy').hidden=false;$('startMessage').textContent='Studio failed to initialize. '+err.message; $('busy').textContent=pages?'Studio could not start. Refresh the page.':'Studio could not start. '+err.message

});

// Local, same-page module API for trusted automation. No server endpoint,
// message listener, remote script execution, file write or implicit export.
import {applyPlan,inspectState,catalog} from './modules/creative.js';
function studioPlan(plan,commit){
 if(!ready)throw Error('Wait for the artwork and audio to finish loading');
 if(commit&&(take||exporting||armed||audition||ui.busy()||scoreUI.busy()||adjusting()||rangeUI?.active()||popup.open||keys.active()||$('details').open))
  throw Error('Finish the current edit, preview or export before applying a plan');
 const result=applyPlan(state,plan,{frames:clock.frames,attacks:clock.attacks});
 if(commit&&result.report.changed){
  pause();before();hidePalette();lettering.clear();closeMenu();live=null;
  state=result.state;selected=levelAt(state.cues,clock.frame);picked=emptyPick();
  updateBoards();if(outputMode)outputPanel();save();ui.icons();sync();paintBank();mark()
 }
 return result.report
}
export const studio=Object.freeze({
 catalog(){return isBloom(state)?{...catalog(),album:bloomId,looks:structuredClone(bloomLooks),slots:petals.slice()}:catalog()},
 inspect(){if(!ready)throw Error('Studio is loading');return inspectState(state,clock.frames)},
 preview:plan=>studioPlan(plan,false),
 apply:plan=>studioPlan(plan,true)
});

import {conform,flowMap} from './modules/arrangement.js'
import {editions,defaultsFor,isEdition,colors,plate,print as editionPrint} from './modules/editions.js'
import {preparePress,warmPress,createPrintSurface} from './modules/press.js'
const stock=editions()
function seedEdition(s,a,n=clock.frames){
 s.edition=a.edition;s.name=a.name;s.artist=a.by
 Object.assign(s.settings,defaultsFor(a.edition),{face:a.faceIndex,caption:!!a.lines.length,lyricMode:true,place:'flat',lyricMotion:[2,3,8].includes(a.edition-30)?'karaoke':[0,9,12].includes(a.edition-30)?'press':'hold',size:45,lift:0,texture:22,flecks:0,print:4,wiggle:0})
 s.sections=['Intro','Verse','Chorus','Outro'].map((label,i)=>newPart(s,label,Math.floor(i*n/4),Math.floor((i+1)*n/4)))
 s.lines=a.lines.map((text,i)=>({text,id:a.id+'-line-'+i,frame:Math.floor(n*(i+.4)/5),end:Math.floor(n*(i+1.35)/5)}))
}
// This identifier belongs exclusively to the bundled recording. Replacements
// and user imports receive independent IDs and never inherit the stock analysis.
async function backgroundAnalysis(data){
 // Copy just the analysis channels. Never detach the live AudioBuffer.
 if(typeof Worker==='undefined'||data.duration<4||data.length>12000000)return analyze(data)
 let worker
 try{
  worker=new Worker(new URL('./modules/analysis-worker.js',import.meta.url),{type:'module'})
  const channels=Array.from({length:Math.min(2,data.numberOfChannels)},(_,k)=>data.getChannelData(k).slice())
  return await new Promise((ok,fail)=>{
   worker.onmessage=e=>e.data.N?ok(e.data):fail()
   worker.onerror=e=>{e.preventDefault();fail()}
   worker.onmessageerror=fail
   worker.postMessage({channels,duration:data.duration,sampleRate:data.sampleRate},channels.map(x=>x.buffer))
  })
 }catch{return analyze(data)}finally{worker?.terminate()}
}
async function decodeRecording(file,id){
 const result=await clock.decode(file)
 const key=id===masterId&&file.size===67450538?root+'analysis:8203502663ab486e:v1:'+result.data.sampleRate:
  isEdition(id)?root+'analysis:'+id+':'+file.size+':v1:'+result.data.sampleRate:null
 const cached=key&&await media.get(key).catch(()=>null)
 const n=Math.ceil(result.duration*24)
 if(cached?.N===n&&cached.xy?.length===n*240&&cached.bands?.length===80*n&&cached.levels?.length===5*n)result.features=cached
 else{
  result.features=await backgroundAnalysis(result.data)
  if(key)media.put(key,result.features).catch(()=>{})
 }
 result.beats=pulseGrid(result.attacks,Math.ceil(result.duration*24),24)
 return result
}
// Keep at most two neighbours decoded. The actual clock changes only on commit.
const nextRecordings=new Map()
function prepareEdition(id){
 if(!id||id===trackId||retiredFactory(id))return
 if(nextRecordings.has(id)){
  const hot=nextRecordings.get(id);nextRecordings.delete(id);nextRecordings.set(id,hot);return hot
 }
 const a=stock.find(x=>x.id===id)
 const job=(async()=>{
  if(!a){
   const file=await media.get(root+'audio:'+id)
   return file?{file,decoded:await decodeRecording(file,id)}:null
  }
  const track=a.recording
  const [,res]=await Promise.all([a.prepare(),fetch(new URL('../albums/editions/'+(track===28?'undertow':track)+'.mp3',import.meta.url))])
  if(!res.ok)throw Error('Missing example recording')
  const file=new File([await res.blob()],a.title+'.mp3',{type:'audio/mpeg'})
  return {file,decoded:await decodeRecording(file,id)}
 })()
 if(nextRecordings.size>=2)nextRecordings.delete(nextRecordings.keys().next().value)
 nextRecordings.set(id,job)
 job.catch(()=>{if(nextRecordings.get(id)===job)nextRecordings.delete(id)})
 return job
}
async function openEdition(id,reset=false,seq=++newTrack){
 if(trackId===id&&!reset){closeSheet();return}
 if(reset)nextRecordings.delete(id)
 const end=window.recordsBridge?null:loadingStart(stock.find(x=>x.id===id)?.title||'example')
 let entry
 try{entry=id===trackId?{file:sourceFile}:await prepareEdition(id)}
 finally{end?.()}
 if(!entry||seq!==newTrack)return
 nextRecordings.delete(id);closeSheet()
 await setSong(entry.file,false,{id,reset,local:!!window.recordsBridge,decoded:entry.decoded},seq)
}
function editionCatalog(){
 return editions().map(a=>{
  const saved=a.id===trackId?state:editionCache.get(a.id)
  if(saved){
   a.title=a.song=a.name=saved.name;a.by=saved.artist??a.by
   a.proof=edge=>{
    const master=coverId(saved),cfg=resolved(saved,master,a.frames),b=cfg.settings.board
    const zoom=localFrame(saved,master,'Zoom')/100
    const t=saved.coverFrame??0
    const phase=b.loop?((t-b.start)%b.count+b.count)%b.count/b.count:t/a.frames*Math.max(1,Math.round(a.frames/288))
    if(zoom===1)return editionPrint(a.edition,edge,cfg.settings,phase,saved.name,saved.artist)
    const c=canvas(edge,edge),g=c.getContext('2d')
    const pos=(k,size)=>edge*((1-zoom)*.5+(zoom-1)*size/Math.min(b.width,b.height)*localFrame(saved,master,k)/200)
    g.translate(pos('X',b.width),pos('Y',b.height));g.scale(edge*zoom/1000,edge*zoom/1000)
    plate(g,a.edition,cfg.settings,phase,saved.name,saved.artist)
    return c
   }
  }
  return a
 })
}
const editionCache=new Map()
async function warmEditions(){
 const known=library.recent().filter(x=>isEdition(x.id)&&x.id!==trackId&&!editionCache.has(x.id))
 await Promise.all(known.map(async x=>{const r=await library.recall(x.id);if(r.state){await preparePrint(r.state.settings.sleevePattern).catch(()=>{});editionCache.set(x.id,r.state)}}))
}
function syncEdition(){
 const box=$('editionTools'),i=state.edition
 document.body.classList.toggle('edition',i!=null)
 box.hidden=i==null
 if(i==null)return
 const s=state.settings
 if(box.dataset.edition!==String(i)){
  box.replaceChildren();box.dataset.edition=i
  $('editionMotion').replaceChildren(E('b','','Artwork Motion'))
  const row=E('div','section');row.append(E('b','','Artwork'),act('Reset',()=>{before();delete state.settings.sleevePattern;Object.assign(state.settings,defaultsFor(state.edition),{signal:0,artPaper:-1,artInk:-1,artAccent:-1});state.cover=false;save();mark();sync()},'reset'))
  box.append(row)
  const picker=E('select');picker.id='printDesign';picker.setAttribute('aria-label','Cover Design')
  designs.forEach((name,k)=>picker.add(new Option(i>=30&&k===0?stock[i-30].title:name,k)))
  picker.onchange=async()=>{
   const design=+picker.value,base=state
   if(design>=1&&design<=4)try{await oldPrints()}catch(e){syncEdition();return warn(e)}
   if(base!==state||design!==+picker.value)return
   before();delete state.settings.sleevePattern;state.cover=false
   Object.assign(state.settings,{design:+picker.value,showMotif:1,signal:0})
   save();mark();sync();queuePreview()
  }
  box.append(picker)
  if(i>=30){
   const a=stock[i-30],help=E('details','printMethod')
   help.append(E('summary','','How it’s made'),E('p','',a.method+' The title uses '+a.face+'. Toggle Typography and Illustration to inspect the layers.'))
   const song=E('input');song.type='file';song.accept=$('audioFile').accept;song.hidden=true
   song.onchange=async()=>{
    const file=song.files[0];song.value=''
    if(!file||i!==state.edition||!ready||take||exporting)return
    const done=loadingStart(file.name)
    try{
     const copy=structuredClone(state)
     copy.lines=[];copy.words=[];copy.sections=[];copy.sheetDraft='';copy.sourceText=''
     copy.name=file.name.replace(/\.[^.]+$/,'')||copy.name
     copy.artist='';copy.range=null;delete copy.coverFrame
     const id=newId(),seq=++newTrack
     const decoded=await decodeRecording(file,id)
     if(seq!==newTrack)return
     const linked=conform(copy,clock.frames,Math.ceil(decoded.duration*24))
     if(await setSong(file,false,{id,state:linked,decoded,art:artFile,font:fontFile},seq))
      status('New project created with this design')
    }catch(e){warn(e)}finally{done()}
   }
   help.append(act('Use with My Song',()=>song.click(),'wave'),song)
   box.append(help)
  }
  const printCurrent=act('Print Timeline Pattern',async()=>{
   const v=stylings.sync()
   if(!v.styled)return status('Choose a Timeline Color First')
   try{await stylings.applyPattern(v)}catch(e){warn(e)}
  },'layers')
  box.append(printCurrent)
  for(const k of ['name','artist']){
   const text=E('input');text.type='text';text.dataset.jacket=k;text.maxLength=90
   text.setAttribute('aria-label',k==='name'?'Cover Title':'Artist')
   text.onchange=()=>{
    if(!text.value.trim()){text.value=state[k];return}
    before();state[k]=text.value.trim();save();noteHere();sync();mark();queuePreview()
   }
   box.append(text)
  }
  const swatches=E('div','editionSwatches')
  for(let n=0;n<6;n++){
   const key=(i>=30?30:0)+(i+n*7)%30,[paper,ink,accent]=colors(key)
   const b=act('',()=>{before();Object.assign(state.settings,{palette:key,artPaper:-1,artInk:-1,artAccent:-1});state.settings.signal=0;albumPalette(state,clock.cover);save();ui?.graph();mark();syncEdition();updateInks();queuePreview()})
   b.setAttribute('aria-label','Palette '+(n+1));b.dataset.ink=key;b.style.background='linear-gradient(120deg,'+paper+' 44%,'+ink+' 44% 76%,'+accent+' 76%)';swatches.append(b)
  }
  box.append(swatches)
  inkGroup('printColors',swatches,[['artPaper','Paper'],['artInk','Ink'],['artAccent','Accent']])
  for(const [key,title] of [['showType','Typography'],['showMotif','Illustration']]){
   const b=act(title,()=>{before();state.settings[key]=+!state.settings[key];save();mark();syncEdition()},'eye')
   b.dataset.layer=key;box.append(b)
  }
  for(const [key,title,min,max] of [['motifScale','Scale',20,175],['plateX','Horizontal',-400,400],['plateY','Vertical',-400,400],['amount','Motion',0,100],['speed','Cycles',0,6],['response','Audio',0,100],['depth','Depth',0,100]]){
   const label=E('label','editionDial'),read=E('output'),d=E('input');label.append(E('span','',title));d.type='range';d.min=min;d.max=max;d.dataset.editionKey=key
   d.setAttribute('aria-label',title)
   bindContextRange(d,({motifScale:100,plateX:0,plateY:0})[key])
   const syncFill=()=>d.style.setProperty('--fill',100*(d.value-min)/(max-min)+'%')
   d.addEventListener('input',syncFill);d.syncFill=syncFill
   let first=true
   d.oninput=()=>{if(first)before();first=false;state.settings[key]=+d.value;read.textContent=d.value;mark()}
   d.onchange=()=>{first=true;save();queuePreview()};label.append(d,read);$(['amount','speed','response','depth'].includes(key)?'editionMotion':'editionTools').append(label)
  }
 }
 $('printDesign').value=s.sleevePattern?'':s.design??0
 if(s.sleevePattern&&!$('printDesign').querySelector('[disabled]')){
  const opt=new Option('Timeline Pattern','');opt.disabled=true;$('printDesign').add(opt);$('printDesign').value=''
 }
 for(const text of box.querySelectorAll('[data-jacket]'))if(document.activeElement!==text)text.value=state[text.dataset.jacket]||''
 $('songTitle').textContent=state.name;$('projectTitle').textContent=state.artist||(state.edition!=null?'':album.title)
 for(const b of box.querySelectorAll('[data-ink]'))pressed(b,+b.dataset.ink===s.palette)
 for(const b of box.querySelectorAll('[data-layer]'))pressed(b,!!s[b.dataset.layer])
 for(const d of document.querySelectorAll('[data-edition-key]')){
  d.nextSibling.textContent=d.value=s[d.dataset.editionKey];d.syncFill()
  if(['response','depth'].includes(d.dataset.editionKey))d.parentElement.hidden=!!s.sleevePattern||(!(i>=30&&!s.design)&&(!s.design||(d.dataset.editionKey==='depth'?![1,5,6,7,8,9,10].includes(s.design):![1,2,4,8,11,13,14,15,16].includes(s.design))))
 }
}
import {masterId,recordedFrames,legacyTest} from './modules/legacy.js'
const homeId='american-fable-02-210'
// Membership belongs to a library entry, never to its duplicates or recovery snapshots.
const listed=id=>id!==bloomId&&!retiredFactory(id)&&storage('records.include.'+id,id===masterId||id===storage('primary27',masterId)||pages&&id===storage('pagesFable',''))===true
const include=(id,on)=>put('records.include.'+id,!!on)
// Only the old test entries are retired. The audio, history and raw projects
// remain available through Trash. Restoring a card is a permanent opt-in.
function upgradeLibrary481(){
 if(storage('library481',false))return
 const items=library.recent(),retire=items.filter(legacyTest).map(x=>x.id)
 const home=storage('primary27',masterId)
 if(home===homeId||retiredFactory(home)||home==='edition-28'||retire.includes(home)||library.recent(true).some(x=>x.id===home))put('primary27',masterId)
 try{
  if(retire.length)library.trash(retire,true)
  put('library481',true)
 }catch(e){issue(e.message)}
}
// Private projects remain in the browser's existing media store. A stale
// pointer must never reset an edit to the factory defaults or block startup.
function workspaceReady(on){
 document.body.classList.toggle('vacant',!on)
 $('startStudio').hidden=on
 for(const el of document.querySelectorAll('main>aside,#deck,#stage>:not(#startStudio),#collect,#undo,#redo,#recordsOpen,#mapSong,#exportOpen,#information,#sideToggle'))el.inert=!on
 if(!on){clock.duration=0;$('busy').hidden=true}
}
function bindStart(){
 workspaceReady(false)
 $('startFile').onclick=()=>$('projectFile').click()
 $('startLibrary').onclick=()=>projects().catch(warn)
 $('startExamples').onclick=()=>projects('examples').catch(warn)
 for(const el of $('startStudio').querySelectorAll('button'))el.disabled=false
}
let pressWarm=false,pendingLoad=0
function loadingStart(name){
 const ticket=++pendingLoad,txt='Opening '+name+'…'
 const feedback=popup.open&&body.querySelector('.libraryHint')
 if(feedback)feedback.textContent=txt
 else if(!ready)$('startMessage').textContent=txt
 else status(txt)
 return ()=>{if(ticket===pendingLoad&&$('startMessage').textContent===txt)$('startMessage').textContent=''}
}
async function closeProject(){
 if(!ready||exporting||take||window.recordsBridge)return
 saveDesk(true);await library.flush();await library.versions.flush()
 if($('collect').dataset.save==='warning'&&!confirm('Local storage may be incomplete. Close without downloading a copy?'))return
 ++newTrack;pause();cancelScan();closeSheet()
 put('session48',null);put('track',null);put('pagesProject',null)
 try{sessionStorage.removeItem(root+'working')}catch{}
 const u=new URL(location.href)
 for(const k of ['master','practice','demo','project','example','rehearsal'])u.searchParams.delete(k)
 window.history.replaceState(null,'',u)
 location.reload()
}
async function startup(){
 const params=new URLSearchParams(location.search)
 // A recorded intent is separate from the pre-48.26 last-used and demo keys.
 for(const k of ['pagesProject','track'])if(storage(k,null)===bloomId||retiredFactory(storage(k,null)))put(k,null)
 if(practice36)return openEdition(stock[0].id)
 if(params.has('rehearsal'))return official(homeId)
 if(!pages&&params.has('master'))return official(masterId)
 let working
 try{working=sessionStorage.getItem(root+'working')}catch{}
 const explicit=params.get('project')||params.get('example')
 const nav=performance.getEntriesByType('navigation')[0]?.type
 const recovery=storage('session48',null)
 const resumeTab=(nav==='reload'||nav==='back_forward')&&working
 const id=explicit||resumeTab||recovery
 if(!id||id===bloomId||retiredFactory(id))return
 if(!explicit&&!resumeTab&&recovery){
  const el=$('startMessage')
  el.textContent='An unfinished session is available. '
  el.append(act('Recover',()=>{el.textContent='';resume(id).catch(warn)}),act('Dismiss',()=>{put('session48',null);el.replaceChildren()}))
  return
 }
 return resume(id)
}
async function resume(id){
 if(isEdition(id))return openEdition(id)
 if(id===homeId||id===masterId&&!pages)return official(id)
 const item=library.recent().find(x=>x.id===id&&!x.template)
 if(!item||!await media.get(root+'audio:'+id))throw Error('Project unavailable on this device. Open a saved copy from Files.')
 return switchProject(id)
}
function rehearsalSilence(){
 // Same 210-second, mono 8-bit silence as the offline rehearsal.
 const pcm=new Uint8Array(210*8000).fill(128)
 const header=new DataView(new ArrayBuffer(44))
 for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])
  for(let k=0;k<s.length;k++)header.setUint8(i+k,s.charCodeAt(k))
 for(const [i,v] of [[4,36+pcm.length],[16,16],[24,8000],[28,8000],[40,pcm.length]])header.setUint32(i,v,true)
 for(const [i,v] of [[20,1],[22,1],[32,1],[34,8]])header.setUint16(i,v,true)
 return new File([header.buffer,pcm],'American Fable · Untimed.wav',{type:'audio/wav'})
}
async function official(id=masterId,seq=++newTrack){
 if(ready&&trackId===id){closeSheet();return}
 const stored=await media.get(root+'audio:'+id)
 if(seq!==newTrack)return
 if(stored){
  closeSheet()
  return setSong(stored,false,{id,local:true},seq)
 }
 if(id!==masterId&&id!==homeId)return official(masterId,seq)
 const recorded=id===masterId
 await prepareLandscape()
 const {rehearse}=await import('./modules/rehearsal.js')
 if(seq!==newTrack)return
 if(pages){
  if(recorded){
   put('pagesFable',null)
   throw Error('This browser no longer has the recording. Open your local .avs project again.')
  }
  closeSheet()
  return setSong(rehearsalSilence(),false,{id,state:rehearse(freshSong(id,5040))},seq)
 }
 const res=await fetch(new URL('../albums/american-fable/'+(recorded?'master':'rehearsal')+'.wav',import.meta.url))
 if(!res.ok)throw Error('Extract the complete American Fable album folder.')
 // The dedicated desktop package pairs the user's project metadata with
 // its original recording. The local library path above always takes priority.
 let s
 if(recorded&&document.documentElement.hasAttribute('data-private-master')){
  const seed=await fetch(new URL('../albums/american-fable/seed.private.json',import.meta.url),{cache:'no-store'})
  if(!seed.ok)throw Error('The private project is missing. Extract the full Studio folder.')
  const pack=await seed.json()
  if(!pack.version!==1||pack.album!==album.id||pack.frames!==recordedFrames||!pack.state?.settings)throw Error('Check the private project and recording.')
  s=pack.state
 }else s=recorded?master(freshSong(id,recordedFrames)):rehearse(freshSong(id,5040))
 const file=new File([await res.blob()],recorded?'American Fable.wav':'American Fable · Untimed.wav',{type:'audio/wav'})
 if(seq!==newTrack)return
 closeSheet()
 await setSong(file,false,{id,state:s},seq)
}
async function replaceSong(file){
 if(!file||exporting||take)return
 if(state.sheetDraft!=null&&state.sheetDraft!==sheetText(state))throw Error('Apply your lyric draft first.')
 const old=trackId,wasListed=listed(old),primary=trackId===storage('primary27',masterId),id=newId()
 library.checkpoint('Before recording');closeSheet()
 await setSong(file,false,{id,replace:true,art:artFile,font:fontFile})
 if(trackId===id){
  include(id,wasListed);include(old,false)
  if(primary)put('primary27',id)
 }
 if(trackId===id&&state.lines.length){
  if(state.lines.some(x=>x.locked||x.pin)){status('Timing scaled in copy · review locked lines');return true}
  state.conforming=true;startScan(sheetText(state))
 }
 return trackId===id
}
function incoming(file){return ready&&state.awaitingAudio?replaceSong(file).catch(warn):setSong(file,false,{id:newId(),importAudio:true})}
// Song Map. The section index stays visible while the right pane changes.
// Navigation uses the same frame IDs and Look links as the editor.
function mapSong(){
 if(!ready||take||exporting)return
 pause();sheet('Song Map');guide36?.notify('map')
 body.classList.add('songIndex')
 const input=E('input');input.type='file';input.accept='audio/*'
 input.onchange=()=>replaceSong(input.files[0]).catch(warn)
 const tools=E('div','mapTools'),sources=E('div','mapSources')
 const panes=E('div','mapPanes'),index=E('div','partList'),verses=E('div','lineList')
 const picker=E('div','pick26');picker.hidden=true
 const quick=E('div','mapQuick'),strip=E('div','mapSwatches')
 const now=E('small','mapClock',code(clock.frame,24).slice(0,-3)+' / '+code(clock.frames,24).slice(0,-3))
 body.append(tools,panes,picker,quick)
 quick.append(strip)
 const sourceMenu=E('details','mapSourceMenu'),summary=E('summary')
 summary.append(E('span','',titleHere()))
 playbackBadge(summary)
 summary.title='Switch project'
 sourceMenu.append(summary,sources)
 $('sheetTitle').append(sourceMenu,now)
 function outside(e){if(!sourceMenu.contains(e.target))sourceMenu.open=false}
 popup.addEventListener('click',outside)

 for(const [id,title] of [[masterId,'American Fable']]){
  const localId=pages&&id===masterId?storage('pagesFable',masterId):id
  const pickFile=pages&&id===masterId&&!library.recent().some(x=>x.id===localId)
  const source=act(pickFile?title+'…':title,()=>{
   if(pickFile){closeSheet();return $('projectFile').click()}
   return official(localId)
  })
  if(pickFile)label(source,'Open American-Fable.avs from this device')
  source.setAttribute('aria-pressed',String(trackId===localId))
  const time=E('small','mapTime')
  source.classList.add('mapSource')
  source.append(time)
  const duration=seconds=>{
   const n=Math.round(seconds)
   time.textContent=n>0?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):'—'
  }
  const item=library.recent().find(x=>x.id===localId)
  duration(trackId===localId?clock.duration:item?.frames/24||(!pickFile&&id===masterId?recordedFrames/24:0))
  sources.append(source)
 }
 function tool(glyph,tip,fn){
  const b=act(tip.split(' · ')[0],fn,glyph)
  label(b,tip);tools.append(b);return b
 }
 tool('upload','Attach Audio · Align a new project to this recording and keep the original in Projects',()=>input.click())
 tool('addCue','Fill Gaps · Generate Looks in open spaces and protect pinned cues',()=>{
  before();state.cues=sequence(state,clock,0,clock.frames,'fill');save();sync();ui.icons();mark();closeSheet()
 })

 const style=tool('type','Label Style',()=>{
  const v=!storage('outline',false);put('outline',v);document.body.classList.toggle('outline26',v);styleStatus()
 })
 function styleStatus(){
  const v=storage('outline',false)
  style.setAttribute('aria-pressed',String(v))
  label(style,'Label Style · '+(v?'Outline. Click for solid labels.':'Solid. Click for outlined labels.'))
 }
 styleStatus()
 const timing=tool('chainCue','Timing Link · Follow a word, lyric, beat or marker',()=>{
  const i=levelAt(state.cues,clock.frame)
  if(state.cues[i]?.gap||state.cues[i]?.pin)return
  selected=i;timingLink()
 })
 const playingCue=state.cues[levelAt(state.cues,clock.frame)]
 timing.disabled=!playingCue||playingCue.gap||playingCue.pin
 if(state.awaitingAudio)hint('Silent rehearsal · Attach audio to align a separate copy.')
 const heading=E('div','mapHeading'),title=E('strong','','Lyrics'),count=E('small')
 const left=E('div','mapParts'),right=E('div','mapLyrics'),leftHead=E('div','mapHeading')
 heading.append(title,count);leftHead.append(E('strong','','Sections'),E('small','','Look'))
 left.append(leftHead,index);right.append(heading,verses);panes.append(left,right)
 const sections=[...state.sections].sort((a,b)=>a.from-b.from)
 const groups=sections.map(x=>({x,lines:[]}))
 const rest={x:null,lines:[]}
 for(const line of [...state.lines].sort((a,b)=>a.frame-b.frame)){
  const g=groups.find(({x})=>line.frame>=x.from&&line.frame<x.to)
  ;(g||rest).lines.push(line)
 }
 if(rest.lines.length||!groups.length)groups.push(rest)
 const at=clock.frame,current=groups.find(g=>g.x&&at>=g.x.from&&at<g.x.to)||groups.find(g=>!g.x)||groups[0]
 const samples=new Map()
 function sample(a){
  if(!samples.has(a)){
   const c=canvas(264,112),src=presets.find(b=>b.look28===a)?.querySelector('canvas')
   if(src)c.getContext('2d').drawImage(src,0,0,c.width,c.height)
   else scene.thumb(c,a.values)
   samples.set(a,c)
  }
  return samples.get(a)
 }
 function thumb(a){
  const c=canvas(264,112)
  c.getContext('2d').drawImage(sample(a),0,0)
  return c
 }
 const currentArt=state.cues[levelAt(state.cues,at)]
 if(currentArt&&!currentArt.gap)summary.prepend(thumb(currentArt))
 let opened=null
 function dismiss(){
  quick.hidden=false
  opened?.setAttribute('aria-expanded','false');opened=null;picker.replaceChildren();picker.hidden=true;tools.hidden=false
 }
 function jump(frame){closeSheet();clock.seek(frame);ui.tick();mark()}
 function stamp(frame){return code(frame,24).slice(0,-3)}
 function time(frame){
  const t=act(stamp(frame),()=>jump(frame),null,'mapStamp')
  label(t,'Jump to '+code(frame,24));return t
 }
 function edit(x,part){
  const frame=x.from??x.frame,link=()=>state.cues.find(q=>q.link?.id===x.id&&q.link.kind===(part?'section':'line'))
  const name=()=>{const q=link();return q?(q.link.issue?'⚠ ':'')+([...album.looks,...state.savedLooks].find(a=>same(a.values,q.values))?.name||'Custom'):'+ Look'}
  function status(){
   const q=link()
   const atCut=state.cues.find(c=>c.frame===frame&&!c.gap)
   const cue=q||(part?atCut:null)
   const look=cue&&[...album.looks,...state.savedLooks].find(a=>same(a.values,cue.values))
   choose.textContent=q?name():look?.name||'+ Look';choose.classList.toggle('chosen',!!q)
   if(look)choose.prepend(thumb(look))
   if(q&&!q.pin)icon(choose,'chain')
   if(q?.pin)icon(choose,'pin')
   choose.dataset.tip=(q?.pin?'Pinned Look':q?'Change linked Look':'Assign a Look')+' · '+(part?x.name:x.text)
   choose.setAttribute('aria-expanded','false')
  }
  const choose=act('',()=>{
   const close=opened===choose;dismiss()
   if(close)return
   if(part&&groups.find(g=>g.x===x)!==selectedGroup)select(groups.find(g=>g.x===x))
   opened=choose;choose.setAttribute('aria-expanded','true')
   picker.hidden=false;quick.hidden=true
   const menu=picker
   const current=state.cues[levelAt(state.cues,frame)],q=link()
   const blocked=q?.pin||!q&&(current.pin||current.frame===frame&&!current.gap&&current.link)
   const why=q?.pin||current.pin?'This position is pinned.':'This position already follows another cue.'
   const cancel=act('',()=>{dismiss();choose.focus({preventScroll:true})},'stepL')
   label(cancel,'Back to Song Map · Escape')
   menu.append(cancel)
   menu.append(E('span','mapTarget',blocked?why:(part?x.name:x.text)))
   function assign(a){
    const q=link(),current=state.cues[levelAt(state.cues,frame)]
    if(q?.pin||!q&&(current.pin||current.frame===frame&&!current.gap&&current.link))throw Error('This position is protected or already linked.')
    before(frame)
    if(q&&!a){delete q.link;delete q.mapBound;q.gap=true}
    else{
     const t=q||(current.frame===frame?current:{id:uid(),frame,cut:'step',span:32,placement:state.recipe.placement||'center'})
     if(!state.cues.includes(t))state.cues.push(t)
     delete t.lookName;delete t.auto;Object.assign(t,{gap:false,mapBound:true,values:a.values.slice(),link:{kind:part?'section':'line',id:x.id,align:'start'}})
     state.cues.sort((a,b)=>a.frame-b.frame)
    }
    flowMap(state,clock.frames);picked=emptyPick();selected=levelAt(state.cues,frame);save();ui.icons();sync();mark()
    if(a&&part&&x.type==='Chorus')guide36?.notify('linked')
    status();dismiss();select(selectedGroup)
   }
   if(!blocked){
    const strip=E('div','mapSwatches')
    strip.onwheel=e=>{
     if(!e.deltaX&&strip.scrollWidth>strip.clientWidth){
      strip.scrollLeft+=e.deltaY*(e.deltaMode?24:1);e.preventDefault()
     }
    }
    menu.append(strip)
    for(const a of [...album.looks,...state.savedLooks]){
     const button=act('',()=>assign(a))
     label(button,a.name);button.append(thumb(a),E('span','',a.name))
     button.setAttribute('aria-pressed',String(!!current&&!current.gap&&current.frame===frame&&same(a.values,current.values)))
     strip.append(button)
    }
    if(q)menu.append(act('Clear',()=>assign(null)))
   }
   menu.querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'nearest',block:'nearest'})
  },null,'mapLook')
  status();return choose
 }
 let selectedGroup
 function select(g){
  dismiss();selectedGroup=g
  for(const part of groups){
   const on=part===g
   part.row.classList.toggle('activePart',on)
   part.button.setAttribute('aria-pressed',String(on))
  }
  title.textContent=g.x?.name||'Lyrics'
  count.textContent=g.lines.length+' '+(g.lines.length===1?'line':'lines')
  verses.replaceChildren();verses.scrollTop=0
  if(!g.lines.length)verses.append(E('p','hint','No lyrics in this section.'))
  let active
  for(const x of g.lines){
   const row=E('div','mapRow'),jumpLine=act(x.text,()=>jump(x.frame),null,'mapLine')
   jumpLine.dataset.tip='Jump to '+code(x.frame,24)
   row.append(time(x.frame),jumpLine,edit(x,false));verses.append(row)
   if(x.frame<=at&&at<x.end)active=row
  }
  const dest=active?.querySelector('.mapLine')?.textContent||g.x?.name
  const frame=active?at:g.x?.from
  const cue=frame==null?null:state.cues[levelAt(state.cues,frame)]
  const available=[...album.looks,...state.savedLooks]
  for(const [i,b] of [...strip.children].entries())b.setAttribute('aria-pressed',String(!!cue&&!cue.gap&&same(available[i].values,cue.values)))
  for(const b of strip.children){
   b.disabled=!dest
   label(b,b.textContent+' · Assign to '+(dest||'a selected lyric'))
  }
  if(active){
   active.classList.add('currentLine')
   verses.scrollTop=active.offsetTop-verses.clientHeight*.38
  }
 }
 for(const g of groups){
  const x=g.x,frame=x?.from??g.lines[0]?.frame??0
  const row=g.row=E('div','mapRow part26')
  if(x?.type==='Chorus')row.dataset.chorus=''
  const btn=g.button=act(x?.name||(sections.length?'Other lines':'All lyrics'),()=>select(g),null,'mapPart')
  row.style.setProperty('--partTint',({Intro:'#aebef7',Chorus:'#ec784e',Verse:'#51b7b0',Instrumental:'#9aaedd',Outro:'#9da1a6'})[x?.type||x?.name]||'var(--muted)')
  btn.dataset.tip='Show lyrics · Click the time to jump to this section'
  row.append(time(frame),btn)
  if(x)row.append(edit(x,true))
  index.append(row)
 }
 // Keep the available artwork in view. The quick row targets the current
 // lyric or selected section through the same guarded assignment action.
 for(const [i,a] of [...album.looks,...state.savedLooks].entries()){
  const b=act('',()=>{
   const target=verses.querySelector('.currentLine .mapLook')||selectedGroup.row.querySelector('.mapLook')
   if(!target)return
   target.click()
   picker.querySelectorAll('.mapSwatches button')[i]?.click()
  })
  b.append(thumb(a),E('span','',a.name));strip.append(b)
 }
 select(current)
 const followSection=new ResizeObserver(()=>{
  const r=selectedGroup.row
  if(r.offsetTop<index.scrollTop||r.offsetTop+r.offsetHeight>index.scrollTop+index.clientHeight){
   index.scrollTop=r.offsetTop-index.clientHeight*.35
  }
 })
 followSection.observe(index)
 const escape=e=>{if(sourceMenu.open){e.preventDefault();e.stopImmediatePropagation();sourceMenu.open=false;summary.focus();return}
 if(!picker.hidden&&picker.isConnected){e.preventDefault();e.stopImmediatePropagation();const b=opened;dismiss();b?.focus({preventScroll:true})}}
 popup.addEventListener('cancel',escape,true)
 popup.addEventListener('close',()=>{
  followSection.disconnect()
  popup.removeEventListener('click',outside)
  popup.removeEventListener('cancel',escape,true)
 },{once:true})
}
function packageBar(parent){
 const bar=E('div','pkg26');parent.append(bar)
 const sets={'Release':['youtube','canvas','apple34','apple11','reels','feed'],'Social':['reels','feed','story','square','shorts','tiktok'],'Loops':['canvas','apple34','apple11']}
 for(const [name,keys] of Object.entries(sets)){
  const b=act(name,()=>{
   const hook=suggest('Hook',state,clock),chorus=suggest('Chorus',state,clock)
   let kept=0
   before()
   for(const k of keys){
    if(k==='youtube')continue
    const p=profile(state,k),o=outputs[k]
    if(p.manualRange){kept++;continue}
    const best=o.social?hook:chorus
    const [a,b]=state.range||[best.a,best.b]
    ;[p.start,p.count]=fitRange(a,b,clock.frames,o)
    p.full=false
   }
   guide36?.notify('pack');state.delivery.queue=paired(keys);save();outputPanel();queueUI();mark()
   status(name+' · '+(state.range?'Selection':(state.awaitingAudio?'Estimate · ':'')+(name==='Social'?hook.reason:chorus.reason))+(kept?' · '+kept+' custom ranges kept':''))
  })
  b.dataset.pack28=paired(keys).join(',');b.title=keys.map(k=>outputs[k].short).join(' · ')+' — keeps custom ranges · uses selection or suggested section';bar.append(b)
 }
}
document.body.classList.toggle('outline26',storage('outline',false));$('mapSong').onclick=mapSong
import {railProgress,mountSleeve,copySleeve,passage,travelCurve,travelDuration,gridDuration,playerTracks} from './interface/passage.js'
import {wax} from './interface/vinyl.js'
// The overlay never participates in stage sizing or the shared sleeve transform.
const playerBar=document.querySelector('body>.bar'),grip=E('button')
grip.id='playerGrip';grip.setAttribute('aria-label','Show Records toolbar')
document.body.append(grip)
let atPlayer=false,barTimer,lastEdge=null,waitingForMove=false
// A genuine move across the frame boundary may report zero movementX/Y.
// Compare browser coordinates only when leaving immersion.
function recordPointer(e){
 if(e.pointerType!=='mouse')return false
 const moved=!lastEdge||e.screenX!==lastEdge.x||e.screenY!==lastEdge.y
 if(moved){lastEdge={x:e.screenX,y:e.screenY};waitingForMove=false}
 // A fast move from the toolbar to the frame can cross documents before
 // the bar receives its leave event. Start the same countdown only once.
 if(moved&&e.target?.ownerDocument!==document&&e.clientY>=24&&barShown()&&!document.body.classList.contains('leavingBar'))showBar(520)
 return !waitingForMove
}
function parkBar(yes){
 clearTimeout(barTimer);atPlayer=yes
 document.body.classList.toggle('hidePlayerBar',yes)
 document.body.classList.remove('leavingBar')
}
function showBar(linger=1900){
 if(!atPlayer||playerBar.inert||document.body.matches('.passing34,.portalTravel'))return
 clearTimeout(barTimer)
 document.body.classList.remove('hidePlayerBar')
 document.body.classList.toggle('leavingBar',linger===520)
 if(linger)barTimer=setTimeout(()=>{
  if((linger===2600||!playerBar.matches(':hover'))&&!playerBar.querySelector(':focus-visible'))parkBar(atPlayer)
  else document.body.classList.remove('leavingBar')
 },linger)
}
// Sliding the bar out from under a parked pointer dispatches boundary
// events too. Only an already visible bar may extend its own lifetime.
const barShown=()=>atPlayer&&!document.body.classList.contains('hidePlayerBar')
playerBar.addEventListener('pointerenter',e=>{if(barShown())showBar(e.pointerType==='touch'?2600:0)})
playerBar.addEventListener('pointermove',e=>{
 if(atPlayer&&e.pointerType==='mouse'&&e.clientY<24&&recordPointer(e))showBar(0)
})
playerBar.addEventListener('pointerleave',e=>{if(barShown())showBar(e.pointerType==='touch'?2600:520)})
playerBar.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showBar(0)})
playerBar.addEventListener('focusout',()=>{if(barShown()&&!playerBar.matches(':hover'))showBar(520)})
grip.onpointermove=e=>{if(e.pointerType==='mouse'&&recordPointer(e))showBar()}
grip.onclick=e=>{showBar(2600);if(!e.detail)$('recordsOpen').focus()}
function station36(goal,moving){
 if(!goal){document.body.classList.remove('portalTravel');waitingForMove=false;lastEdge=null}
 parkBar(!!goal)
 guide36?.schedule()
 const tab=$('recordsOpen')
 document.body.classList.toggle('records36',!!goal)
 tab.querySelector('span').textContent=goal?'Studio':'Records'
 icon(tab,goal?'looks':'record');label(tab,goal?'Return to Studio':'Open Records')
 for(const item of all('.bar .signature,.bar nav,.bar #recLeft,.bar #recRight'))item.inert=moving||!!goal!==item.id.startsWith('rec')

}
import {recordsSwitch,turnGlyph} from './interface/rocker.js'
const rocker=recordsSwitch($('recLeft'))
function mode36(mode){
 // Preserve a visible toolbar through a switch (and on reversal).
 // Immersion still parks it on both entry and exit.
 if(mode==='immerse'||document.body.classList.contains('cinema36')||!barShown())
  parkBar(document.body.classList.contains('records36'))
 const immersive=mode==='immerse'
 document.body.classList.toggle('cinema36',immersive)
 document.querySelector('body>.bar').inert=immersive
 rocker(mode==='browse')
}
for(const [id,target] of [['recBrowse','browse'],['recPlayer','browse'],['recPrefs','prefs'],['recRotate','rotate']]){
 $(id).onclick=e=>{
  const f=$('recFrame');if(!f||window.recordsBridge?.moving)return
  f.contentDocument.getElementById(target)?.click()
  if(target!=='browse'||e.detail)f.focus()
 }
}
$('window36').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{status('Use your browser fullscreen shortcut')}
}
document.addEventListener('fullscreenchange',()=>{icon($('window36'),document.fullscreenElement?'collapse':'expand');label($('window36'),document.fullscreenElement?'Exit fullscreen':'Fullscreen')})
station36(0,false)
let recordsPage
function loadPage34(){
 return recordsPage??=fetch(new URL('./records.html?v=4826-press',import.meta.url)).then(r=>{if(!r.ok)throw Error('Records unavailable');return r.text()}).catch(()=>{recordsPage=null;return null})
}
function warmRecords(){
 if(!ready||document.hidden)return
 loadPage34()
 if(ready&&!window.recordsBridge&&!clock.playing&&!exporting){wax();warmEditions().catch(()=>{})}
}
$('recordsOpen').addEventListener('pointerenter',e=>{
 if(!ready||e.pointerType==='touch'||window.recordsBridge)return
 warmRecords()
 if(!navigator.connection?.saveData)warmPress().catch(()=>{})
})
$('recordsOpen').onclick=async()=>{
 finishRail()
 stylings.close();guides?.dismiss()
 if($('recFrame')){
  if(window.recordsBridge?.loading)return
  if(window.recordsBridge?.moving)window.recordsBridge.travel()
  else $('recFrame').contentDocument.getElementById('exit26')?.click()
  return
 }
 if(!ready||take||exporting||$('recordsOpen').disabled)return
 flowPanel?.leave();hidePalette();closeMenu();$('tip').hidden=true
 $('recordsOpen').disabled=true;try{
 if(audition?.kind==='output'||!clock.playing)stopPreview(false)
 let autoRun=!clock.playing
 if(autoRun)clock.ctx?.resume()
 const frame=E('iframe');frame.id='recFrame';frame.title='Records';frame.allow='fullscreen; autoplay'
 const loadRecords=loadPage34()
 await Promise.all([warmEditions(),warmPress()])
 const examples=editionCatalog()
 const items=[{id:trackId,name:titleHere(),frames:clock.frames},...library.recent().filter(x=>listed(x.id)&&!x.template&&!x.id.startsWith('template-'))]
 const albums=[]
 for(const x of items){
  if(albums.some(a=>a.id===x.id))continue
  if(isEdition(x.id)){if(x.id===trackId)albums.push(examples.find(a=>a.id===trackId));continue}
  if(x.id!==trackId&&!x.frames)continue
  const preview=(edge=0)=>projectPreview(x,edge).catch(()=>null)
  albums.push({...x,title:x.name||album.title,song:x.name||album.title,by:(x.id===trackId?state.artist:x.artist)||album.artist,key:'#e6a329',preview,proof:preview})
 }
 function volume(v,muted=false){
  clock.recordLevel=v;clock.recordMuted=muted;clock.setVolume(muted?0:v)
 }
 const editLoop=clock.loop
 function repeat(v){
  // Do not restart a running source when temporarily taking over the transport.
  if(clock.range){clock.setLoop(false);clock.range=null}
  if(clock.source){clock.source.loopStart=0;clock.source.loopEnd=clock.duration}
  clock.setLoop(v)
 }
 const press=recordPress({
  owner:()=>trackId,session:()=>state,
  sleeve:()=>({cover:state.cover?clock.cover:null,sun:scene.art.sun,paper:scene.art.paper}),
  apply:label=>{
   if(state.recordLabel?.style===label.style&&state.recordLabel?.asset===label.asset&&JSON.stringify(state.recordLabel?.colors)===JSON.stringify(label.colors))return
   before();state.recordLabel=label;save()
  },
  read:id=>media.get(root+'label:'+id),
  write:async blob=>{const id=newId();await media.put(root+'label:'+id,blob);return id}
 })
 const playerHTML=await loadRecords;if(!playerHTML)throw Error("Records unavailable")
 let journey,timeout,arrived=false
 frame.style.visibility='hidden'
 const origin33=()=>view==='tall'||view==='both'&&state.delivery.focus===state.delivery.other?$('vertical'):$('art')
 const cleanup=()=>{
  station36(0,false);mode36('play');clearTimeout(timeout);put('stage26','studio')
  const disc=frame.contentDocument?.getElementById('wax')
  if(disc)document.adoptNode(disc)
  stylings.close();frame.contentWindow?.disposePlayer?.();frame.remove();tones39.disconnect()
  if(clock.range!==state.range&&state.range){
   clock.setLoop(false);clock.range=state.range
   if(clock.source){const {a,b}=clock.region();clock.source.loopStart=a;clock.source.loopEnd=b}
  }
  clock.setLoop(editLoop);pressed($('loop'),editLoop);releaseStandby();delete window.recordsBridge
  pendingDesk?.();resumeCards?.();resumeCards=null
  if(deferredPreview===trackId)queuePreview()
  nextRecordings.clear()
  if(arrived)guide36?.notify('returned')
  if(bankPending){bankPending=false;paintBank()}
  mark();buttonStatus();ui.tick();display(performance.now());$('recordsOpen').focus({preventScroll:true})
 }
 function prepareTravel(from,to){
  ui.tick(false);buttonStatus()
  const engine=journey.surface===tallOutput.canvas?tallOutput:wideOutput
  const p=profile(state,state.delivery.other)
  const aspect=engine===tallOutput?p.width/p.height:16/9
  const dims=raster(aspect,Math.max(from.width,to.width),Math.max(from.height,to.height),1.016*(devicePixelRatio||1),true)
  if(engine.canvas.width<dims[0])engine.resize(...dims)
  const bridge=window.recordsBridge
  const reframe=needsReframe()
  // The offscreen preview belongs to the current project too. Render it before
  // the tray uncovers it, including returns from a different record.
  if(view==='both'){
   const other=engine===wideOutput?tallOutput:wideOutput
   const {frame,elapsedFrame}=clock.position()
   const cfg=liveView(viewState(other===tallOutput),elapsedFrame)
   other.endTravel()
   other.draw(frame,cfg,clock,live?.values,other===tallOutput?elapsedFrame-cfg.settings.board.start:null)
  }
  // Reuse the live print on the return leg. Build a new one only when necessary.
  if(engine.mode==='Canvas 2D'&&!engine.hasPrint&&(reframe||clock.playing)){
   bridge.draw(null,0,0,true,'press')
   if(!reframe||journey.progress===journey.target)return
  }
  bridge.draw(null,0,0,true)
 }
 function travel(){
  if(!journey){
   clearTimeout(timeout)
   journey=passage(frame,origin33,cleanup,(goal,moving)=>{
    if(!moving){
     if(goal)arrived=true
     if(!goal||!clock.playing){wideOutput.endTravel();tallOutput.endTravel()}
    }
    station36(goal,moving)
   },prepareTravel)
   if(initialIdle)phaseOffset=Math.max(0,current)-clock.elapsedFrame
   initialIdle=false;journey.begin()
  }else{
   pendingDesk?.();journey.reverse()
  }
 }
 const sourceId=()=>origin33()===$('vertical')?state.delivery.other:'youtube'
 const needsReframe=()=>isBloom(state)||sourceId()!==coverId(state)
 const progress=()=>journey?.active?travelCurve(journey.progress,.045,.81):1
 let painted=-1
 window.recordsBridge={gridActive:()=>!!frame.contentDocument?.querySelector("#stage.gridView[data-mode=browse]"),copySleeve,colorField,installWheel,playbackBadge,syncMarker,previewGlyph,recordPreferences,recordPointer,portalBusy(on){
  document.body.classList.toggle('portalTravel',on)
  if(!on)waitingForMove=true
 },showBar,pointBox,createTide,band:createBand(),appearance:()=>stylings.sync(),timelineState:()=>state,needle:playhead(),gallery:b=>stylings.gallery(b),bindLooks:b=>stylings.bind(b),closeLooks:()=>stylings.close(),glidePose,travel,mode36,turnGlyph,bindContextRange,press,pick,wax,listed,include,prepareEdition,examples,travelCurve,travelDuration,gridDuration,playerTracks,
 get animatingLyrics(){return !!lyricTravel||!!immersivePose?.moving},
 get lyrics(){return !!(this.hasLyrics&&state.settings.caption)},
 set lyrics(next){
  if(!this.hasLyrics||this.lyrics===next)return
  moveInk(next)
  before();state.settings.caption=!!next;save();mark()
  lyricButton();icon($('typeEye'),next?'eye':'blind');pressed($('typeEye'),next)
 },
 get hasLyrics(){return !!(state.lines?.length&&state.settings.lyricMode)},
 get cpu(){return (origin33()===$('vertical')?tallOutput:wideOutput).mode==='Canvas 2D'},
 get trayVisible(){return !!journey?.active&&journey.progress<.62},
 get reframing(){
  return journey?.active&&needsReframe()&&journey.progress>.045&&journey.progress<.81
 },
 follow(){
  if(autoRun&&journey.target&&journey.progress>=.60){
   autoRun=false;clock.range=null;start();frame.contentWindow.playing40?.()
  }
  if((needsReframe()||!profile(state,sourceId()).lyrics)&&painted!==progress())this.draw(null,0,0,true)
 },
 mount(){journey?.mount()},release(){journey?.release()},get surface(){return journey?.surface},get loading(){return !journey},toggleTheme:()=>theme(true),connectTheme:tones39.connect,get adaptive(){return !!journey?.adaptive},get moving(){return !!journey?.active},albums,id:()=>trackId,clock,start,pause,volume,repeat,open:switchProject,
 updateType(t){
  if(!journey?.surface||journey.active||!clock.playing)return
  const engine=journey.surface===tallOutput.canvas?tallOutput:wideOutput
  return engine.updateType(Math.min(clock.frames-1,t*24))
 },
 draw(c,w,h,square,print,subframes=true,clean=false){
  const right=origin33()===$('vertical')
  const engine=right?tallOutput:wideOutput
  // The jacket and full screen borrow one renderer. Reuse its buffers until
  // an actual change of viewport dimensions or orientation requires resizing.
  if(!square){
   engine.resize(w,h)
  }else if(journey?.surface===engine.canvas||w){
   const board=right?profile(state,state.delivery.other):null
   const ratio=right?board.width/board.height:16/9
   const jacket=frame.contentDocument.getElementById('jacket')
   const edge=Math.max(jacket.clientWidth*(devicePixelRatio||1),w,h)
   // Reserve enough for both ends before the first frame of a turn.
   const turn=frame.contentDocument.getElementById('stage').classList.contains('turn')
   const dims=raster(ratio,edge,edge,1.016,true)
   // Travel never downsamples the departing preview. Downsize only at rest.
   if(!turn&&!journey?.active&&engine.canvas.width<dims[0]){
    if(engine.resize(...dims)&&engine.canvas===journey?.surface){
     mountSleeve(engine.canvas)
    }
   }
  }
  const src=engine.canvas
  if(!src.width||!src.height)return
  let cfg=viewState(right)
  {
   const master=coverId(state)
   painted=print==='press'?journey.target:progress()
   if(painted>0&&sourceId()!==master){
    const from=cfg.settings
    cfg=master==='youtube'?viewState(false):viewStateFor(master)
    cfg.sleevePose={from,progress:painted}
   }
   
   if(square&&painted===1&&!cfg.sleevePose)cfg.sleevePose={from:cfg.settings,progress:1}
   if(!square){
    cfg.immersion=frame.contentWindow.cameraPosition??1
    cfg.sleevePose={from:cfg.settings,progress:1}
   }
   if(journey?.active)cfg.travelPrint=print||'use'
   else if(clock.playing||!square||lyricTravel)cfg.travelPrint='rolling'
  }
  const ink=visibleInk()
  if(this.hasLyrics){
   const visible=profile(state,sourceId()).lyrics?1:travelCurve(journey?.active?journey.progress:1,.18,.79)
   cfg.lyricReveal=ink*visible
   cfg.settings={...cfg.settings,caption:cfg.lyricReveal>0}
  }
  const position=clock.position()
  liveView(cfg,position.elapsedFrame)
  if(clean){
   cfg.lyricReveal=0
   cfg.settings={...cfg.settings,caption:false}
  }
  cfg.listening=true
  if(isBloom(cfg)){
   cfg.bloomOpen=1-painted
   if(!square){
    immersivePose=reflow(immersivePose,trackId,aspectPose(w/h),performance.now(),quietType.matches)
    cfg.bloomLayout=immersivePose.value*cfg.immersion
   }else{
    immersivePose=null
    const start=poses[right?'other':'wide']
    if(journey?.active&&start?.id===trackId&&start.moving)
     cfg.bloomLayout=start.value*cfg.bloomOpen
   }
  }else immersivePose=null
  // Playback can spend far longer synthesizing distant cloud detail than
  // setting the type. Keep the native plate for stills and all travel.
  const recordQuality=frame.contentWindow.recordQuality?.()??0
  if(square&&clock.playing&&!journey?.active&&recordQuality!==1){
   cfg.skyAhead=true
   cfg.previewSky=recordQuality===2?3:2
  }
  if(!square&&cfg.immersion===1&&clock.playing&&!journey?.active){
   cfg.skyAhead=true;cfg.subframes=subframes
   if(recordQuality!==1)cfg.previewSky=recordQuality===2||engine.mode==='Canvas 2D'&&w*h<550000?3:2
  }
  cfg.liveLetters=!!(clock.playing&&!journey?.active&&journey?.surface===engine.canvas&&
   (square||cfg.immersion===1)&&!lyricTravel&&cfg.settings.caption&&
   ['crawl','scroll'].includes(cfg.settings.lyricMotion))
  cfg.typeFrame=cfg.liveLetters?Math.min(clock.frames-1,position.time*24):position.frame
  if(cfg.settings.board.tall)cfg.soloCanvas=true
  engine.draw(position.frame,cfg,clock,live&&live.base===levelAt(state.cues,position.frame)?live.values:null,cfg.settings.board.loop?position.elapsedFrame-cfg.settings.board.start:null)
  if(!c)return
  if(square)return copySleeve(c,src,w,h)
  const scale=Math.max(w/src.width,h/src.height)
  c.fillStyle='#111';c.fillRect(0,0,w,h)
  c.drawImage(src,(w-src.width*scale)/2,(h-src.height*scale)/2,src.width*scale,src.height*scale)
 },
 endCinema(width,height){
  const engine=journey.surface===tallOutput.canvas?tallOutput:wideOutput
  engine.resize(width,height)
  this.draw(null,0,0,true)
 },
 close:travel
 }
 timeout=setTimeout(()=>{if(!journey){cleanup();warn(new Error('Records did not load'))}},20000)
 put('stage26','records');frame.srcdoc=playerHTML.replace('data-initial-tone',document.documentElement.dataset.theme);document.body.append(frame)
 }catch(e){nextRecordings.clear();releaseStandby();delete window.recordsBridge;warn(e)}finally{$('recordsOpen').disabled=false}
}

// Decode UI faces through the same buffer path as design fonts.
for(const [name,file,weight] of [['Albert','albertsans','100 900'],['DM','dm-mono','400']]){
 fetch(new URL('../assets/fonts/'+file+'.woff2',import.meta.url)).then(r=>r.arrayBuffer()).then(bytes=>new FontFace(name,bytes,{weight}).load()).then(face=>document.fonts.add(face)).catch(()=>{})
}

import {area} from './interface/select28.js'
import {suggest,fitRange} from './modules/suggestions.js'
import {rangeGesture} from './interface/output-range.js'
function applySectionRange(part,play=false){
 if(!outputMode||!part)return false
 const id=activeId(),[start,count]=fitRange(part.from,part.to,clock.frames,outputs[id])
 const r=limits(state,id,clock.frames)
 if(start!==r.a||count!==r.n)editTrim(id,start,count)
 if(play)auditionOutput(id)
 else status(part.name+' · '+code(start,24)+' – '+code(start+count,24))
 return true
}
function suggestRow(id){
 const row=E('div','suggest42')
 const pending=state.awaitingAudio||state.lines.some(l=>l.review)
 const title=pending?'Estimate':'Suggest'
 row.append(E('span','',title))
 for(const kind of ['Hook','Chorus','Highlight']){
  const btn=act(kind,()=>{
   const {a,b,reason}=suggest(kind,state,clock)
   const [start,count]=fitRange(a,b,clock.frames,outputs[id])
   editTrim(id,start,count)
   status((pending?'Estimate · ':'')+reason+' · '+code(start,24)+' – '+code(start+count,24))
  })
  btn.dataset.suggest=kind
  btn.disabled=kind==='Chorus'&&!state.sections.some(p=>p.type==='Chorus'||/^chorus/i.test(p.name))||
   kind==='Hook'&&!state.lines.length&&!state.sections.some(p=>/hook|chorus/i.test(p.name))||
   kind==='Highlight'&&state.awaitingAudio&&!state.cues.some(c=>!c.gap)
  label(btn,({Hook:'Repeated lyrics or chorus opening',Chorus:'Use the full chorus within format limits',Highlight:'Audio energy and Look changes'})[kind]+(pending?' · Provisional timing':''))
  row.append(btn)
 }
 return row
}
function miniTrim28(id){
 const rail=E('div','trim28'),bar=E('div'),left=E('i'),right=E('i')
 left.dataset.edge='in';right.dataset.edge='out';bar.append(left,right);rail.append(bar)
 const wave=canvas(720,64),c=wave.getContext('2d'),samples=clock.peaks
 wave.setAttribute('aria-hidden','true');rail.prepend(wave)
 c.fillStyle='black'
 if(!state.awaitingAudio&&samples?.length){
  for(let x=0;x<720;x+=4){
   let peak=0
   for(let i=Math.floor(x*samples.length/720);i<Math.ceil((x+4)*samples.length/720);i++)peak=Math.max(peak,samples[i])
   const h=Math.max(1,Math.round(28*peak))
   c.fillRect(x,32-h,2,h*2)
  }
 }else c.fillRect(0,31,720,2)
 for(let i=1;i<state.cues.length;i++){
  const t=boundary(state.cues,i,clock.frames)
  if(!t.span)continue
  c.save();c.fillStyle=getComputedStyle(document.body).getPropertyValue('--fg').trim()
  c.fillRect(t.start*720/clock.frames,59,Math.max(1,t.span*720/clock.frames),3);c.restore()
 }
 for(const part of state.sections){
  const x=Math.round(part.from*720/clock.frames)
  c.fillRect(x,6,2,state.awaitingAudio?50:8)
 }
 const head=E('span','trimHead'),scrub=E('span','scrub42')
 head.id='trimHead';head.style.left=clock.frame*100/clock.frames+'%'
 rail.append(scrub,head)
 scrub.title='Drag to scrub'
 rail.title='Click to seek · Drag the band to move · Pull the ends to trim · Double-click to play'
 // The range retains its native static drawing when styling is off.
 const plain=canvas(720,64);plain.getContext('2d').drawImage(wave,0,0)
 const band=createBand()
 let styled=false
 rail.touchBand=(x,kind)=>band.touch(x,kind)
 rail.showBand=(v,x,force)=>{
  if(!rail.isConnected)return false
  head.style.left=(x*100)+'%'
  if(!v.styled||state.awaitingAudio||!clock.peaks?.length){
   if(styled){wave.width=720;wave.height=64;c.drawImage(plain,0,0);wave.classList.remove('patterned');band.reset();styled=false}
   return false
  }
  const w=wave.clientWidth,h=wave.clientHeight
  if(!w||!h)return false
  const scale=Math.min(devicePixelRatio||1,2),W=Math.round(w*scale),H=Math.round(h*scale)
  if(!styled||wave.width!==W||wave.height!==H){
   wave.width=W;wave.height=H;c.setTransform(W/w,0,0,H/h,0,0)
   wave.classList.add('patterned');styled=force=true
  }
  band.render(c,w,h,clock,state,v,Number(document.documentElement.dataset.theme==='dark'),'#888',1,-1,null,null,force,x*clock.duration)
  return band.busy()
 }
 requestAnimationFrame(()=>{if(rail.isConnected)rail.showBand(studioGraph,clock.time/clock.duration,true)})
 const jump=x=>seek(clamp(Math.round((x-rail.getBoundingClientRect().left)/rail.clientWidth*clock.frames),0,clock.frames-1),true)
 rail.ondblclick=()=>auditionOutput(id)
 for(const [el,op,name] of [[bar,'move','Move Range'],[left,'in','Range Start'],[right,'out','Range End']]){
  el.tabIndex=0;el.setAttribute('aria-label',name);el.setAttribute('role','slider')
  el.startWheel=()=>{
   const owner=state
   let edited=false
   return {
    step(ticks,fast){
     if(owner!==state||!rail.isConnected)return
     const r=rangeGesture(state,id,clock,op)(ticks*(fast?24:1),rail.clientWidth/clock.frames,false)
     const old=readTrim(id)
     if(old.start===r.start&&old.count===r.count)return
     if(!edited){stopDelivery();before();edited=true}
     setTrim(id,r.start,r.count)
    },
    finish(){if(edited&&owner===state)save()}
   }
  }
  el.setAttribute('aria-valuemin',0);el.setAttribute('aria-valuemax',clock.frames)
  el.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault();e.stopPropagation()
   const delta=(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?24:1)
   const r=rangeGesture(state,id,clock,op)(delta,rail.clientWidth/clock.frames,false)
   stopDelivery();before();setTrim(id,r.start,r.count);save()
  }
 }
 rail.onpointerdown=e=>{
  if(e.button||!e.isPrimary)return
  e.preventDefault();stopDelivery()
  const width=rail.clientWidth/clock.frames,prior=readTrim(id)
  if(e.target===scrub||e.target===rail){
   const run=clock.playing
   const startFrame=clock.frame
   const at=v=>clamp(Math.round((v.clientX-rail.getBoundingClientRect().left)/width),0,clock.frames-1)
   rail.setPointerCapture(e.pointerId);pause();ui.scrubStart(at(e),rail.clientWidth,true)
   rail.onpointermove=v=>{if(v.pointerId===e.pointerId)ui.scrubTo(at(v))}
   rail.onpointerup=v=>{if(v.pointerId===e.pointerId)ui.scrubTo(at(v))}
   rail.onpointercancel=()=>ui.scrubTo(startFrame)
   rail.onlostpointercapture=()=>{rail.onpointermove=rail.onpointerup=null;ui.scrubEnd(false);if(run)start()}
   return
  }
  rail.onpointerup=null
  const move=rangeGesture(state,id,clock,e.target.dataset.edge||'move')
  rail.setPointerCapture(e.pointerId);let touched=false
  rail.onpointermove=v=>{
   if(v.pointerId!==e.pointerId)return
   if(!touched&&Math.abs(v.clientX-e.clientX)<2)return
   if(!touched){before();touched=true}
   const r=move(Math.round((v.clientX-e.clientX)/width),width,snap&&!v.altKey)
   setTrim(id,r.start,r.count)
  }
  rail.onlostpointercapture=v=>{rail.onpointermove=null;if(touched)save();else if(e.target===bar)jump(e.clientX)}
  rail.onpointercancel=()=>{restoreTrim(id,prior);dockSync?.();mark()}
 }
 return {rail,refresh(a,n){
  bar.style.left=a*100/clock.frames+'%';bar.style.width=Math.min(n,clock.frames-a)*100/clock.frames+'%'
  for(const [el,x] of [[bar,a],[left,a],[right,Math.min(a+n,clock.frames)]]){
   el.setAttribute('aria-valuenow',x);el.setAttribute('aria-valuetext',code(x,24))
  }
 }}
}
function signature28(k){
 const p=profile(state,k)
 return JSON.stringify([p,frameKeys.map(x=>localFrame(state,k,x)),state.settings.signal,state.cover,state.cues[0].values,clock.frames,state.lines.map(l=>[l.frame,l.end])])
}
function flags28(id,local=true){
 const flags=validate(state,id,clock.frames,local)
 if(!flags.length)return flags
 const p=profile(state,id)
 return flags.map(f=>{
  if(!f.text.includes('Apple safe area'))return f
  const reasons=[p.start&&'Starts at '+code(p.start,24),localFrame(state,id,'Zoom')>100&&'Cropped artwork',state.cover&&'Custom cover',state.settings.signal&&'Visualizer enabled',state.cues[0].values.some(Boolean)&&'Alternate opening Look'].filter(Boolean)
  return {...f,text:reasons.join(' · ')+' · Check opening and safe area'}
 }).filter(f=>f.block||state.approvals28?.[id]?.[f.text]!==signature28(id))
}
function review28(e,id){
 e.preventDefault();e.stopPropagation()
 const flags=flags28(id),p=profile(state,id)
 if(!flags.length)return
 const group=outputs[id].apple?['apple34','apple11']:[id]
 const approve=keys=>{
  before();state.approvals28??={}
  for(const k of keys){
   const saved=state.approvals28[k]??={}
   for(const f of flags28(k))if(!f.block)saved[f.text]=signature28(k)
  }
  save();outputPanel();status('Reviewed · changes reopen warnings')
 }
 const preview=guidance=>{stopDelivery();switchOutput(id);pause();seek(timeRange(p,clock.frames)[0]);if(guidance&&$('guides').getAttribute('aria-pressed')!=='true')$('guides').click();mark();requestAnimationFrame(()=>spotlight(guidance?$('guides'):document.querySelector('[data-board="'+id+'"]')||$('screens'),{scroll:false}))}
 const cmd=(name,glyph,fn)=>({name,glyph,fn,key:''})
 const list=[cmd('Preview Opening Frame','audition',()=>preview(false)),cmd('Show Safe Areas','crop',()=>preview(true))]
 if(p.start)list.push(cmd('Start at Zero','reset',()=>editTrim(id,0,p.count)))
 if(!flags.some(f=>f.block)){
  list.push(null,cmd(group.length===2?'Approve Apple pair':'Approve','check',()=>approve(group)))
  if(getQueue().some(k=>!group.includes(k)&&flags28(k).length))list.push(cmd('Approve Selected Warnings','all',()=>approve(getQueue())))
 }
 openMenu(e,flags.map(f=>f.text).join(' · '),list)
}
function copy28(id,kind){
 const src=profile(state,id)
 before();stopDelivery()
 for(const k of getQueue()){
  if(id===k)continue
  const p=profile(state,k)
  if(kind==='Framing'){p.follow=false;for(const x of frameKeys)p.frame[x]=localFrame(state,id,x)}
  if(kind==='Timing'){const [a,n]=timeRange(src,clock.frames);trim(state,k,clock.frames,a,n,src.full)}
  if(kind==='Content'&&!outputs[k].min){p.audio=src.audio&&p.codec!=='png';p.lyrics=src.lyrics;p.brand=src.brand}
  if(k==='canvas')p.cuts=false
 }
 save();outputPanel();mark();status(kind+' copied to compatible outputs')
}
function packageStatus28(){
 const buttons=dock.querySelectorAll('[data-pack28]')
 let hit=false
 for(const b of buttons){
  const match=b.dataset.pack28===getQueue().join(',')
  pressed(b,match);hit||=match
 }
 const text=$('selectedCount')
 if(text&&!hit&&getQueue().length)text.textContent='Custom · '+getQueue().length
}

import {parsePosition} from './interface/transport.js'
function navigate29(frame,keepPlaying=false){
 if(!ready||exporting||take)return
 const resume=keepPlaying&&clock.playing
 stopPreview(false)
 if(!keepPlaying&&(clock.playing||armed))pause()
 seek(clamp(Math.round(frame),0,clock.frames-1),true)
 if(resume&&!clock.playing)start()
 ui.tick(2)
}
function bindTransport(){
 $('songStart').onclick=()=>navigate29(0,true)
 $('songEnd').onclick=()=>navigate29(clock.frames-1,true)
 for(const [id,d] of [['back',-1],['ahead',1]]){
  const b=$(id),step=()=>navigate29(clock.frame+d)
  let timer,active=null,held=false
  function end(e){
   if(e.pointerId!=null&&active!==e.pointerId)return
   clearTimeout(timer);active=null
  }
  b.onpointerdown=e=>{
   if(e.button||!e.isPrimary||active!==null)return
   held=false;active=e.pointerId;b.setPointerCapture(active)
   const repeat=()=>{
    if(active===null||b.disabled||document.hidden)return
    held=true;step();timer=setTimeout(repeat,75)
   }
   timer=setTimeout(repeat,320)
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=end
  window.addEventListener('blur',end)
  b.onclick=e=>{if(!held||!e.detail)step();held=false}
 }
 const pos=$('position')
 let drag=null,moved=false
 pos.onpointerdown=e=>{
  if(e.button||!e.isPrimary||take||exporting||!ready)return
  drag={x:e.clientX,f:clock.frame,id:e.pointerId,run:clock.playing};moved=false
  pos.setPointerCapture(e.pointerId);navigate29(drag.f)
 }
 pos.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x
  if(!moved&&Math.abs(dx)<3)return
  moved=true;navigate29(drag.f+Math.round(dx/(e.shiftKey?6:1)))
 }
 function finishScrub(e){
  if(!drag||drag.id!==e.pointerId)return
  const d=drag;drag=null
  if(e.type!=='pointerup')navigate29(d.f)
  if(e.type==='pointerup'&&!moved)editTime(d.run)
  else if(d.run)start()
 }
 pos.onpointerup=pos.onlostpointercapture=pos.onpointercancel=finishScrub
 pos.onclick=e=>{if(!e.detail)editTime()}
 pos.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();editTime()}}
 function editTime(resume=clock.playing){
  if(!ready||take||exporting||$('enterTime'))return
  navigate29(clock.frame)
  const field=E('input');field.id='enterTime';field.value=code(clock.frame,clock.fps)
  field.setAttribute('aria-label','Minutes, seconds and frames');field.maxLength=12
  pos.after(field);field.focus();field.select()
  let discard=false
  field.onblur=()=>{
   const f=parsePosition(field.value,clock.fps)
   field.remove()
   if(!discard){
    if(f===null||f>clock.frames)status('Use MM:SS:FF within the song')
    else navigate29(f)
   }
   if(resume)start()
  }
  field.onkeydown=e=>{
   e.stopPropagation()
   if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();discard=e.key==='Escape';field.blur()}
  }
 }
}
