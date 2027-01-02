import {icon,label} from './icons.js';
import {presets} from '../engine/techniques.js';

// The same symbols are used on the timeline, in the inspector and
// in the contextual palette. No dependence on platform icon fonts.
const shapes={
 print:'<g fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="5.6"/><circle cx="8" cy="15" r="5.6"/><circle cx="16" cy="15" r="5.6"/></g>',
 etch:'<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 4Q9 1 13 3T18 4M3 9Q8 3 14 6T21 8M2 13Q8 6 14 10T22 11M2 17Q8 10 14 14T22 15M5 20Q9 15 14 18T19 19M9 22Q11 20 14 22"/></g>',
 burn:'<path fill-rule="evenodd" d="M13 1c1 7-5 7-5 12-2-1-2-4-2-5-8 11 6 20 13 11 3-4 2-9-2-13 0 3 0 4-1 5 0-4 0-6-3-10Zm0 11c-1 4-4 4-4 6a3.4 3.4 0 1 0 6 0c0-2-1-3-2-6Z"/>',
 cut:'<path d="M2 4h8v16H2zM14 4h8v16h-8zM14 4v16" fill="currentColor"/><path d="M15 5h6v14h-6z" fill="var(--face)"/>',
 step:'<path d="M2 4h10v4H2zm5 6h10v4H7zm5 6h10v4H12z"/>',
 ink:'<path d="M9 5C10 2 14 2 15 5Q16 7 18 7C22 8 22 12 19 13Q17 13 18 16C19 19 15 21 13 19Q11 17 9 19C6 21 3 18 5 15Q6 13 4 12C1 10 3 6 6 7Q8 8 9 5Z"/><circle cx="19.5" cy="4" r="1.4"/><circle cx="3.5" cy="19.5" r="1.25"/><circle cx="21" cy="16" r=".85"/>',
 tear:'<path d="M2 4h9L8 9l2.2 2L6 16l2 1.4L6 20H2ZM22 4h-6l-3.7 5.4 2.3 1.8L10 16l2 1.4-1.6 2.6H22Z"/>',
 brush:'<path d="M2.5 14 16 3l-1.1 2.4L19 3l-1.6 2.8L21 4l-3.4 5-9.7 7.2L10 13l-6 3.8 2.2-3.5L2 16zM6 20l15-11.5L20 12l-3 2.5 4-1.5-6 5 1-2-7.5 5L11 17Z"/><circle cx="3" cy="19" r="1.2"/>',
 loaded:'<path d="M20.2 1.9a1.7 1.7 0 0 1 2.1 2.6L16.5 12l-4.3-4.3Z M10.9 8.7l4.5 4.6-1.9 1.9-4.6-4.6Z M7.8 11.6l4.7 4.7c-1.7 4.6-5.5 5.6-10.9 5.3l2.9-2.4-3.2.8c3.6-2.5 1.5-6.8 6.5-8.4Z"/>',
 roller:'<rect x="2" y="3" width="16" height="7" rx="1.7"/><path d="M19 6.5h2.5v5L12 14v3" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/><rect x="9.8" y="15" width="4.4" height="7.5" rx="1.7"/>',
 peel:'<path d="M2 3h20v4C11 9 6.5 14 5 21H2Z"/><path d="M7 21c1-5 5-9 11-11-2 5-1 8 3 11Z"/><path d="M20 10q-1 5 2 8V9Z"/>',
 spatter:'<path d="M5 9c2-2 3 0 5-3l.9 2c2 2 6-2 6 3 0 2-.6 2-2 4-1 2-4 5-7 2-1-1-1-3-3-4s-2-3 0-4Z"/><circle cx="4" cy="5" r="1.6"/><circle cx="16" cy="4" r="2"/><circle cx="21" cy="10" r="1"/><circle cx="20" cy="17" r="2.2"/><circle cx="3" cy="18" r="1.3"/><circle cx="14" cy="21" r="1"/>',
 pixel:'<path d="M2 4h7v4H2zm0 6h4v4H2zm0 6h7v4H2zM8 10h4v4H8zm3-6h4v4h-4zm3 6h3v3h-3zm-3 6h3v3h-3zm7-12h3v3h-3zm1 10h3v3h-3zm-4 4h2v2h-2z"/>',
 hold:'<path d="M3 6h18v2H3zm3 5h12v2H6zm-2 5h16v2H4z"/>',
 scroll:'<path d="M3 6h8v2H3zm0 5h11v2H3zm0 5h8v2H3zm14 2V9h-4l5-6 5 6h-4v9z"/>',
 crawl:'<path d="M2 9l2 7 6-4-4-1C10 4 18 6 20 14l2-.4C20 3 8 2 4.2 10.4zM3 19h18v2H3z"/>',
 words:'<path d="M2 8h5v5H2zm7 0h7v5H9zm9 0h4v5h-4zM9 15h7v2H9z"/>',
 karaoke:'<circle cx="14" cy="5" r="2.6"/><path d="M2 18h5v2H2zm7 0h6v2H9zm8 0h5v2h-5z"/><path d="M2 15Q6 5 9 15Q10 10 12 9M17 8Q20 10 21 15" fill="none" stroke="currentColor" stroke-width="1.7"/>',
 press:'<path d="M8 6a4 4 0 1 1 8 0l-1 5h3c2 0 3 1 3 4H3c0-3 1-4 3-4h3zM3 17h18v2H3z"/>',
 bars:'<path d="M1 9h2v6H1zm4-4h2v14H5zm4 2h2v10H9zm4-4h2v18h-2zm4 5h2v8h-2zm4 2h2v4h-2z"/>',
 rms:'<path d="M1 11 4 7l3 2 3-7 4 7 4-4 3 5 2 1v2l-3 2-3 4-3-4-4 7-3-7-3 2-3-4z" opacity=".52"/><path d="M1 12 6 10l2 1 2-5 4 5 4-2 5 3-5 3-4-2-4 5-2-5-2 1z"/>',
 bands:'<path d="m1 6 4-3 6 2 6-3 6 4v1H1zm0 6 6-3 5 2 5-2 6 3v1H1zm0 6 7-3 7 2 4-2 4 3v2H1z"/>',
 spectro:'<path d="M1 5h3v14H1zm8-2h3v18H9zm8 3h3v12h-3z" opacity=".44"/><path d="M1 10h3v5H1zm4-3h3v12H5zm4 5h3v6H9zm4-8h3v12h-3zm4 5h3v4h-3zm4-2h2v13h-2z"/>',
 arc:'<path d="M2 17a10.5 10.5 0 0 1 20 0M4 10l-2-2m10-4V1m8 9 2-2" fill="none" stroke="currentColor" stroke-width="1.9"/>',
 flat:'<path d="M2 16h20v2H2zm1-9h4v6H3zm7 0h4v6h-4zm7 0h4v6h-4z"/>'
};
export function symbol(node,id){
 if(!shapes[id]){icon(node,id);return}
 node.querySelector(':scope > svg')?.remove();
 node.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">'+shapes[id]+'</svg>')
}
export const cuts=Object.entries(presets).map(([id,[name,short]])=>[id,name,id,short]);
export const motion=[['hold','In Place','hold','Hold'],['scroll','Scroll','scroll'],['crawl','Marquee','crawl','Marquee'],['step','Word by Word','words','Words'],['karaoke','Bouncing Ball','karaoke','Ball'],['press','Letterpress','press','Press']];
export const waves=[['bars','Bars','bars','Bars'],['rms','Peak + RMS','rms','Peak'],['bands','3 bands','bands','Bands'],['spectro','Spectrogram','spectro','Spectra']];

