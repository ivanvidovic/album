import {framing} from '../modules/renderer.js';

// All geometry is in the artwork's local units. Distance along the arc
// follows the actual type baseline, even at the ends of long captions.
export function typeTarget(host,rows,settings){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1920 1080');svg.setAttribute('aria-hidden','true');
 svg.id=host.id==='frame'?'typeTarget':'otherTypeTarget';svg.classList.add('typeTarget');host.append(svg);
 let active=null,hover=null;
 function hit(x,y){
  let best=null,score=Infinity;
  const set=settings(),area=set.board;const pad=6*area.width/Math.max(120,host.getBoundingClientRect().width)/framing(set,area.tall).z;
  for(const row of rows()){
   const c=row.circle;
   const along=c?Math.atan2(x-c.x,c.y-y)*c.r:x;
   const up=c?Math.hypot(x-c.x,y-c.y)-c.r:row.y-y;
   if(along<row.left-pad||along>row.right+pad||up<-.23*row.em-pad||up>row.em+pad)continue;
   const d=Math.abs(up-row.em*.39);
   if(d<score){best=row;score=d}
  }
  return best
 }
 function paint(){
  if(active==null&&hover==null){if(svg.style.display!=='none')svg.style.display='none';return}
  const row=rows().find(x=>x.index===(active??hover));
  if(!row){svg.style.display='none';return}
  const set=settings(),area=set.board,c=row.circle,{z,dx,dy}=framing(set,area.tall);
  svg.setAttribute('viewBox',[area.x,area.y,area.width,area.height].join(' '));
  const offset=Math.max(5,row.em*.23);
  function point(v,lift){
   return c?[c.x+(c.r-lift)*Math.sin(v/c.r),c.y-(c.r-lift)*Math.cos(v/c.r)]:[v,row.y+lift]
  }
  const a=point(row.left,offset),b=point(row.right,offset);
  const d='M'+a.join(' ')+(c?'A'+(c.r-offset)+' '+(c.r-offset)+' 0 0 1 ':'L')+b.join(' ');
  const radius=2.55*area.width/Math.max(1,host.getBoundingClientRect().width)/z;
  svg.style.display='block';svg.classList.toggle('editing',active!=null);
  svg.innerHTML='<g transform="translate('+dx+' '+dy+') scale('+z+')"><path d="'+d+'"/>'+
    [a,b].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+radius+'"/>').join('')+'</g>'
 }
 function select(index){
  active=index;hover=null;document.getElementById('type').classList.toggle('targeted',active!=null);
  paint()
 }
 return {hit,select,paint,index:()=>active,clear:()=>select(null),active:()=>active!=null,
  hover(i){if(i===hover)return;hover=i;if(active==null)paint()}}
}
