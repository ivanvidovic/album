import {fitBox} from './float.js'
import {clamp} from '../engine/scene.js';
import {framing} from '../modules/renderer.js';

const box=(x,y,w,h)=>({left:x,top:y,right:x+w,bottom:y+h});
function visible(a,b){
 const left=Math.max(a.left,b.left),right=Math.min(a.right,b.right);
 const top=Math.max(a.top,b.top),bottom=Math.min(a.bottom,b.bottom);
 return right>left&&bottom>top?{left,right,top,bottom}:null
}
function pad(a,n){
 return {left:a.left-n,top:a.top-n,right:a.right+n,bottom:a.bottom+n}
}
function area(a){return a?(a.right-a.left)*(a.bottom-a.top):0}
function distance(a,x,y){return Math.hypot(clamp(x,a.left,a.right)-x,clamp(y,a.top,a.bottom)-y)}

// Label coordinates are already on the output board. Include the high
// point of an arc even when the only visible endpoints are near the horizon.
function typeBox(row){
 const {circle:c,left,right,y,em}=row;
 if(!c)return box(left,y-em*1.1,right-left,em*1.45);
 const xs=[],ys=[];
 for(const d of [left,right,clamp(0,left,right)]){
  for(const r of [c.r-.35*em,c.r+1.1*em]){
   xs.push(c.x+r*Math.sin(d/c.r));ys.push(c.y-r*Math.cos(d/c.r))
  }
 }
 return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)}
}

// Keep drawing coordinates out of the positioning policy. Both composition
// framing and the inspection zoom are included in this projection.
export function paletteSubject(which,s,scene,values,label,host,clip){
 const b=s.board,{dx,dy,z,ox,oy}=framing(s,b.tall),bounds=visible(host,clip);
 if(!bounds)return {};
 const x=v=>host.left+host.width*(dx+z*v-b.x)/b.width;
 const y=v=>host.top+host.height*(dy+z*v-b.y)/b.height;
 const project=a=>a&&visible({left:x(a.left),right:x(a.right),top:y(a.top),bottom:y(a.bottom)},bounds);
 const layer=(l,t,w,h)=>box(l+ox,t+oy,w,h);
 let subject,room;
 if(typeof which==='number'){
  const {xy:[l,t],v}=scene.plate(which,values[which]);
  subject=layer(l,t,v.width,v.height)
 }else if(which==='car'){
  const scale=s.carSize/100,cx=1090+s.carX,cy=966+s.carY;
  // Body, tires and the small motion envelope share the renderer's pivot.
  subject=layer(cx-140*scale,cy-166*scale,280*scale,194*scale);
  // Leave space for position and scale adjustments when possible.
  // Reserve either a complete horizontal move or vertical adjustment
  // at the present size. Keep the controls close to the selected car.
  const high=Math.min(cy-166*1.7,826-166*scale);
  room=layer(740-140*scale,high,700+280*scale,1031+28*scale-high)
 }else if(which==='road'){
  subject=layer(880,815,160,235);
  room=layer(452,815,1017,235)
 }else if(which==='sky'){
  subject=b.tall?box(32,206,1018,678):box(452,36,1018,421)
 }else if(label)subject=typeBox(label);
 return {subject:project(subject),room:project(room)}
}

// Look along every free edge. Screen-space candidates stay close to the
// click and also handle an oversize or partially cropped subject.
export function placePalette({viewport,w,h,point,subject,room,avoid=[],kind,touch}){
 const r=pad(viewport,-6),x=clamp(point.x,r.left,r.right),y=clamp(point.y,r.top,r.bottom);
 const gap=touch?24:12,focus=subject&&pad(subject,10),soft=room&&pad(room,6);
 const xs=[x+gap,x-gap-w,x-28,x-w+28,x-w/2,r.left,r.right-w];
 const ys=[y+gap,y-gap-h,y-24,y-h+24,y-h/2,r.top,r.bottom-h];
 for(const a of [focus,soft,...avoid]){
  if(!a)continue;
  xs.push(a.left-w-1,a.right+1);ys.push(a.top-h-1,a.bottom+1)
 }
 const fit=(v,min,max)=>[...new Set(v.map(n=>Math.round(clamp(n,min,max))))];
 const xx=fit(xs,r.left,r.right-w),yy=fit(ys,r.top,r.bottom-h);
 const part=(a,b)=>a?area(visible(a,b))/Math.max(1,Math.min(area(a),w*h)):0;
 let best=null;
 for(const left of xx)for(const top of yy){
  const p=box(left,top,w,h),d=distance(p,x,y);
  // Never cover the clicked patch if there is a clear side. At extreme
  // zoom prefer the smallest visible overlap, then the closest handle.
  const blocked=Math.max(0,gap-d),cover=part(focus,p);
  const tools=avoid.reduce((sum,a)=>sum+part(a,p),0);
  const reach=Math.hypot(left+w/2-x,top+48-y);
  const extra=part(soft,p);
  const side=left>=x||left+w<=x
  const bias=kind==='road'&&!side?32:kind==='sky'&&top>=y? -10:touch&&top+h<=y?-18:0
  const reachLimit=kind==='car'?150:kind==='road'?90:58
  const cost=blocked*10000+cover*(kind==='car'?950:kind==='road'?460:kind==='sky'?55:175)+tools*120+extra*28+d+Math.max(0,d-reachLimit)*6+reach*.23+bias;
  if(!best||cost<best.cost)best={left,top,cost}
 }
 return {...best,...fitBox(best.left,best.top,w,h,viewport,6)}
}
