import {canvas,hash,clamp} from './scene.js';

// Arrival maps are baked once in artwork coordinates, never at the output
// resolution. One front crosses all changing plates, including their overlaps.
const random=(seed,i)=>hash(seed+Math.imul(7937,i))/4294967296;
const fibers=new WeakMap();
export function paper(art){
 const img=art?.stock;
 if(!img)return null;
 if(fibers.has(img))return fibers.get(img);
 const g=canvas(512,512).getContext('2d',{willReadFrequently:true});
 g.drawImage(img,0,0,1024,1024,0,0,512,512);
 const rgba=g.getImageData(0,0,512,512).data,a=new Uint8Array(512*512);
 for(let i=0;i<a.length;i++)a[i]=rgba[4*i+2];
 fibers.set(img,a);return a
}

// A curling sheet has a broad, smooth fold with a ragged free edge.
function peel(n,seed,W,H,age,lip){
 const xdir=random(seed,17)>.5,ydir=random(seed,29)>.5;
 const slant=.46+.38*random(seed,8),size=clamp(Math.min(W/730,H/220),.42,1);
 for(let y=0,i=0;y<H;y++){
  const v=(ydir?y:H-1-y)/H;
  const rise=H*(v*slant+.23*v*v),warp=1.6*n(y/28,20);
  for(let x=0;x<W;x++,i++){
   const u=xdir?x:W-1-x;
   age[i]=u+rise+.13*u*v+warp+3*n(x/68,y/98);
   lip[i]=clamp(Math.round(size*(36+67*v+8*n(x/93,y/33)+5*n(x/37,y/7)+4*n(x/8,y/2))),9,137)
  }
 }
}

// Each thrown deposit has a nucleus and a fan of satellite droplets.
// Small, short-lived marks land ahead of the larger joining pools.
function spatter(n,seed,W,H,age,lip,amount=50){
 const rand=i=>random(seed,i+3001),size=clamp(Math.min(W/880,H/376),.4,1.18)*Math.pow(2,(amount-50)/40);
 const count=Math.max(10,Math.round(W*H/(12600*size*size)));
 age.fill(1e7);
 function drop(x,y,r,aspect,angle,t,speed,reach){
  const c=Math.cos(angle),s=Math.sin(angle),scale=1/(r*r),shape=1/(aspect*aspect);
  const a=Math.max(0,Math.floor(x-reach)),b=Math.min(W,Math.ceil(x+reach));
  const l=Math.max(0,Math.floor(y-reach)),h=Math.min(H,Math.ceil(y+reach));
  for(let j=l;j<h;j++){
   const dy=j-y;
   for(let k=a,i=j*W+a;k<b;k++,i++){
    if(age[i]<=t)continue;
    const dx=k-x,u=c*dx+s*dy,v=c*dy-s*dx;
    const q=(u*u+v*v*shape)*scale;
    if(q<=1||speed>.1){
     const f=t+speed*(q<1?q:1+(Math.sqrt(q)-1)*1.86);
     if(f<age[i])age[i]=f
    }
   }
  }
 }
 for(let k=0;k<count;k++){
  const a=k*359,x=rand(a)*W,y=rand(a+1)*H;
  const t=.63*rand(a+2),r=(26+61*rand(a+3))*size,angle=rand(a+4)*6.28;
  drop(x,y,r,.72+.28*rand(a+5),angle,t,.156,Math.ceil(r*4.5));
  for(let j=0;j<53;j++){
   const z=a+7+j*6,theta=angle+rand(z)*6.28,d=r*(.67+rand(z+1)*1.39);
   const radius=(1+rand(z+2)**3*13)*size;
   drop(x+Math.cos(theta)*d,y+Math.sin(theta)*d,radius,.53+.47*rand(z+3),theta,
    Math.max(0,t-.063+.16*rand(z+4)),.044,radius+1)
  }
 }
 for(let i=0,y=0;y<H;y++)for(let x=0;x<W;x++,i++){
  if(age[i]>2.5)age[i]=1.47+.52*n(x/90,y/85);
  age[i]+=.047*n(x/19,y/18)+.022*n(x/5.2,y/6)+.011*n(x/1.8,y/2.1)
 }
}