export function choices(host,name,rows,style='',index=0){
 const entries=rows.map(a=>typeof a==='string'?[a,a]:a);
 host.classList.add('choices');if(rows===cuts)host.classList.add('cutBank');if(style)host.classList.add(...style.split(' '));
 host.setAttribute('role','group');host.setAttribute('aria-label',name);
 host.style.setProperty('--count',entries.length);
 let value=index,locked=false,partial=[],blocked=new Set();
 const buttons=entries.map(([key,title,glyph,short=title],i)=>{
  const b=document.createElement('button');b.type='button';b.dataset.value=key;label(b,title);
  if(glyph)symbol(b,glyph);
  if(short){const text=document.createElement('span');text.textContent=short;b.append(text)}
  b.addEventListener('click',()=>{
   if(b.disabled)return;value=i;partial=[];refresh();host.dispatchEvent(new Event('change',{bubbles:true}))
  });
  if(rows===cuts&&host.id!=='cutType')transitionIcon(b,key)
  if(rows===motion&&host.id!=='lyricMotion')lyricIcon(b,key)
  host.append(b);return b
 });
 function refresh(){
  const first=buttons.findIndex((_,i)=>!blocked.has(i)),focus=value>=0&&!blocked.has(value)?value:first;
  buttons.forEach((b,i)=>{
   b.disabled=locked||blocked.has(i);b.tabIndex=i===focus?0:-1;
   b.setAttribute('aria-pressed',partial.includes(entries[i][0])?'mixed':String(i===value))
  });
  host.dataset.value=entries[value]?.[0]??'mixed';
  host.setAttribute('aria-disabled',String(locked))
 }
 Object.defineProperties(host,{
  selectedIndex:{get:()=>value,set:n=>{value=n;partial=[];refresh()}},
  value:{get:()=>entries[value]?.[0]??'mixed',set:s=>{value=entries.findIndex(a=>a[0]===s);partial=[];refresh()}},
  disabled:{get:()=>locked,set:s=>{locked=!!s;refresh()}}
 });
 host.block=(i,b)=>{if(b)blocked.add(i);else blocked.delete(i);refresh()};
 host.mixed=list=>{value=-1;partial=list;refresh()};
 host.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||host.closest('#quickMenu'))return;
  const list=buttons.filter(b=>!b.disabled),i=list.indexOf(e.target);
  const step=host.classList.contains('cutBank')?getComputedStyle(host).gridTemplateColumns.split(' ').length:1;
  const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i+step,ArrowUp:i-step,Home:0,End:list.length-1}[e.key];
  if(e.key==='Enter'||e.key===' '&&host.dataset.keyboard){e.preventDefault();e.stopPropagation();if(!e.repeat)e.target.click();return}
  if(next==null||!host.matches(':focus-within')||!host.dataset.keyboard)return;
  e.preventDefault();e.stopPropagation();
  const b=list[(next+list.length)%list.length];b.focus({preventScroll:true});b.click()
 });
 host.addEventListener('pointerdown',()=>delete host.dataset.keyboard);
 host.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))host.dataset.keyboard='1'});
 refresh();return host
}

