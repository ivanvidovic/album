import {beside,moveBox} from './float.js'
const icons={
 sleeveStar:'M12 2.5l2.95 6.1 6.75.95-4.9 4.75 1.2 6.7-6-3.15L6 21l1.2-6.7-4.9-4.75 6.75-.95z',
 grid36:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 rotate36:'M2 9.5Q2 8 3.5 8h11Q16 8 16 9.5v9q0 1.5-1.5 1.5h-11Q2 20 2 18.5ZM10 3h2a8 8 0 0 1 8 8v1m-2.6-2.6L20 12l2.6-2.6',
 markCue:'M5 22V3h14l-3.5 5L19 13H5',
 structure:'M3 6h18v12H3zM10 6v12M16 6v12',
 scissors:'M21 4 8 17M21 20 8 7M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 chainCue:'M9 14 15 8M8 8l3-3a5 5 0 0 1 7 7l-2 2M16 16l-3 3a5 5 0 0 1-7-7l2-2',
 noteCue:'M4 3h16v13l-5 5H4zM14 21v-6h6M8 8h8M8 12h4',

 meterEase:'M3 6h18M3 18h18M3 13h3l2-4 3 7 3-8 3 5h4',
 protect:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 square:'M3 3h18v18H3z',
 exportFile:'M4 4h10l5 5v12H4zM14 4v5h5M8 14h7M8 17h5',
 frameSize:'M3 4h18v16H3zM7 11V8h3m4 8h3v-3',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
 markOut:'M19 3v18M4 12h11m-5-5 5 5-5 5',

 sky:'M6 19a4.5 4.5 0 1 1 .5-9A6 6 0 0 1 18 9.5a4.8 4.8 0 0 1 0 9.5Z',
 chain:'M10 13a4 4 0 0 1 .3-5.3l3-3a4.2 4.2 0 1 1 6 6l-2 2M14 11a4 4 0 0 1-.3 5.3l-3 3a4.2 4.2 0 0 1-6-6l2-2',
 detach:'M4 4l3 3M3 9h2m4-6v2m8 12 3 3m-1-5h2m-6 4v2M12 6l1.3-1.3a4.2 4.2 0 1 1 6 6L18 12M12 18l-1.3 1.3a4.2 4.2 0 0 1-6-6L6 12',
 chapter:'M5 5h14v14H5zM9 5v14M15 5v14',
 markIn:'M5 3v18M20 12H9m5-5-5 5 5 5',
 family:'M3 5h18v14H3zM8 5v14M15 5v14',
 
 controls:'M3 6h7m4 0h7M3 12h2m5 0h11M3 18h12m4 0h2M10 4h4v4h-4zM5 10h5v4H5zM15 16h4v4h-4z',
 audition:'M6 4H3v16h3m12 0h3V4h-3M9 7l7 5-7 5z',

 guides:'M3 5h18v14H3zM12 2v6m0 8v6M1 12h5m12 0h5M10 12h4m-2-2v4',
 ripple:'M3 5v14M21 5v14M7 12h10m-4-4 4 4-4 4',
 duplicate:'M3 15V3h12M8 8h13v13H8zM11.5 14.5h6m-3-3v6',
 copy:'M3 15V3h12M8 8h13v13H8z',paste:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12h8m-8 4h5',
 all:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M8 8h8v8H8z',

 wide:'M2 6h20v12H2z',tall:'M6 2h12v20H6z',pair:'M1 6h13v12H1zM17 3h6v18h-6z',
 side:'M3 4h18v16H3zM15 4v16',crop:'M6 2v16h16M2 6h16v16M10 11h4m-2-2v4',
 down:'M6 9l6 6 6-6',pin:'M9 3h10v2l-2 1v6l2 2v1H6v-1l3-2V6L7 5V3zM12 15v7',
 lyrics:'M3 5h18M3 10h12M3 15h17M3 20h8',download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',upload:'M12 16V2m-5 5 5-5 5 5M4 13v8h16v-8',
 tour:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2l-2 2v1M12 17h.01',
 ink:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM9 15q.4 3 3 3',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',region:'M7 3H3v18h4m10 0h4V3h-4M6 12h12',
 save:'M4 4h13l3 3v13H4zM8 4v6h8V4M8 20v-6h8v6',
 image:'M3 4h18v16H3zM4 17l5-6 4 4 3-3 5 5M16 8h.4', 
  road:'M3 20 9 4 M21 20 15 4 M12 20v-4 M12 12v-2 M12 6v-.7',
  car:'M5 10l1.8-4.5h10.4L19 10l2 2v5.5H3V12L5 10Zm0 0h14M6 13.8h2m8 0h2M5 17.5v2.2M19 17.5v2.2',
  magnify:'M11 4a7 7 0 1 0 .001 0M16 16l5 5M8 11h6M11 8v6',
  dice:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7.3 7.3h.4M16.3 7.3h.4M7.3 16.7h.4M16.3 16.7h.4M11.8 12h.4',
  capture:'M3.5 5.5h11v13h-11zM14.5 10l6-3.5v11l-6-3.5M6 9h6',stopTake:'M6.5 6.5h11v11h-11z',
  undo:'M8 4 3 9l5 5 M4 9h10a6 6 0 0 1 0 12h-3',
  redo:'M16 4l5 5-5 5 M20 9H10a6 6 0 0 0 0 12h3',
  keyboard:'M3 5h18q1 0 1 1v12q0 1-1 1H3q-1 0-1-1V6q0-1 1-1ZM5.5 9h.3 M9.7 9h.3 M14 9h.3 M18.2 9h.3 M5.5 12h.3 M9.7 12h.3 M14 12h.3 M18.2 12h.3 M8 15.5h8',
  sun:'M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5M16.8 12a4.8 4.8 0 1 1-9.6 0 4.8 4.8 0 1 1 9.6 0',
  moon:'M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  collapse:'M9 4v5H4M15 4v5h5M4 15h5v5M20 15h-5v5',
  looks:'M2.5 19 10 6.5 17.5 19ZM13.2 11.8 16 8l6 11h-4.5M6 13l3.7.9L12 11M20 5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  motion:'M2 7h9 M3 12h5 M2 17h9 M22 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  type:'M4 8V5h16v3M12 5v15m-4 0h8',
  cut:'M3 6h6v12H3zM15 6h6v12h-6z M12 3v18',
  step:'M3 17h5v-5h6V7h7',
  reset:'M4 5v5h5M4.5 10a8 8 0 1 1 1.5 7',
  eye:'M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  blind:'M3 3l18 18M5 9l-3 3q6 8 13 6m-5-12q7-2 12 6l-3 3',
  add:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M6 18 18 6',
  stepL:'M6 12h13M12 6l-6 6 6 6',stepR:'M5 12h13M12 6l6 6-6 6',
  prev:'M5 5v14 M18.5 5 8 12l10.5 7Z',next:'M19 5v14M5.5 5l10.5 7-10.5 7Z',
  play:'M6.5 4.5 19 12 6.5 19.5Z',pause:'M6 5h3.5v14H6ZM14.5 5H18v14h-3.5Z',
  loop:'M18 2.5 21.5 6 18 9.5M21 6H7a4 4 0 0 0-4 4v2M6 14.5 2.5 18 6 21.5M3 18h14a4 4 0 0 0 4-4v-2',
  record:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  addCue:'M12 2 22 12 12 22 2 12ZM8.5 12h7M12 8.5v7',
  trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  snap:'M4 4v10a8 8 0 1 0 16 0V4h-5v10a3 3 0 1 1-6 0V4H4ZM4 9h5m6 0h5',
  fit:'M3 5v14M21 5v14M7 12h10M10 9l-3 3 3 3m4-6 3 3-3 3',
  wave:'M2 11v3 M6 7v10M10 3v18M14 6v12M18 9v6M22 11v2',
  layers:'M2 8 12 3l10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  folder:'M3 5h6l2 2h10v12H3V5ZM3 10h18',
  clear:'M4 6h15M4 12h8M4 18h6m5-4 6 6m0-6-6 6',
  check:'M4 12l5 5L20 6'
};
export function icon(el,name) {
  el.querySelector(':scope > svg')?.remove();
  const filled=['play','pause','prev','next'].includes(name);
  el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>');
}
export function label(el,title){
  el.dataset.tip=title;el.setAttribute('aria-label',title.split(' · ')[0]);el.removeAttribute('title');
}
export function initIcons(keyHint){
  for(const el of document.querySelectorAll('[data-icon]'))icon(el,el.dataset.icon);
  for(const el of document.querySelectorAll('[title]'))label(el,el.title);
  const tip=document.getElementById('tip');let timer,owner;
  // A modal dialog lives above all document z-indexes. The tip belongs
  // to its trigger's dialog, including in browsers without popovers.
  const hide=()=>{
    clearTimeout(timer);owner=null;
    if(tip.popover&&tip.matches(':popover-open'))tip.hidePopover();
    tip.hidden=true;
    if(tip.parentElement!==document.body)document.body.append(tip)
  };
  if(tip.showPopover)tip.popover='manual';
  document.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch')return;
    if(e.target.closest('.editionSwatches,.fillGrid,#stockChoices')){hide();return}
    const el=e.target.closest('[data-tip]');if(!el||el.contains(e.relatedTarget))return;
    hide();timer=setTimeout(()=>{
      if(!el.isConnected||!el.matches(':hover')||!el.dataset.tip||el.closest('[inert]'))return;
      const dialog=el.closest('dialog[open]');
      if(!dialog&&window.CSS?.supports?.('selector(:modal)')&&document.querySelector('dialog:modal'))return;
      if(dialog)dialog.append(tip);
      owner=el;
      const r=el.getBoundingClientRect();tip.textContent=keyHint?.(el)||el.dataset.tip;
      tip.style.left='0px';tip.style.top='0px';tip.hidden=false;
      if(tip.popover)tip.showPopover();
      moveBox(tip,beside(r,tip.offsetWidth,tip.offsetHeight,'top'))
    },360);
  });
  document.addEventListener('pointerout',e=>{
    const el=e.target.closest('[data-tip]')||owner;
    if(el&&!el.contains(e.relatedTarget))hide()
  });
  for(const ev of ['pointerdown','wheel','keydown','scroll','close','focusout'])document.addEventListener(ev,hide,true);
  for(const ev of ['blur','resize'])window.addEventListener(ev,hide);
}
