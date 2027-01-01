import {framing} from '../modules/renderer.js'
function project(row,x,y){
 const c=row.circle
 return c?[Math.atan2(x-c.x,c.y-y)*c.r,Math.hypot(x-c.x,y-c.y)-c.r]:[x,row.y-y]
}
function point(row,u,d){
 const c=row.circle
 return c?[c.x+(c.r-d)*Math.sin(u/c.r),c.y-(c.r-d)*Math.cos(u/c.r)]:[u,row.y+d]
}
function edge(row,l,r,d){
 const a=point(row,l,d),b=point(row,r,d),radius=row.circle?.r-d
 return a.join(' ')+(radius?' A'+radius+' '+radius+' 0 '+Number(Math.abs(r-l)>Math.PI*row.circle.r)+' '+Number(r>l)+' ':' L')+b.join(' ')
}
export function typeTarget(host,rows,settings){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true');svg.id=host.id==='frame'?'typeTarget':'otherTypeTarget'
 svg.classList.add('typeTarget');host.append(svg)
 let active=null,hover=null,input=null
 function units(){
  const s=settings(),a=s.board
  return a.width/Math.max(1,host.getBoundingClientRect().width)/framing(s,a.tall).z
 }
 function hit(x,y){
  let best=null,score=Infinity
  const pad=6*units()
  for(const row of rows()){
   const [along,up]=project(row,x,y)
   if(along<row.left-pad||along>row.right+pad||up<-.23*row.em-pad||up>row.em+pad)continue
   const d=Math.abs(up-row.em*.39)
   if(d<score){best=row;score=d}
  }
  return best
 }
 function coords(e){
  const s=settings(),a=s.board,{dx,dy,z}=framing(s,a.tall),r=host.getBoundingClientRect()
  return [((e.clientX-r.left)*a.width/r.width+a.x-dx)/z,((e.clientY-r.top)*a.height/r.height+a.y-dy)/z]
 }
 function endpoints(row){
  if(!input||!row.room||row.center==null)return [row.left,row.right]
  return [row.center-row.room/2,row.center+row.room/2]
 }
 function locate(e,row){
  const [x,y]=coords(e),[u,up]=project(row,x,y),px=units()
  const stop=row.stops?.reduce((a,b)=>Math.abs(a.x-u)<Math.abs(b.x-u)?a:b)
  const near=Math.abs(up+Math.max(px*7,row.em*.23))<px*5
  const [left,right]=endpoints(row)
  const end=Math.min(Math.abs(u-left),Math.abs(u-right))<9*px
  const guide=near&&u>=left-9*px&&u<=right+9*px
  return {row,x,y,u,pos:stop?.index??0,kind:guide?(end?'span':'lift'):'type'}
 }
 function guide(e){
  for(const row of rows())if(row.index===(active??hover)){
   const q=locate(e,row);if(q.kind!=='type')return q
  }
 }
 function paint(){
  const list=rows().filter(r=>r.index===(active??hover))
  if(!list.length){svg.style.display='none';return}
  const s=settings(),a=s.board,{z,dx,dy}=framing(s,a.tall),px=units()
  svg.setAttribute('viewBox',[a.x,a.y,a.width,a.height].join(' '))
  svg.style.display='block';svg.classList.toggle('editing',active!=null)
  let body=''
  for(const row of list){
   const [left,right]=endpoints(row),{em,stops}=row,d=Math.max(px*7,em*.23)
   body+='<path d="M'+edge(row,left,right,d)+'"/>'
   for(const u of [left,right]){
    const [x,y]=point(row,u,d)
    body+='<circle cx="'+x+'" cy="'+y+'" r="'+(px*3.6)+'"/>'
   }
   if(!input||!stops?.length)continue
   const lo=input.selectionStart,hi=input.selectionEnd
   const stop=n=>stops.reduce((a,b)=>Math.abs(a.index-n)<Math.abs(b.index-n)?a:b).x
   if(hi>lo){
    const l=stop(lo),r=stop(hi)
    if(l<r)body+='<path class="typeSelection" d="M'+edge(row,l,r,-em*.94)+' L'+edge(row,r,l,em*.17)+' Z"/>'
   }else if(lo>=stops[0].index&&lo<=stops.at(-1).index){
    const u=stop(lo),p=point(row,u,-em*.95),q=point(row,u,em*.15)
    body+='<g class="typeCaret"><path d="M'+p.join(' ')+'L'+q.join(' ')+'"/><path d="M'+p.join(' ')+'L'+q.join(' ')+'"/></g>'
    const rect=host.getBoundingClientRect()
    input.style.left=Math.max(0,Math.min(innerWidth-4,rect.left+((q[0]*z+dx-a.x)/a.width)*rect.width))+'px'
    input.style.top=Math.max(0,Math.min(innerHeight-8,rect.top+((q[1]*z+dy-a.y)/a.height)*rect.height))+'px'
   }
  }
  const html='<g transform="translate('+dx+' '+dy+') scale('+z+')">'+body+'</g>'
  if(svg._last!==html){svg.innerHTML=html;svg._last=html}
 }
 function select(i){active=i;hover=null;document.getElementById('type').classList.toggle('targeted',active!=null);paint()}
 return {hit,locate,guide,select,paint,rows,edit(field){input=field;paint()},index:()=>active,clear:()=>select(null),active:()=>active!=null,
  hover(i){if(i===hover)return;hover=i;if(active==null)paint()}}
}
