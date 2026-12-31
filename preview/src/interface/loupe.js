// Copy a small part of the live render before WebGL releases its drawing buffer.
// The point lives in view coordinates and follows zoom and pan automatically.
const last={art:[.39,.67],vertical:[.34,.59]};
let watching='art',installed=false;
export function followLoupe(refresh){
 if(installed)return;
 installed=true;
 let waiting=false;
 const stage=document.getElementById('stage');
 stage.addEventListener('pointermove',e=>{
  if(e.buttons||waiting||!document.querySelector('.transitionLoupe:not([hidden])'))return;
  const x=e.clientX,y=e.clientY;
  waiting=true;requestAnimationFrame(()=>{
   waiting=false;
   for(const id of ['art','vertical']){
    const rect=document.getElementById(id).getBoundingClientRect();
    if(!rect.width||!rect.height||x<rect.left||y<rect.top||x>rect.right||y>rect.bottom)continue;
    watching=id;last[id]=[(x-rect.x)/rect.width,(y-rect.y)/rect.height];
    if([...document.querySelectorAll('.transitionLoupe:not([hidden])')].some(el=>el.offsetWidth))refresh();
    break
   }
  })
 },{passive:true})
}
export function paintLoupes(view){
 const id=view==='both'?watching:view==='tall'?'vertical':'art';
 const src=document.getElementById(id);
 if(!src||!src.width||!src.height)return;
 const [u,v]=last[id],size=Math.max(24,Math.round((id==='art'?src.width:src.height)*.03));
 const x=Math.max(0,Math.min(src.width-size,Math.round(u*src.width-size*.5)));
 const y=Math.max(0,Math.min(src.height-size,Math.round(v*src.height-size*.5)));
 for(const el of document.querySelectorAll('.transitionLoupe:not([hidden])')){
  if(!el.offsetWidth)continue;
  el.getContext('2d',{alpha:false}).drawImage(src,x,y,size,size,0,0,el.width,el.height)
 }
}
