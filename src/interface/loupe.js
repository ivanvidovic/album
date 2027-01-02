// Copy a small part of the live render before WebGL releases its drawing buffer.
// The point lives in view coordinates and follows zoom and pan automatically.
const last={art:[.39,.67],vertical:[.34,.59]};
let inspecting=false,watching='art',installed=false;
export function followLoupe(refresh){
 if(installed)return;
 installed=true;
 let waiting=false;
 const stage=document.getElementById('stage');
 stage.addEventListener('pointerleave',()=>{inspecting=false;for(const el of document.querySelectorAll('.transitionLoupe'))if(proof.has(el))el.getContext('2d').drawImage(proof.get(el),0,0);refresh()})
 stage.addEventListener('pointermove',e=>{
  if(e.buttons||waiting||!document.querySelector('.transitionLoupe:not([hidden])'))return;
  const x=e.clientX,y=e.clientY;
  waiting=true;requestAnimationFrame(()=>{
   waiting=false;
   for(const id of ['art','vertical']){
    const rect=document.getElementById(id).getBoundingClientRect();
    if(!rect.width||!rect.height||x<rect.left||y<rect.top||x>rect.right||y>rect.bottom)continue;
    inspecting=true;watching=id;last[id]=[(x-rect.x)/rect.width,(y-rect.y)/rect.height];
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
 const [u,v]=last[id],size=Math.max(24,Math.round((id==='art'?src.width:src.height)*.36));
 const x=Math.max(0,Math.min(src.width-size,Math.round(u*src.width-size*.5)));
 const y=Math.max(0,Math.min(src.height-size,Math.round(v*src.height-size*.5)));
 for(const el of document.querySelectorAll('.transitionLoupe:not([hidden])')){
  if(!el.offsetWidth||el.dataset.ready&&!inspecting)continue;
  el.getContext('2d',{alpha:false}).drawImage(src,x,y,size,size,0,0,el.width,el.height)
 }
}

const proof=new WeakMap()
export function drawDetail(image,other){
 for(const el of document.querySelectorAll('.transitionLoupe')){
  if(el.closest('#durationPanel')==null&&!el.offsetWidth)continue
  const ctx=el.getContext('2d',{alpha:false})
  for(const [i,src] of (other?[image,other]:[image]).entries()){
   const size=Math.min(src.width,src.height)*.64,part=other?.5:1
   ctx.drawImage(src,(src.width-size)/2+i*part*size,(src.height-size)/2,size*part,size,i*part*el.width,0,part*el.width,el.height)
  }
  el.dataset.ready='true'
  const backup=proof.get(el)||document.createElement('canvas')
  if(backup.width!==el.width||backup.height!==el.height){backup.width=el.width;backup.height=el.height}
  backup.getContext('2d').drawImage(el,0,0)
  proof.set(el,backup)
 }
}
