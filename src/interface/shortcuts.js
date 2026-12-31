import {icon} from './icons.js';

// Physical key codes keep the timeline and numpad independent, including
// when Num Lock is off. The two pointer buttons are scoped to the viewer.
const sections=[
 ['Viewport',[
  ['frame','Frame selected / return','NumpadDecimal'],
  ['fitView','Fit viewport','Ctrl+Digit0','Back'],
  ['actual','Center at 100%','Numpad0','Ctrl+Digit1','Forward'],
  ['bigger','Zoom in','Ctrl+Equal','Ctrl+Shift+Equal','Ctrl+NumpadAdd'],
  ['smaller','Zoom out','Ctrl+Minus','Ctrl+NumpadSubtract'],
  ['lens','Box zoom · hold','KeyZ'],
  ['full','Full screen','KeyF'],
  ['guides','Guides','KeyG'],['solo','Isolate mountain · hold','KeyQ']
 ]],
 ['Transport',[
  ['play','Play / pause · hold to pan','Space'],['loop','Loop','KeyL'],
  ['songStart','Beginning','Home'],['songEnd','End','End'],
  ['prev','Previous edit','ArrowUp','BracketLeft'],['next','Next edit','ArrowDown','BracketRight'],
  ['nudgeL','Nudge selection left','Alt+ArrowLeft'],['nudgeR','Nudge selection right','Alt+ArrowRight'],
  ['nudgeLL','Nudge left ten frames','Alt+Shift+ArrowLeft'],['nudgeRR','Nudge right ten frames','Alt+Shift+ArrowRight'],
  ['back','Back one frame','ArrowLeft'],['ahead','Forward one frame','ArrowRight'],
  ['rewind','Back ten frames','Shift+ArrowLeft'],['skip','Forward ten frames','Shift+ArrowRight'],
  ['audition','Audition transition','KeyA'],['selection','Loop Selection','Shift+KeyL'],['outputPlay','Play output range','Shift+KeyA']
 ]],
 ['Timeline',[
  ['fit','Fit Song','Digit0'],['fitPick','Fit selection','Shift+Digit0'],
  ['zoomIn','Zoom timeline in','Equal','Shift+Equal','NumpadAdd'],['zoomOut','Zoom timeline out','Minus','NumpadSubtract'],
  ['in','Mark in','KeyI'],['out','Mark out','KeyO'],['insert','Place look / add lyric','Enter','NumpadEnter'],
  ['marker','Add Marker','KeyM'],['section','New Section','Shift+KeyM'],['split','Split at Playhead','Ctrl+KeyK'],['rippleDelete','Ripple Delete','Shift+Delete'],
  ['pin','Pin selection','KeyP'],['snap','Snapping','KeyS'],['transition','Transition tools','KeyT'],
  ['menu','Selection tools','Shift+F10','ContextMenu'],['all','Select track','Ctrl+KeyA'],
  ['copy','Copy blocks','Ctrl+KeyC'],['paste','Paste blocks','Ctrl+KeyV'],['duplicate','Duplicate','Ctrl+KeyD'],
  ['remove','Delete selection','Delete','Backspace']
 ]],
 ['Perform',[
  ['perform','Record choices','KeyR'],...Array.from({length:6},(_,i)=>['look'+(i+1),'Look '+(i+1),'Digit'+(i+1),'Numpad'+(i+1)])
 ]],
 ['Studio',[
  ['compose','Compose','Shift+KeyC'],['outputs','Outputs','Shift+KeyO'],['sideToggle','Inspector'],['deckToggle','Timeline'],
  ['undo','Undo','Ctrl+KeyZ'],['redo','Redo','Ctrl+Shift+KeyZ','Ctrl+KeyY'],
  ['openProject','Open project','Ctrl+KeyO'],['collect','Save project copy','Ctrl+KeyS'],['saveAs','Save as','Ctrl+Shift+KeyS'],['help','Shortcuts','Shift+Slash']
 ]]
];
const gestures=[
 ['Pan','Middle drag or hold the playback key and drag'],['Wheel','Zoom around the pointer · Shift to pan'],
 ['Artwork','Click to adjust · Double-click text to edit'],['Timeline','Drag to move · Shift-drag to select · Alt-drag to copy'],
 ['Bin','Drop on a Look to replace · Shift-drop to insert'],['Cut','Drag an edge to roll · Ctrl-drag an edge to leave open time'],
 ['Section','Compose · Double-click to edit. Outputs · Click to trim, double-click to audition.'],['Lyrics','Click a word to seek · Double-click to edit'],
 ['Sliders','Slow near a stop to snap · Shift-drag for exact steps without snapping · Wheel to step · Double-click to reset'],['Values','Click to enter · Drag to scrub'],
 ['Escape','Exit preview, cancel or deselect']
];
const catalog=sections.flatMap(([,rows])=>rows);
const base=Object.fromEntries(catalog.map(([id,,...keys])=>[id,keys]));
const titles=Object.fromEntries(catalog.map(([id,title])=>[id,title]));
const mac=/Mac|iPhone|iPad/.test(navigator.platform);
const names={NumpadDecimal:'Num .',NumpadEnter:'Num Enter',NumpadAdd:'Num +',NumpadSubtract:'Num −',NumpadDivide:'Num /',NumpadMultiply:'Num ×',
 ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Equal:'=',Minus:'−',Backquote:'`',Period:'.',Comma:',',Slash:'/',Backslash:'\\',
 Quote:"'",Semicolon:';',BracketLeft:'[',BracketRight:']',ContextMenu:'Menu',Back:'Mouse Back',Forward:'Mouse Forward',
 Ctrl:mac?'⌘':'Ctrl',Alt:mac?'⌥':'Alt'};