const labels={
 'Composition':[['YouTube','YouTube','wide'],['Canvas','Canvas','tall']],
 'Preset':[['preview','Quick Preview','play','Preview'],['youtube','YouTube 4K','wide','YouTube 4K'],['spotify','Spotify Canvas','tall','Canvas'],['prores','Production Master','layers','Master'],['png','PNG Sequence','image','PNG Sequence'],['custom','Custom','controls','Custom']],
 'Range':[['full','Full Song',null,'Full Song'],['range','Selected Range',null,'Selection'],['next','Next 6 seconds',null,'Next 6 s']],
 'Format':[['avc','H.264 · MP4',null,'H.264'],['prores','ProRes 422 HQ · MOV',null,'ProRes HQ'],['png','PNG · ZIP',null,'PNG'],['hevc','HEVC · MP4',null,'HEVC']],
 'Encoder':[['auto','Automatic'],['cpu','Local CPU'],['web','Browser']]
};
export function optionRow(parent,name,items,initial){
 const row=document.createElement('div'),text=document.createElement('div'),host=document.createElement('div');
 row.className='optionRow';text.textContent=name;text.className='rowName';row.append(text,host);
 row.dataset.option=name;parent.append(row);
 return choices(host,name,labels[name]||items,'inline',initial)
}


