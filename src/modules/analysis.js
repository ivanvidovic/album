import {studioImage} from '../engine/image.js'
import {visualRegistry} from './extensions.js';
import {mod} from '../engine/scene.js';
// One analysis cache shared by the timeline, motion instruments, and exporter.
export async function analyze(data,fps=24){
 const l=data.getChannelData(0),r=data.getChannelData(data.numberOfChannels>1?1:0);
 const N=Math.ceil(data.duration*fps),stride=data.sampleRate/fps;
 const xy=new Uint8Array(240*N),bands=new Float32Array(N*80),levels=new Float32Array(N*5);
 const n=2048,rev=new Uint16Array(n),u=new Float32Array(n),v=new Float32Array(n),win=new Float32Array(n),re=new Float32Array(n),im=new Float32Array(n);
 const map=new Uint16Array(81);
 for(let k=0;k<n;k++){
  let b=k;for(let i=0;i<11;i++){rev[k]=(rev[k]<<1)|(b&1);b>>=1}
  u[k]=Math.cos(-2*Math.PI*k/n);v[k]=Math.sin(-2*Math.PI*k/n);win[k]=.5-.5*u[k];
 }
 for(let k=0;k<=80;k++)map[k]=Math.max(1,Math.min(n/2-1,Math.round(45*Math.pow(400,k/80)*n/data.sampleRate)));
 let max=0;
 for(let t=0;t<N;t++){
  const start=Math.floor(t*stride),end=Math.min(l.length,Math.floor((t+1)*stride)),base=t*5;
  let pk=0,ss=0;
  for(let k=start;k<end;k++){
   pk=Math.max(pk,Math.abs(l[k]),Math.abs(r[k]));ss+=(l[k]*l[k]+r[k]*r[k])*.5;
  }
  levels[base]=pk;levels[base+1]=Math.sqrt(ss/Math.max(1,end-start));max=Math.max(max,pk);
  for(let j=0;j<120;j++){
   const k=start+Math.floor(j*stride/120),a=l[k]||0,b=r[k]||0;
   xy[240*t+2*j]=128+126*Math.tanh((a+b)*1.35);xy[240*t+2*j+1]=128+126*Math.tanh((a-b)*2.65)
  }
  for(let j=0;j<n;j++){
   const k=start+j-(n>>1);
   re[rev[j]]=win[j]*((l[k]||0)+(r[k]||0))*.5;im[rev[j]]=0
  }
  for(let m=2;m<=n;m*=2){
   const h=m/2;
   for(let off=0;off<n;off+=m)for(let i=0;i<h;i++){
    const a=off+i,b=a+h,k=i*n/m,x=re[b]*u[k]-im[b]*v[k],y=im[b]*u[k]+re[b]*v[k];
    re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;
   }
  }
  for(let k=0;k<80;k++){
   let z=0;
   for(let bin=map[k];bin<Math.max(map[k]+1,map[k+1]);bin++)z=Math.max(z,re[bin]*re[bin]+im[bin]*im[bin]);
   const amp=bands[t*80+k]=Math.max(0,Math.min(1,(10*Math.log10(z/262144+1e-10)+81)/76));
   levels[base+(k<23?2:k<52?3:4)]+=amp/(k<23?23:k<52?29:28);
  }
  if(t%360===359)await new Promise(ok=>setTimeout(ok,0));
 }
 if(max>0)for(let i=0;i<N*5;i+=5){levels[i]/=max;levels[i+1]/=max}
 return {N,xy,bands,levels};
}
export const signals=['Collage','Contours','Vinyl grooves','Oscilloscope','Stereo Lissajous','Halftone','Dot waterfall','Pulsar','Wireframe'];
export const visualChoices=[...signals.map((name,id)=>({id,name})),...visualRegistry.entries];
let eyeData,artLoaded=false;
export async function loadPrint(){
 const image=await studioImage(new URL('../../assets/eye.webp',import.meta.url));
 const c=document.createElement('canvas');c.width=160;c.height=84;
 const g=c.getContext('2d');g.drawImage(image,0,0,160,84);eyeData=g.getImageData(0,0,160,84).data;artLoaded=true;
}
const pi=Math.PI,tau=2*pi,cap=x=>Math.max(0,Math.min(x,1));
// Short silent outputs have a circular analysis buffer. Each trace, history
// row and frequency band reads the preceding frames of the same selection.
// Rejoin the lead-in to the opening sample at the signal level. There is
// no fade of the image, and no change to the timeline or exported audio.
const cycles=new WeakMap();
export function loopFeatures(source,start,count){
 if(!source?.N||!count)return source;
 let bank=cycles.get(source);
 if(!bank)cycles.set(source,bank=new Map());
 const key=start+'/'+count;
 if(bank.has(key))return bank.get(key);
 const cycle={N:count,cyclic:true};
 const span=Math.min(16,Math.floor(count/5));
 for(const [name,stride] of [['levels',5],['bands',80],['xy',240]]){
  const src=source[name],out=cycle[name]=new src.constructor(count*stride);
  for(let f=0;f<count;f++){
   const a=mod(start+f,source.N)*stride;
   if(f<count-span){out.set(src.subarray(a,a+stride),f*stride);continue}
   const b=mod(start+f-count,source.N)*stride;
   const x=(f-count+span)/span,v=x*x*(3-2*x);
   for(let i=0;i<stride;i++){
    const y=src[a+i]+(src[b+i]-src[a+i])*v;
    out[f*stride+i]=name==='xy'?Math.round(y):y
   }
  }
 }
 if(bank.size>=4)bank.delete(bank.keys().next().value);
 bank.set(key,cycle);return cycle
}
export function plotPalette(light,s={}){
 const theme=light?{stage:'#efe9d6',main:'#252626',ember:'#a83f1d',core:'#222625',signal:'#ba4016',blue:'#25538d',mint:'#006656'}:{stage:'#161817',main:'#e0e4e0',ember:'#f37b47',core:'#edf0e9',signal:'#ff793f',blue:'#80baff',mint:'#90efc2'};
 const color=n=>'#'+n.toString(16).padStart(6,'0')
 if(s.visPaper>=0)theme.stage=color(s.visPaper)
 if(s.visInk>=0)theme.main=theme.core=theme.mint=theme.blue=color(s.visInk)
 if(s.visAccent>=0)theme.ember=theme.signal=color(s.visAccent)
 return theme
}
export function plot(ctx,W,H,kind,features,frame,gain=100,light=false,flower=false,settings){
 if(!features||!kind)return;
 const {N,xy,bands,levels,cyclic}=features,t=mod(frame,N);
 const history=i=>cyclic?mod(i,N):Math.max(0,i);
 const theme=plotPalette(light,settings)
 const a=(j,k)=>cap((levels[mod(k,N)*5+j]||0)*gain*.01);
 const hz=(k,b)=>cap((bands[mod(k,N)*80+b]||0)*gain*.01);
 if(!Number.isInteger(kind)||kind>=signals.length||kind<0){
  const ext=visualRegistry.get(kind);
  if(ext){
   ctx.save();
   try{
    ctx.fillStyle=theme.stage;ctx.fillRect(0,0,W,H);
    ext.draw({ctx,width:W,height:H,frame:t,frames:N,theme,level:(j,age=0)=>a(j,history(t-age)),band:(b,age=0)=>hz(history(t-age),b)})
   }finally{ctx.restore()}
   return
  }
  kind=1 // Unknown style on an older installation. Keep its stored ID.
 }
 const strength=(k,b)=>hz(k,b);
function smooth(b,at=t,span=4){
 let s=0,w=0;
 for(let i=0;i<span;i++){const f=span-i;s+=a(b,history(at-i))*f;w+=f}
 return s/w;
}
function band(j,f=t){
 let val=0;
 for(let i=0;i<8;i++)val+=strength(history(f-i),j)*(8-i);
 return val/36;
}
function topo(g,w,h){
 const res=w>320?86:46;
 const nx=res+1,ny=Math.floor(res*h/w)+1,sx=w/(nx-1),sy=h/(ny-1);
 const z=new Float32Array(nx*ny);
 const peaks=[[.10,.63,.26,.35,6],[.44,.40,.30,.31,16],[.77,.69,.24,.26,27],[.85,.12,.26,.27,40],[.48,1.05,.20,.27,51],[-.06,.03,.31,.26,64]];
 peaks.forEach(([u,v,dx,dy,b],k)=>{
  const strength=band(b),mag=cap(.28+strength*.98);
  const x0=u+(band(b+6,t-2)-.5)*.4;
  const y0=v+(band(b,t-12)-.45)*.55;
  const spread=.84+.3*band(b+1,t-24);
  for(let r=0;r<ny;r++)for(let c=0;c<nx;c++){
   const x=(c/(nx-1)-x0)/(dx*spread),y=(r/(ny-1)-y0)/(dy*spread);
   z[r*nx+c]+=mag*Math.exp(-1.4*(x*x+y*y+x*y*(k%2?.7:-.94)));
  }
 });
 const phase=(band(12)+band(42))*2.8;
 for(let i=0;i<z.length;i++){
  const u=i%nx/(nx-1),v=Math.floor(i/nx)/(ny-1);
  z[i]+=.035*Math.sin(17*u+7*v+phase)+.019*Math.sin(13*v-26*u+phase);
 }
 g.lineCap='round';
 const total=w>320?36:22;
 for(let idx=1;idx<=total;idx++){
  const iso=idx/total*1.26;
  g.lineWidth=idx%5===0?1.25:.72;
  g.strokeStyle=idx%10===0?theme.ember:theme.main;
  g.globalAlpha=idx%5===0?.98:.74;
  g.beginPath();
  for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
   const k=y*nx+x,l=z[k],m=z[k+1],n=z[k+nx+1],o=z[k+nx];
   const a=l>iso,b=m>iso,c=n>iso,d=o>iso;
   if(a===b&&a===c&&a===d)continue;
   let m0=false;
   const touch=(i,j)=>{if(m0)g.lineTo(i*sx,j*sy);else g.moveTo(i*sx,j*sy);m0=!m0};
   if(a!==b)touch(x+(iso-l)/(m-l),y);
   if(b!==c)touch(x+1,y+(iso-m)/(n-m));
   if(c!==d)touch(x+(iso-o)/(n-o),y+1);
   if(d!==a)touch(x,y+(iso-l)/(o-l));
  }
  g.stroke();
 }
 g.globalAlpha=1;
}
function vinyl(g,w,h){
 const R=Math.min(h,w)*.445,th=t*tau/N-pi/2,rows=w>300?41:20,skip=Math.max(1,Math.floor(N/740));
 g.translate(w*.5,h*.5);
 g.strokeStyle=theme.core;g.lineWidth=w>300?.7:.53;
 const data=[];
 for(let i=0;i<N;i+=skip){
  const angle=i*tau/N-pi/2;
  let d=0;for(let j=0;j<skip;j++)d+=a(0,(i+j)%N);
  data.push([Math.cos(angle),Math.sin(angle),d/skip,a(1,i)]);
 }
 for(let k=0;k<rows;k++){
  const p=k/(rows-1);
  g.beginPath();g.globalAlpha=.49+.5*p;
  for(let j=0;j<data.length;j++){
   const [x,y,peak,rms]=data[j];
   const r=R*(.248+.495*p+(.016+.25*(p**2.2))*(peak*.87+rms*.44));
   if(!j)g.moveTo(r*x,r*y);else g.lineTo(r*x,r*y);
  }
  g.closePath();g.stroke();
 }
 g.globalAlpha=1;
 g.fillStyle=theme.signal;g.beginPath();g.arc(0,0,R*(.158+.066*smooth(3)),0,tau);g.fill();
 g.fillStyle=theme.stage;g.beginPath();g.arc(0,0,R*.038,0,tau);g.fill();
 g.rotate(th);g.strokeStyle=theme.signal;g.fillStyle=theme.signal;g.lineWidth=1.3;
 g.beginPath();g.moveTo(R*.228,0);g.lineTo(R*1.04,0);g.stroke();
 g.beginPath();g.arc(R,0,w>300?3:1.8,0,tau);g.fill();
}
function trace(g,w,h,stereo){
 const color=stereo?theme.blue:theme.mint;
 const r=Math.min(w,h)*.448;
 g.translate(w/2,h/2);
 g.strokeStyle=theme.main;g.lineWidth=.6;g.globalAlpha=.14;g.beginPath();
 if(stereo){[.5,1].forEach(s=>{g.moveTo(r*s,0);g.arc(0,0,r*s,0,tau)})}
 else{
  for(let i=-4;i<=4;i++){g.moveTo(i*w/10,-h*.45);g.lineTo(i*w/10,h*.45)}
  for(let i=-2;i<=2;i++){g.moveTo(-w/2,i*h/6);g.lineTo(w/2,i*h/6)}
 }
 g.moveTo(-w/2,0);g.lineTo(w/2,0);g.moveTo(0,-h/2);g.lineTo(0,h/2);g.stroke();
 g.strokeStyle=color;g.lineJoin='round';
 const steps=stereo?13:6;
 for(let lag=steps;lag>=0;lag--){
  if(!cyclic&&t<lag)continue;
  const sample=history(t-lag);
  g.globalAlpha=lag===0?1:Math.exp(-lag*(stereo?.21:.55))*(stereo?.57:.52);
  g.lineWidth=lag===0?(w>300?1.65:1.18):.78;
  const scale=(stereo?1.16:1.06)*gain*.01;
  let lastX=0,lastY=0;
  g.beginPath();
  for(let j=0;j<120;j++){
   const off=240*sample+2*j;
   const u=(xy[off]-128)/127,v=(xy[off+1]-128)/127;
   const x=stereo?v*scale*r:(j/119-.5)*w;
   const y=stereo?-u*scale*r:-u*scale*h*.47;
   if(j===0)g.moveTo(x,y);else g.quadraticCurveTo(lastX,lastY,(x+lastX)/2,(y+lastY)/2);
   lastX=x;lastY=y;
  }
  g.lineTo(lastX,lastY);g.stroke();
  if(lag===0){g.globalAlpha=.13;g.lineWidth=w>300?5:3;g.stroke()}
 }
}
function halftone(g,w,h){
 if(!artLoaded&&!flower)return;
 const step=w>330?4.3:2.7;
 const n=Math.ceil(w/step),rows=Math.ceil(h/step);
 const vals=Array.from({length:rows+1},(_,i)=>band(Math.round(76-72*i/rows)));
 g.fillStyle=theme.ember;
 g.beginPath();
 for(let y=0;y<=rows;y++){
  const f=vals[y];
  for(let x=0;x<=n;x++){
   const px=(x+.5*(y%2))*step,py=y*step;
   const lx=cap((px-w*.5)/h*.52+.5),ly=cap(py/h*.93+.025);
   const l=flower?.52+.41*Math.sin(43*Math.hypot(lx-.5,ly-.5)+4*Math.cos(7*Math.atan2(ly-.5,lx-.5))):eyeData[4*(Math.floor(lx*159)+160*Math.floor(ly*83))]/255;
   const e=hz(history(t-Math.round(42*(1-x/n))),Math.round(76-72*y/rows));
   const rad=step*(.047+.583*Math.pow(cap(1.02-l+.24*(e-.45)+.24*(f-.42)),.82));
   if(rad<.22)continue;
   g.moveTo(px+rad,py);g.arc(px,py,rad,0,tau);
  }
 }
 g.fill();
}
function dots(g,w,h){
 const cols=w>330?180:82,rows=w>330?73:53;
 const cellX=w/cols,cellY=h/rows;
 g.fillStyle=theme.core;
 const pattern=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
 for(let x=0;x<cols;x++){
  const j=t-Math.round((cols-x-1)*190/cols);
  if(!cyclic&&j<0)continue;
  for(let y=0;y<rows;y++){
   const b=Math.round(79-79*y/(rows-1));
   const v=cap((hz(j,b)-.08+b*.00165)*1.22),threshold=pattern[y%4][x%4]/16;
   if(v<.08||v<threshold*.75)continue;
   const s=.25+.68*v;
   g.fillRect((x+(1-s)*.5)*cellX,(y+(1-s)*.5)*cellY,s*cellX,s*cellY);
  }
 }
}
function pulsar(g,w,h){
 // The same PCM and FFT snapshots used by the timeline. Each row is a
 // separate time slice. A solid backing hides the ridges behind it.
 const portrait=h>w,n=portrait?86:68,wide=portrait?w*.86:h*.91;
 const gap=(portrait?.68:.69)*h/(n-1),x0=(w-wide)/2,top=h*(portrait?.21:.215);
 g.save();g.lineJoin='round';g.lineCap='round';
 g.strokeStyle=theme.main;g.fillStyle=theme.stage;g.lineWidth=portrait?1.14:1.06;
 const m=j=>(j%N+N)%N;
 const pt=(j,i)=>xy[240*m(j)+2*i]/127.5-1;
 for(let r=0;r<n;r++){
  const j=m(t-(n-1-r)),base=top+r*gap,level=cap(a(1,j)*1.9),peak=a(0,j);
  const shift=(a(2,j)-a(3,j))*.09+pt(j,42)*.029;
  const y=[];
  for(let i=0;i<120;i++){
   const u=i/119,u0=u-.5-shift;
   const envelope=Math.exp(-u0*u0*25);
   const bed=.85*hz(j,Math.floor(7+u*65))+.15*hz(m(j-1),Math.floor(7+u*65));
   const noise=pt(j,i),other=pt(m(j-1),i),amp=Math.abs(noise)*gain*.01;
   const height=(.022+.38*level+.38*bed+.18*peak)*envelope;
   const ridge=(height*(.17+bed*.83)+envelope*(amp*.54+Math.abs(other)*.21))*.178;
   y.push(base-(ridge-.003)*Math.min(h,wide*1.21)+gap*(noise*.31+other*.22));
  }
  g.beginPath();g.moveTo(x0,y[0]);
  for(let i=1;i<119;i++){
   const x=x0+i*wide/119;g.quadraticCurveTo(x,y[i],x+wide/238,(y[i]+y[i+1])*.5)
  }
  g.lineTo(x0+wide,y[119]);
  g.stroke();g.lineTo(x0+wide,h);g.lineTo(x0,h);g.fill()
 }
 g.restore()
}
function wire(g,w,h){
 const count=w>330?42:26;
 const layers=w>330?41:30;
 const points=[];
 for(let k=0;k<=layers;k++){
  const v=k/layers,row=[];
  for(let i=0;i<=count;i++){
   const u=i/count,b=Math.round(2+u*71),j=t-Math.round(92*(1-v));
   let power=0;
   for(let l=0;l<5;l++)power+=strength(j-l,b)*.20;
   const x=w*(.042+.65*u+.266*v);
   const level=cap((power-.19+.18*u)*1.52)**1.4;
   const dy=.55*level*(Math.sin(u*pi)**.72)*(.71+.29*Math.sin(pi*v));
   const y=h*(.688-u*.19+v*.26-dy);
   row.push([x,y]);
  }
  points.push(row);
 }
 g.fillStyle=theme.stage;g.strokeStyle=theme.main;g.lineCap='round';g.lineJoin='round';
 for(let k=1;k<=layers;k++){
  const r=points[k],prev=points[k-1];
  g.beginPath();
  r.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));
  for(let i=count;i>=0;i--)g.lineTo(...prev[i]);
  g.closePath();g.fill();
  g.beginPath();
  for(let i=0;i<=count;i++){
   g.moveTo(...prev[i]);g.lineTo(...r[i]);
   if(i<count)g.lineTo(...r[i+1]);
  }
  g.lineWidth=w>330?.93:.72;g.globalAlpha=.53+.47*k/layers;g.stroke();g.globalAlpha=1;
 }
}
 const w=W>H?720:405,h=w*H/W;
 ctx.save();ctx.scale(W/w,H/h);ctx.fillStyle=theme.stage;ctx.fillRect(0,0,w,h);
 [null,topo,vinyl,trace,(g,x,y)=>trace(g,x,y,true),halftone,dots,pulsar,wire][kind](ctx,w,h);
 ctx.restore();
}
export function waveform(q,w,h,clock,mode,val){
 const d=clock.features;if(!d)return;
 const {levels,N,bands}=d;const dark=document.documentElement.dataset.theme==='dark';
 const col=dark?['#73a9c7','#8fd4b5','#f3b579']:['#326286','#287f68','#b55a29'];
 if(mode===3){
  if(d.spectrogram){q.drawImage(d.spectrogram,0,0,w,h);return}
  const tmp=document.createElement('canvas'),columns=Math.min(N,8192);tmp.width=columns;tmp.height=80;
  const g=tmp.getContext('2d'),image=g.createImageData(columns,80),p=image.data;
  for(let i=0;i<columns;i++)for(let j=0;j<80;j++){
   const z=Math.pow(bands[80*Math.floor(i*N/columns)+j],1.44),k=((79-j)*columns+i)*4;
   p[k]=24+236*z;p[k+1]=33+155*z+48*Math.pow(z,5);p[k+2]=46+99*Math.sin(z*3.5);p[k+3]=255;
  }
  g.putImageData(image,0,0);d.spectrogram=tmp;q.drawImage(tmp,0,0,w,h);return
 }
 const step=mode===0?3:2;
 for(let x=0;x<w;x+=step){
  const first=Math.floor(x*N/w),last=Math.min(N,Math.ceil((x+step)*N/w));
  let peak=0,rms=0,lo=0,mid=0,hi=0;
  for(let i=first;i<last;i++){
   peak=Math.max(peak,levels[i*5]);rms+=levels[i*5+1];lo+=levels[i*5+2];mid+=levels[i*5+3];hi+=levels[i*5+4]
  }
  const n=Math.max(1,last-first),bar=(a,fill)=>{q.fillStyle=fill;const y=Math.min(.95,a)*h*.48;q.fillRect(x,h/2-y,step-.75,Math.max(1,2*y))};
  if(mode===2){
   bar((lo+mid+hi)*.55/n,col[2]);bar((lo+mid)*.55/n,col[1]);bar(lo*.55/n,col[0]);
  }else{
   bar(Math.pow(peak,.78),mode===0?val('wave'):val('past'));if(mode===1)bar(1.3*rms/n,val('wave'));
  }
 }
}
