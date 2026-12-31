import {paintShapes} from './ink.js';
// Positions and lengths in this file use the 1920 × 1080 artboard.
// Both drawing paths sample the same small paint plate and rigid transforms.
export const driveDefaults={pace:136,interval:100,paint:100,scatter:65,markWidth:85,taper:20,carX:0,carY:0,carSize:100,skyOffset:0,evolution:100,skySeed:0,ride:22,roll:18,drift:24,odometer:0,phase:0};
export const driveRows={
 road:[['pace','Speed',0,260,1,'%'],['interval','Spacing',65,155,1,'%'],['paint','Length',50,150,1,'%'],['markWidth','Width',25,200,1,'%'],['taper','Taper',-50,100,1,''],['scatter','Variation',0,100,1,'%']],
 car:[['ride','Suspension',0,100,1,'%'],['roll','Roll',0,100,1,'%'],['drift','Drift',0,100,1,'%'],['carX','Across',-350,350,1,' px'],['carY','Height',-140,65,1,' px'],['carSize','Scale',40,170,1,'%']],
 sky:[['sky','Wind',-18,18,.1,''],['skyOffset','Offset',0,100,.1,'%'],['evolution','Evolution',0,160,1,'%']]
};
function miles(t,s){return t*(s.motion??100)*s.pace*.0001+(s.odometer||0)}
export function setDrive(s,key,x,t){
 const m=miles(t,s);
 if(key==='interval')s.phase=(s.phase||0)+(m+2.9)*(100/s.interval-100/x);
 s[key]=x;
 if(key==='motion'||key==='pace')s.odometer=(s.odometer||0)+m-miles(t,s);
}
function rand(i){
 i=Math.imul(i^(i>>>16),0x7feb352d);i=Math.imul(i^(i>>>15),0x846ca68b);
 return ((i^(i>>>16))>>>0)/4294967296;
}
function field(x,seed){
 const a=Math.floor(x),f=x-a,t=f*f*(3-2*f);
 return 2*((1-t)*rand(seed+a)+t*rand(seed+a+1))-1;
}
// Critical damping. A fixed distance field makes seeking and offline rendering repeatable.
export function carPose(t,s){
 const m=miles(t,s);
 let left=0,right=0,total=0;
 for(let j=1;j<=24;j++){
  const d=j*.0305,u=d/.090,w=u*Math.exp(-u),v=m-d;
  const common=field(v*1.68,901)+.54*field(v*4.23,13081);
  left+=w*(common+.67*field(v*2.17,3321)+.32*field(v*5.9,4815));
  right+=w*(common+.67*field(v*2.17,26319)+.32*field(v*5.9,8281));
  total+=w;
 }
 const heave=(left+right)/(2*total),lean=(right-left)/total;
 return {x:s.drift*.063*(field(m*.30,8201)+.29*field(m*.71,6132)),
  y:s.ride*.018*heave,rad:s.roll*.000055*lean};
}
// Close the physical pose, including its velocity. Rejoin the lead-in
// before the cut so the seam is one ordinary frame of forward travel.
export function loopPose(t,s,origin=0,duration=0){
 if(!(duration>0))return carPose(t,s);
 const local=t-origin,dt=local>=0&&local<duration?local:mod(local,duration);
 const now=carPose(origin+dt,s),left=duration-dt;
 const speed=Math.max(.6,(s.motion??100)*s.pace*.0001);
 const tail=Math.min(duration,Math.max(1.45,3.9/speed));
 if(left>=tail)return now;
 const ahead=carPose(origin-left,s);
 function join(a,b,span){
  if(left>=span)return a;
  const u=1-left/span,k=u*u*u*(10+u*(6*u-15));
  return a+(b-a)*k
 }
 const ride=Math.min(tail,.8);
 return {x:join(now.x,ahead.x,tail),y:join(now.y,ahead.y,ride),rad:join(now.rad,ahead.rad,ride)}
}
function buffer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function splitCar(img){
 const body=buffer(520,366),tires=buffer(520,366);
 // Leave an overlap inside the rubber behind the lower bumper.
 const edge=new Path2D('M44 218 L79 246 L86 233 L109 261 L132 265 V330 H44 Z M327 266 L371 266 V300 H327 Z M388 265 L451 258 V335 H388 Z');
 const g=body.getContext('2d'),r=tires.getContext('2d');
 g.drawImage(img,0,0);g.globalCompositeOperation='destination-out';g.fill(edge);
 r.save();r.translate(0,-8);r.clip(edge);r.translate(0,8);r.drawImage(img,0,0);r.restore();
 return {body,tires};
}
// Each layer of the deck is a permutation. The slider advances individual
// slots through the deck without tweening the pixels or changing road time.
const mod=(n,m)=>(n%m+m)%m;
// Close the painted road in distance, including the identity of the marks.
// The car keeps its continuous speed and its own damped motion.
export function roadTravel(t,s,origin=0,duration=0){
 const speed=(s.motion??100)*s.pace*.0001*100/s.interval;
 if(!duration||!speed)return {distance:miles(t,s)*100/s.interval,period:0};
 const period=Math.max(1,Math.round(duration*speed));
 const step=mod(t-origin,duration)*period/duration;
 return {distance:miles(origin,s)*100/s.interval+step,period}
}
export function brushAt(tag,amount){
 const rank=mod(tag*37+17,101)/101,level=amount*.01;
 if(level<.49*rank||level===0)return 0;
 const slot=(n,m,key)=>mod(n*(m===7?3:m===10?7:5)+Math.floor(rand(Math.floor(n/m)*633+key)*m),m);
 if(level<.30+.49*mod(rank+.38,1))return 1+slot(tag,7,59);
 if(level<.61+.49*mod(rank+.17,1))return 8+slot(tag,10,47);
 return 18+slot(tag,14,113);
}
// Filter the pigment and alpha together at distance. The atlas is immutable,
// shared by preview, both compositions and exports.
const decks=new WeakMap();
function brushDeck(plate){
 if(decks.has(plate))return decks.get(plate);
 const stack=[];
 for(const w of [152,76,38,19,9,5,3]){
  const h=Math.round(w*160/152),c=buffer(8*w,4*h),q=c.getContext('2d',{willReadFrequently:true});
  q.imageSmoothingQuality='high';
  q.drawImage(plate,0,0,c.width,c.height);
  stack.push({w,h,stride:c.width*4,data:q.getImageData(0,0,c.width,c.height).data});
 }
 decks.set(plate,stack);return stack
}
export function createDrive(art){
 const {body,tires}=splitCar(art.car),deck=brushDeck(art.roadPaint);
 const rail=buffer(480,705),g=rail.getContext('2d'),buf=g.createImageData(480,705);
 const pixels=buf.data;
 let prev='';
 function paint(t,s,origin,duration){
  const {distance,period}=roadTravel(t,s,origin,duration);
  const zoom=100/s.interval,dist=distance+(s.phase||0)+.91;
  const id=[dist,zoom,s.paint,s.scatter,period,s.markWidth,s.taper].join(',');
  if(id===prev)return false;
  prev=id;pixels.fill(0);
  let old=NaN,len,brush,widen,lean,shift;
  // Reverse-project the fixed marks on the road. Both width and optical
  // distance use a single vanishing point. UVs stay attached to the asphalt.
  const focal=370*zoom;
  for(let yy=0;yy<705;yy++){
   const z=(yy+.5)/3-12;
   if(z<1)continue;
   const u=dist+focal/z,n=Math.round(u);
   if(n!==old){
    old=n;
    const tag=period?mod(n,period):n;
    brush=brushAt(tag,s.scatter);
    const shape=paintShapes[brush];
    widen=shape[0];len=Math.min(.72,.39*(s.paint/100)*shape[1]);shift=shape[2];lean=shape[3];
   }
   const v=(n-u)/len+.5,rows=3*z*z*len/focal;
   const coverage=Math.min(1,Math.max(0,.5+Math.min(v,1-v)*rows));
   const blend=Math.min(1,Math.max(0,(rows-.4)/3.5));
   if(blend===1&&coverage===0)continue;
   // Preserve the original centreline and painted lean. Taper pivots
   // at the near edge so it never moves a dash or changes its speed.
   const design=.224*z*widen;
   const width=design*(s.markWidth??100)/100*Math.pow(Math.min(1,z/223),(s.taper||0)/100);
   const cx=3*(80.15+z*(shift-.055)+lean*(Math.max(0,Math.min(1,v))-.5)*design);
   const hw=Math.max(.84,width*1.5);
   const lod=Math.min(6,Math.max(0,Math.round(Math.log2(152/Math.max(1,Math.min(rows,hw*2))))));
   const {w,h,stride,data}=deck[lod];
   const sy=Math.min(h-1,Math.max(0,v*h-.5)),iy=sy|0,dy=sy-iy;
   const start=(h*(brush>>3)+iy)*stride+(brush%8)*w*4;
   const down=iy===h-1?0:stride;
   const density=Math.min(1,z/17);
   for(let xx=Math.max(0,Math.floor(cx-hw));xx<Math.min(480,cx+hw);xx++){
    const x=(xx+.5-cx)/hw;
    if(Math.abs(x)>1)continue;
    const sx=Math.max(0,Math.min(w-1,(x+1)*.5*w-.5)),ix=sx|0,dx=sx-ix;
    const j=4*ix+start,r=ix===w-1?0:4;
    const a=(1-dx)*(1-dy)*data[j+3],b=dx*(1-dy)*data[j+r+3],c=(1-dx)*dy*data[j+down+3],d=dx*dy*data[j+r+down+3],sum=a+b+c+d;
    const op=coverage*blend,far=(1-blend)*255*len*(1-x*x*.4);
    const alpha=op*sum+far;
    if(alpha*density<1)continue;
    const index=(yy*480+xx)*4;
    for(let ch=0;ch<3;ch++){
     const k=j+ch,value=a*data[k]+b*data[k+r]+c*data[k+down]+d*data[k+down+r];
     pixels[index+ch]=(op*value+far*(ch===0?143:ch===1?102:51))/alpha
    }
    pixels[index+3]=alpha*density;
   }
  }
  g.putImageData(buf,0,0);return true;
 }
 function draw(dst,t,s,origin=0,duration=s.cycle||0){
  const changed=paint(t,s,origin,duration);
  if(changed&&dst.changed)dst.changed(rail);
  dst.drawImage(rail,880,815,160,235);
  const {x,y,rad}=loopPose(t,s,origin,duration);
  const size=(s.carSize??100)/100;
  if(size!==1||s.carX||s.carY){
   dst.save();dst.translate(1090+(s.carX||0),966+(s.carY||0));dst.scale(size,size);dst.translate(-1090,-966)
  }
  if(!s.vertical)dst.drawImage(art.shadow,781+x,919,400,45);
  dst.drawImage(tires,960+x,805,260,183);
  if(dst.travel){
   dst.travel(1090+x,939+y,rad,1);
   dst.drawImage(body,960+x,805+y,260,183);dst.travel(0,0,0,1);
  }else{
   dst.save();dst.translate(1090+x,939+y);dst.rotate(rad);
   dst.drawImage(body,-130,-134,260,183);dst.restore();
  }
  if(size!==1||s.carX||s.carY)dst.restore();
 }
 return {draw,rail,body,tires};
}