const display=key=>key==='Shift+Slash'?'?':key.split('+').map(c=>names[c]||c.replace(/^Numpad/,'Num ').replace(/^Key|^Digit/,'')).join(' ');
const mouse=k=>k==='Back'||k==='Forward';
const modifier=k=>/^(Shift|Alt|Control|Meta)(Left|Right)$/.test(k);
const reserved=/^(Escape|Tab|CapsLock|NumLock|ScrollLock|F5|F11|F12|PrintScreen|Pause|Unidentified|Alt\+(ArrowLeft|ArrowRight|F4)|Ctrl\+(Shift\+)?(Key[WTRLNJUH]|Tab|Digit\d|Key[IJ]|F4|F5)|Ctrl\+Alt\+Delete)$/;
const isHold=id=>['lens','play','solo'].includes(id);
const token=e=>[e.ctrlKey||e.metaKey?'Ctrl':'',e.altKey?'Alt':'',e.shiftKey?'Shift':'',e.code].filter(Boolean).join('+');
const storageKey=document.documentElement.hasAttribute('data-studio-preview')?'studio.preview.shortcuts.v1':'studio.shortcuts.v1';
const create=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
const button=(title,cls,fn)=>{const b=create('button',cls,title);b.type='button';b.onclick=fn;return b};
const bindName=(el,name)=>{el.title=name;el.setAttribute('aria-label',name)};
const buttonCode=n=>n===3?'Back':n===4?'Forward':'';