// One short gesture, scoped to the control's own document (including Records).
// Pointer focus must not replay the gesture when the user clicks.
export function previewGlyph(button,paint,reset,turn=0){
 const view=button.ownerDocument.defaultView
 const quiet=view.matchMedia('(prefers-reduced-motion: reduce)')
 let frame=0,amount=0,inside=false,leaving=false
 function end(){
  view.cancelAnimationFrame(frame);frame=amount=0;leaving=false;reset()
 }
 function play(){
  if(button.disabled||quiet.matches||frame&&!leaving)return
  view.cancelAnimationFrame(frame);leaving=false
  const start=view.performance.now()-amount*800
  function tick(now){
   if(quiet.matches||button.disabled||!button.isConnected||button.closest('[hidden]'))return end()
   amount=Math.max(0,(now-start)/800)
   if(amount>=1)return end()
   paint(amount)
   frame=view.requestAnimationFrame(tick)
  }
  frame=view.requestAnimationFrame(tick)
 }
 function settle(){
  if(!frame||leaving)return
  view.cancelAnimationFrame(frame);leaving=true
  const from=amount,to=from<turn?0:1,start=view.performance.now()
  function tick(now){
   const u=Math.max(0,(now-start)/165)
   if(u>=1||quiet.matches||!button.isConnected||button.closest('[hidden]'))return end()
   amount=to+(from-to)*(1-u)**2
   paint(amount)
   frame=view.requestAnimationFrame(tick)
  }
  frame=view.requestAnimationFrame(tick)
 }
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='touch'||e.buttons)return
  inside=true;play()
 })
 const leave=()=>{inside=false;settle()}
 button.addEventListener('pointerleave',leave)
 button.addEventListener('pointercancel',leave)
 button.addEventListener('focus',()=>{if(!inside&&button.matches(':focus-visible'))play()})
 button.addEventListener('blur',()=>{if(!inside)settle()})
}

// Preserve the actual material silhouette, including the stepped and torn edges.
function transitionIcon(button,kind){
 const svg=button.querySelector('svg')
 previewGlyph(button,u=>{
  const p=(1-(1-u)**2)*110
  if(kind==='cut')svg.style.clipPath='inset(0 '+(u<.28?50:0)+'% 0 0)'
  else if(['ink','burn','spatter','print'].includes(kind))svg.style.clipPath='circle('+p+'% at 45% 54%)'
  else{
   const rows=kind==='pixel'?6:kind==='step'?3:18
   const path=['0% 0%']
   for(let i=0;i<rows;i++){
    const offset=kind==='step'?i*10:kind==='roller'?0:kind==='etch'?(i%2)*15:Math.sin(31.78*i+1)*9
    const x=Math.max(0,p-offset*(1-u))+'% '
    path.push(x+100*i/rows+'%',x+100*(i+1)/rows+'%')
   }
   svg.style.clipPath='polygon('+path.join(',')+',0% 100%)'
  }
 },()=>svg.style.clipPath='')
}
function lyricIcon(button,kind){
 const svg=button.querySelector('svg'),mark=svg.firstElementChild
 previewGlyph(button,t=>{
  const arc=Math.sin(Math.PI*t)**2,shift=arc*Math.cos(Math.PI*t)*9
  if(kind==='hold')mark.setAttribute('transform','translate(12 12) scale('+(1-.14*arc)+') translate(-12 -12)')
  if(kind==='scroll')mark.setAttribute('transform','translate(0 '+shift+')')
  if(kind==='crawl')mark.setAttribute('transform','rotate('+shift*7+' 12 19)')
  if(kind==='step')mark.setAttribute('transform','translate('+shift+' 0)')
  if(kind==='karaoke')svg.children[1].setAttribute('cy',5+6*Math.sin(2*Math.PI*t)**2)
  if(kind==='press')mark.setAttribute('transform','translate(0 '+(2*arc)+')')
 },()=>{mark.removeAttribute('transform');if(kind==='karaoke')svg.children[1].setAttribute('cy',5)},.5)
}
