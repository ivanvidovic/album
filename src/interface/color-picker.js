// All editors use sRGB as the interchange format. Hue survives a visit to grey.
const cap=(v,m=1)=>Math.min(m,Math.max(0,v))
const hex=rgb=>'#'+rgb.map(n=>Math.round(cap(n,255)).toString(16).padStart(2,'0')).join('').toUpperCase()
export function parseColor(v){
 let s=v.trim().replace(/^#/,'')
 if(/^[0-9a-f]{3}$/i.test(s))s=[...s].map(c=>c+c).join('')
 return /^[0-9a-f]{6}$/i.test(s)?s.match(/../g).map(c=>parseInt(c,16)):null
}
export function hsv(rgb,last=0){
 const [r,g,b]=rgb.map(v=>v/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b)
 const h=d?((v===r?(g-b)/d:v===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:last
 return [h,v?d/v:0,v]
}
export function rgb([h,s,v]){
 const c=v*s,z=h/60%6,x=c*(1-Math.abs(z%2-1))
 return [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(z)].map(n=>255*(v-c+n))
}
export function hsl([h,s,v]){
 const l=v*(1-s/2)
 return [h,100*(l===0||l===1?0:(v-l)/Math.min(l,1-l)),100*l]
}
export function fromHsl([h,s,l]){
 l/=100
 const v=l+s/100*Math.min(l,1-l)
 return [h,v?2*(1-l/v):0,v]
}
export function colorStudio(read,write){
 const box=document.createElement('dialog')
 box.id='colorStudio';box.setAttribute('aria-labelledby','swTitle')
 box.innerHTML=`<header><strong id="swTitle"></strong><button title="Cancel Color Change" aria-label="Cancel Color Change" data-cancel>×</button></header>
 <div class="field20" tabindex="0" aria-label="Saturation and brightness. Use arrow keys."><i></i></div>
 <div class="pick20"><button title="Sample Color" aria-label="Eyedropper" data-eye><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14 7l4-4a2 2 0 013 3l-4 4m-6-6 9 9m-7-7L4 16l-1 5 5-1 9-9"/></svg></button><input type="range" aria-label="Hue" max="360" step="1"><button title="Restore Original Color" data-was></button><i data-now></i></div>
 <label class="alpha20">Opacity<input type="range" max="100" aria-label="Opacity"><output></output></label>
 <nav><button>HEX</button><button>RGB</button><button>HSL</button></nav>
 <div class="hex20"><input aria-label="Hex Color" autocomplete="off" spellcheck="false"><button data-copy title="Copy Hex" aria-label="Copy Hex"><svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><rect x="7" y="6" width="10" height="12" rx="2"/><path d="M4 14H3V2h10v2"/></svg></button></div>
 <div class="channels20"></div>
 <footer><small aria-live="polite"></small></footer><div class="recent20"></div>`
 document.body.append(box)
 const $=s=>box.querySelector(s),pad=$('.field20'),cursor=$('i'),hue=$('.pick20 input'),code=$('.hex20 input'),alpha=$('.alpha20 input'),info=$('small'),recent=$('.recent20')
 let mode=cap(+read('colorMode',0)||0,2),session,value,A,active=false
 const modes=[...box.querySelectorAll('nav button')]
 const channels=Array.from({length:3},(_,i)=>{
  const label=document.createElement('label'),name=document.createElement('span'),input=document.createElement('input')
  input.type='number';input.min=0;label.append(name,input);$('.channels20').append(label)
  input.oninput=()=>{
   if(!input.value)return
   const values=mode===1?rgb(value):hsl(value)
   values[i]=cap(+input.value,+input.max)
   value=mode===1?hsv(values,value[0]):fromHsl(values)
   paint(true,input)
  }
  input.onblur=()=>paint(false)
  return {input,name}
 })
 function paint(send=true,typing=null){
  if(!session)return
  const [h,s,v]=value,col=hex(rgb(value)),values=mode===1?rgb(value):hsl(value)
  hue.value=h;pad.style.backgroundColor='hsl('+h+' 100% 50%)'
  cursor.style.left=s*100+'%';cursor.style.top=(1-v)*100+'%'
  alpha.value=A;$('output').textContent=A+'%'
  $('[data-now]').style.background=col;$('[data-now]').style.opacity=A/100
  if(typing!==code)code.value=col
  info.textContent=recent.childElementCount?'Recent Colors':'';code.removeAttribute('aria-invalid')
  $('.hex20').hidden=!!mode;$('.channels20').hidden=!mode
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i)))
  channels.forEach(({name,input},i)=>{
   name.textContent=(mode===1?'RGB':'HSL')[i]
   input.max=mode===1?255:i?100:360
   if(input!==typing)input.value=Math.round(values[i])
  })
  if(send)session.preview(col,A)
 }
 modes.forEach((b,i)=>b.onclick=()=>{mode=i;write('colorMode',i);paint(false)})
 function move(e){
  const r=pad.getBoundingClientRect()
  value=[value[0],cap((e.clientX-r.left)/r.width),1-cap((e.clientY-r.top)/r.height)]
  paint()
 }
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);move(e)}
 pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))move(e)}
 pad.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();const n=e.shiftKey?.1:.01
  value[1]=cap(value[1]+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0))
  value[2]=cap(value[2]+(e.key==='ArrowUp'?n:e.key==='ArrowDown'?-n:0));paint()
 }
 hue.oninput=()=>{value[0]=+hue.value;paint()}
 alpha.oninput=()=>{A=+alpha.value;paint()}
 code.onfocus=()=>code.select()
 code.oninput=()=>{
  const c=parseColor(code.value)
  if(!c){code.setAttribute('aria-invalid','true');info.textContent='Use 3 or 6 hex digits';return}
  value=hsv(c,value[0]);paint(true,code)
 }
 code.onpaste=e=>{e.preventDefault();code.value=e.clipboardData.getData('text').trim();code.oninput()}
 $('[data-copy]').onclick=async()=>{
  if(code.hasAttribute('aria-invalid'))return
  const color=hex(rgb(value))
  try{await navigator.clipboard.writeText(color);info.textContent='Copied '+color}
  catch{code.value=color;code.select();info.textContent=document.execCommand('copy')?'Copied '+color:'Press Ctrl/Cmd + C'}
 }
 function restore(){value=hsv(parseColor(session.color));A=session.alpha??100;paint()}
 $('[data-was]').onclick=restore
 function finish(ok){
  if(!session)return
  if(ok&&code.hasAttribute('aria-invalid')){code.focus();return}
  const done=session,c=hex(rgb(value))
  session=null;active=false;document.body.classList.remove('sampling20');box.close()
  if(ok){
   write('recentColors',[c,...read('recentColors',[]).filter(x=>x!==c)].slice(0,9))
   done.commit(c,A)
  }else done.cancel()
 }
 box.oncancel=e=>{e.preventDefault();finish(false)}
 // Keep the modal backdrop in place through pointerup. A drag that
 // starts in the field is never interpreted as an outside click.
 let leaving=false
 function outside(e){
  if(e.target!==box)return false
  const r=box.getBoundingClientRect()
  return e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom
 }
 box.addEventListener('pointerdown',e=>{leaving=outside(e)},true)
 box.onpointercancel=()=>{leaving=false}
 box.addEventListener('click',e=>{
  if(!leaving||!outside(e))return
  leaving=false;e.stopImmediatePropagation();e.preventDefault();finish(true)
 },true)
 $('[data-cancel]').onclick=()=>finish(false)
 window.addEventListener('keydown',e=>{
  if(!session)return
  if(e.key==='Escape'||e.key==='Enter'&&!e.target.closest('button')){
   e.stopImmediatePropagation();e.preventDefault();finish(e.key==='Enter')
  }else if(!['Tab','Shift'].includes(e.key))e.stopImmediatePropagation()
 },true)
 function position(){
  if(!session)return
  const el=session.anchor,r=el.getBoundingClientRect(),frame=el.ownerDocument.defaultView.frameElement?.getBoundingClientRect()
  const x=r.x+(frame?.x||0),y=r.y+(frame?.y||0),w=box.offsetWidth,h=box.offsetHeight
  box.style.left=Math.max(7,Math.min(innerWidth-w-7,x>w+16?x-w-10:x+r.width+10))+'px'
  box.style.top=Math.max(7,Math.min(innerHeight-h-7,y-28))+'px'
 }
 window.addEventListener('resize',position)
 $('[data-eye]').onclick=async()=>{
  const prior=session
  if(window.EyeDropper){
   try{const {sRGBHex}=await new EyeDropper().open();if(prior===session){value=hsv(parseColor(sRGBHex));paint()}return}
   catch(e){if(e.name==='AbortError')return}
  }
  active=true;box.close();document.body.classList.add('sampling20')
 }
 function sample(e){
  if(!active)return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.type==='pointerdown')return
  active=false;document.body.classList.remove('sampling20')
  const c=e.target.ownerDocument.elementFromPoint(e.clientX,e.clientY)?.closest('canvas')
  if(!session)return
  box.showModal();position()
  if(!c){info.textContent='Choose a canvas to sample';return}
  try{
   const r=c.getBoundingClientRect(),p=document.createElement('canvas'),g=p.getContext('2d')
   g.drawImage(c,Math.floor((e.clientX-r.x)*c.width/r.width),Math.floor((e.clientY-r.y)*c.height/r.height),1,1,0,0,1,1)
   const data=g.getImageData(0,0,1,1).data
   if(!data[3])throw Error()
   value=hsv([...data.slice(0,3)]);paint()
  }catch{info.textContent='Choose a visible canvas color'}
 }
 const windows=new WeakSet()
 function listen(w){if(windows.has(w))return;windows.add(w);for(const k of ['pointerdown','click'])w.addEventListener(k,sample,true)}
 listen(window)
 return config=>{
  if(session)finish(false)
  leaving=false;session=config;listen(config.anchor.ownerDocument.defaultView)
  value=hsv(parseColor(config.color));A=config.alpha??100
  $('#swTitle').textContent=config.label
  $('.alpha20').hidden=config.alpha==null
  $('[data-was]').style.background=config.color
  recent.replaceChildren()
  for(const col of read('recentColors',[])){
   const b=document.createElement('button');b.title=col;b.style.background=col
   b.onclick=()=>{value=hsv(parseColor(col),value[0]);paint()}
   recent.append(b)
  }
  recent.hidden=!recent.childElementCount;paint(false);box.showModal();position()
 }
}

// All inspector and label fields share the same color and contrast rules.
export function colorField(b,color,caption){
 let values=parseColor(color)
 if(!values){
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.fillStyle=color;ctx.fillRect(0,0,1,1)
  values=Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3))
 }
 const c=hex(values)
 if(b.dataset.field===c&&b.textContent===(caption||c))return
 const [r,g,v]=values.map(x=>x<=10?x/3294.6:((x/255+.055)/1.055)**2.4)
 b.dataset.field=c
 b.style.setProperty('--chip',c)
 b.style.setProperty('--contrast',.2126*r+.7152*g+.0722*v>.179?'#101010':'#fff')
 b.textContent=caption||c
 b.setAttribute('aria-description',c)
}