export function shortcuts({issue,run}){
 let assigned=structuredClone(base),map,waiting=null,prior=null;
 try{
  const custom=JSON.parse(localStorage.getItem(storageKey))||{};
  for(const [id,list] of Object.entries(custom))if(Object.hasOwn(base,id)&&Array.isArray(list)&&list.every(k=>typeof k==='string'&&k.length<72))assigned[id]=list.slice(0,4)
  if(!custom.songStart&&custom.fitView?.join()==='Home,Ctrl+Digit0,Back')assigned.fitView=base.fitView.slice()
  for(const id of ['songStart','songEnd','prev','next']){
   if(!custom[id])assigned[id]=assigned[id].filter(k=>!Object.entries(custom).some(([name,list])=>name!==id&&Array.isArray(list)&&list.includes(k)))
  }
 }catch{}
 const editor=create('dialog','keyEditor');editor.id='keyEditor';
 editor.setAttribute('aria-labelledby','keyTitle');
 const head=create('header','keyHead'),title=create('h2','','Shortcuts');title.id='keyTitle';
 const find=create('input','keyFind');find.type='search';find.placeholder='Find command or key';find.setAttribute('aria-label',find.placeholder);
 const close=button('','keyClose',()=>editor.close());icon(close,'close');bindName(close,'Close');
 const list=create('div','keyList'),notice=create('footer','keyFooter'),message=create('span','keyMessage');
 message.setAttribute('role','status');
 const reset=button('Reset all','keyClear',()=>confirmReset());
 const undo=button('Undo','keyUndo',()=>{if(prior){const v=prior;prior=null;commit(v,'Restored',false)}});
 head.append(title,find,close);editor.append(head,list,notice);document.body.append(editor);
 function index(){
  map=new Map();
  for(const [id,keys] of Object.entries(assigned))for(const key of keys)map.set(key,id)
 }
 index();
 function format(id){return (assigned[id]||[]).map(display).join('  /  ')}
 function hint(el){
  const id=({backFit:'fitView',viewScale:'actual',inspect:'frame',viewPlus:'bigger',viewMinus:'smaller',listenCut:'audition',rangeTitle:'outputPlay'})[el.id]||el.id;
  const tip=el.dataset.tip||'';
  if(!Object.hasOwn(assigned,id))return tip;
  const key=format(id);
  if(id==='actual')return 'Center at 100%'+(key?' · '+key:'')+' · Alt-click for native pixels';
  if(id==='collect')return tip+(key?' · '+key:'');
  return tip.split(' · ')[0]+(key?' · '+key:'')+(id==='snap'?' · Hold Alt to release':'')
 }
 function commit(next,text,remember=true){
  if(remember)prior=assigned;
  assigned=next;index();let saved=true;
  try{if(!new URLSearchParams(location.search).get('practice'))localStorage.setItem(storageKey,JSON.stringify(assigned))}catch{saved=false;issue('Shortcuts changed for this session only. Check browser storage.')}
  draw(saved?text:'Storage full · Session only')
 }
 function say(text,...actions){
  message.textContent=text;notice.replaceChildren(message,...actions)
 }
 function cancel(){
  waiting=null;list.querySelectorAll('.recordKey').forEach(b=>b.classList.remove('recordKey'));
  list.inert=false;draw()
 }
 function confirmReset(){
  waiting={reset:true};
  say('Restore every default shortcut?',button('Cancel','',cancel),button('Restore','affirm',()=>commit(structuredClone(base),'Defaults restored')))
 }
 function assign(key){
  if(!waiting?.id)return;
  const {id,i}=waiting,old=assigned[id][i],owner=map.get(key);
  if(old===key)return cancel();
  if(mouse(key)&&isHold(id)){message.textContent='Choose a keyboard key for a hold action';return}
  if(owner===id)return say('Already assigned here',button('Cancel','',cancel));
  const apply=()=>{
   const next=structuredClone(assigned);
   if(owner){
    const j=next[owner].indexOf(key);
    if(old&&!(mouse(old)&&isHold(owner)))next[owner][j]=old;
    else next[owner].splice(j,1)
   }
   if(key)next[id][i]=key;else next[id].splice(i,1);
   commit(next,titles[id]+(key?' · '+display(key):' · Removed'))
  };
  if(owner){
   const swap=old&&!(mouse(old)&&isHold(owner));
   say(display(key)+' is assigned to '+titles[owner],button('Cancel','',cancel),button(swap?'Swap':'Move here','affirm',apply));
  }else apply()
 }
 function capture(el,id,i){
  waiting={id,i};list.querySelectorAll('.recordKey').forEach(b=>b.classList.remove('recordKey'));el.classList.add('recordKey');el.focus({preventScroll:true});
  const choices=[button('Cancel','',cancel)];
  if(assigned[id][i])choices.unshift(button('Remove','',()=>assign('')));
  say(titles[id]+' · Press a key'+(isHold(id)?'':' or mouse side button'),...choices)
 }
 function restore(id){
  const next=structuredClone(assigned),other=new Set();
  for(const code of base[id]){
   const owner=map.get(code);
   if(owner&&owner!==id){other.add(titles[owner]);next[owner]=next[owner].filter(k=>k!==code)}
  }
  next[id]=base[id].slice();
  const apply=()=>commit(next,titles[id]+' restored');
  if(!other.size)return apply();
  waiting={reset:true};say('Reassign keys from '+[...other].join(', ')+'?',button('Cancel','',cancel),button('Restore','affirm',apply))
 }
 function draw(text){
  waiting=null;
  const top=list.scrollTop,needle=find.value.trim().toLowerCase();
  list.replaceChildren();
  for(const [name,items] of sections){
   const rows=items.filter(([id,t])=>(name+' '+t+' '+format(id)+' '+id).toLowerCase().includes(needle));
   if(!rows.length)continue;
   const group=create('section','keyGroup');
   group.append(create('h3','',name));
   for(const [id,t] of rows){
    const row=create('div','keyRow'),keys=create('div','caps');row.dataset.command=id;
    const clear=button('','rowReset',()=>restore(id));icon(clear,'reset');bindName(clear,'Reset '+t);
    clear.disabled=assigned[id].join()===base[id].join();
    const make=(key,i)=>{
     const cap=button(key?display(key):'+','keyCap'+(key?'':' keyAdd')+(mouse(key)?' mouseKey':''),()=>capture(cap,id,i));
     bindName(cap,(key?'Change '+display(key):'Add shortcut')+' · '+t);keys.append(cap)
    };
    assigned[id].forEach(make);
    if(assigned[id].length<4)make('',assigned[id].length);
    row.append(create('span','',t),keys,clear);group.append(row)
   }
   list.append(group)
  }
  const records=create('section','keyGroup');records.append(create('h3','','Records'))
  for(const [name,t] of [
   ['[ / ]','Browse layouts · Shift cycles motion presets'],['← / →','Browse records or seek in Player'],
   ['↑ / ↓','Grid · Move by row'],['Enter','Play selected record · Click any cover in Grid'],
   ['Shift + ← / →','Previous or next track in Player'],['B','Browse / Player'],['L','Show or hide lyrics'],
   ['M','Mute or restore volume'],['W','Toggle timeline theme'],['G','Appearance gallery'],['I','Immerse'],['Space','Play / pause'],['Esc','Close settings or return to Player']
  ])if(('records '+name+' '+t).toLowerCase().includes(needle)){
   const r=create('div','keyGesture');r.append(create('b','',name),create('span','',t));records.append(r)
  }
  if(records.children.length>1)list.append(records)
  const help=create('section','keyGroup');help.append(create('h3','','Gestures'));
  for(const [name,t] of gestures)if(('gestures '+name+' '+t).toLowerCase().includes(needle)){
   const r=create('div','keyGesture');r.append(create('b','',name),create('span','',t));help.append(r)
  }
  if(help.childElementCount>1)list.append(help);
  if(!list.children.length)list.append(create('p','','No matching commands'));
  list.scrollTop=top;undo.hidden=!prior;
  say(text||'Click a key to change it · Mouse buttons work over the viewer',undo,reset)
 }
 find.oninput=()=>{list.scrollTop=0;draw()};
 editor.onclose=()=>{waiting=null};
 editor.onclick=e=>{if(e.target===editor&&e.clientX!==0){const r=editor.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)editor.close()}};
 editor.oncancel=e=>{if(waiting){e.preventDefault();cancel()}};
 editor.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(!waiting||e.code==='Escape'||e.code==='Tab')return;
  e.preventDefault();
  if(!waiting.id||e.repeat||modifier(e.code)||!e.code)return;
  const code=token(e);
  if(reserved.test(code)){message.textContent='Reserved by the browser or system · Try another key';return}
  assign(code)
 },true);
 let captured='';
 function side(e){
  const key=buttonCode(e.button);if(!key)return;
  const inside=editor.open||e.target.closest?.('#stage')&&!e.target.closest('#palette,#tour,#quickMenu');
  if(!captured&&!inside)return;
  if(!editor.open&&!map.has(key)&&!captured)return;
  if(e.type==='pointerdown')captured='';
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='pointerdown'||e.type==='mousedown'&&!captured){
   captured=key;
   if(editor.open)assign(key);
   else if(inside)run(map.get(key),e)
  }
  if(e.type==='auxclick'||e.type==='mouseup')captured=''
 }
 for(const n of ['pointerdown','mousedown','pointerup','mouseup','auxclick'])window.addEventListener(n,side,true);
 window.addEventListener('blur',()=>{captured=''});
 return {open(){find.value='';draw();editor.showModal();list.scrollTop=0;find.focus()},hint,format,
  match(e){
   const hit=map.get(token(e));
   if(!hit&&e.altKey&&map.get(token({code:e.code,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,metaKey:e.metaKey}))==='lens')return 'lens';
   return hit
  },
  active:()=>editor.open}
}