// Calibrate to the photographed area that changes, including partial swaps.
// A few stray hairs or late droplets should never consume half the cut.
function byArea(arrival,age,lo,hi,jobs,box){
 const bins=new Uint32Array(8192),factor=8191/Math.max(hi-lo,1e-8);
 for(let i=0;i<age.length;i++)arrival[i]=Math.floor((age[i]-lo)*factor);
 for(const {alpha,tile,left,top} of jobs){
  for(let y=0,i=0;y<tile.h;y++){
   let j=(top-box.y+y)*box.w+left-box.x;
   for(let x=0;x<tile.w;x++,i++,j++)bins[arrival[j]]+=alpha?alpha[i]:255
  }
 }
 for(let i=1;i<bins.length;i++)bins[i]+=bins[i-1];
 const scale=65533/Math.max(1,bins[bins.length-1]);
 for(let i=0;i<age.length;i++)arrival[i]=1+Math.round(bins[arrival[i]]*scale)
}
export function organicMap(kind,seed,n,age,W,H,art,jobs,box,amount=50){
 const edged=kind==='peel',lip=edged?new Uint8Array(age.length):null;
 const make={peel,spatter}[kind];
 make(n,seed,W,H,age,lip,amount);
 const pad=kind==='peel'?12:0;
 let min=Infinity,max=-Infinity;
 for(let i=0;i<age.length;i++){const v=age[i];if(v<min)min=v;if(v>max)max=v}
 const unit=(max-min+2*pad)/65534||1,arrival=new Uint16Array(age.length);
 if(!edged)byArea(arrival,age,min,max,jobs,box);
 else for(let i=0;i<age.length;i++)arrival[i]=1+Math.round((age[i]-min+pad)/unit);
 return {arrival,unit,lip,paper:edged?paper(art):null}
}

function darken(buf,k,m){
 buf[k]*=m;buf[k+1]*=m;buf[k+2]*=m
}
// The artwork switches at the cut line. Only real material at that edge
// receives shading. Alpha always belongs to the photograph under the pixel.
export function organicTile(field,kind,progress,job,box,seed){
 const {arrival,lip,unit,paper}=field,{tile,left,top,old,next}=job;
 const {dest,frame,w,h}=tile,rgba=frame.data;
 const curl=kind==='peel',p=progress;
 const gate=Math.round(65535*p),width=Math.pow(Math.sin(Math.PI*p),.72);
 const reach=curl?Math.ceil((142*width+30)/unit):Math.ceil(34/unit);
 const mark=285;
 const base=seed&511;
 for(let y=0,i=0;y<h;y++){
  let j=(top-box.y+y)*box.w+left-box.x;
  for(let x=0;x<w;x++,i++,j++){
   const delta=arrival[j]-gate,k=i*4;
   dest[i]=delta>0?old[i]:next[i];
   if(!lip){
    if(delta<0&&delta>-mark&&rgba[k+3])darken(rgba,k,1-.21*(1+delta/mark)*width);
    continue
   }
   if(delta>reach||delta< -reach||!rgba[k+3])continue;
   const d=delta*unit,l=lip[j];
   const fold=l*width;
   if(d<0){
    if(d> -14)darken(rgba,k,1-width*.32*(1+d/14)**2);
    continue
   }
   if(d>fold){
    if(d<fold+24)darken(rgba,k,1-width*.48*(1-(d-fold)/24)**2);
    continue
   }
   const u=clamp(d/Math.max(1,fold),0,1);
   let value=156+95*Math.sqrt(u)+35*Math.sin(Math.PI*u)-18*u;
   if(fold-d<1.7)value+=18
   const fiber=paper?paper[((y+top+base*3)&511)*512+((x+left+base)&511)]-128:0;
   const tone=value+fiber*.32+(hash(j+seed)%19-9)*.44;
   rgba[k]=tone;rgba[k+1]=tone*.957;rgba[k+2]=tone*.837
  }
 }
}
