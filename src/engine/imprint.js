import {hash,clamp} from './scene.js';
const sat=t=>Math.min(1,Math.max(0,t)),ease=t=>t*t*(3-2*t);
const ramp=(x,t,w)=>ease(sat((x-t)/w+.5));
function randomGrid(seed) {
 const grid=new Float32Array(65536);
 for(let i=0;i<grid.length;i++)grid[i]=hash(seed+i)/2147483648-1;
 return (x,y)=>{
  const X=Math.floor(x),Y=Math.floor(y),a=ease(x-X),b=ease(y-Y);
  const i=((Y&255)<<8)+(X&255),j=((Y&255)<<8)+((X+1)&255);
  return (1-b)*((1-a)*grid[i]+a*grid[j])+b*((1-a)*grid[(i+256)&65535]+a*grid[(j+256)&65535])
 }
}
const byte=v=>Math.min(255,Math.max(0,v+.5|0));
const rgb=(r,g,b)=>byte(r)|byte(g)<<8|byte(b)<<16;
const red=v=>v&255,green=v=>(v>>>8)&255,blue=v=>(v>>>16)&255;
const value=p=>(red(p)*.24+green(p)*.68+blue(p)*.08)/255;
function tint(a,b,k){
 if(k<=0)return a;if(k>=1)return b;
 return rgb(red(a)*(1-k)+red(b)*k,green(a)*(1-k)+green(b)*k,blue(a)*(1-k)+blue(b)*k);
}
// A single fingerprint for both directions, fixed to the physical stock.
// Preview and frame stepping use the same fields, independent of wall time.
export function separate(job,type,roll,stock,ratio=1){
 const {prior:A,target:B,tile:{w,h},left:sx,top:sy,i:slot}=job;
 const seed=roll+8767*slot,kind=type==='print'?0:type==='etch'?1:2;
 const n=w*h,active=new Uint32Array(n);
 const f32=()=>new Float32Array(n),color=()=>new Uint32Array(n);
 const phase=f32(),accent=f32(),noise=randomGrid(seed),fibers=f32(),mottle=f32();
 const rn=i=>hash(seed+i)/4294967296,sgn=rn(61)<.5?-1:1,angle=(rn(129)-.5)*.8;
 const isPrint=kind===0,isEtch=kind===1,isBurn=kind===2;
 const gum=isPrint?f32():null,inks=isPrint?color():null,under=isPrint?color():null;
 const wave=isEtch?f32():null,cross=isEtch?f32():null,loading=isEtch?f32():null;
 
 const run=isBurn?f32():null,pore=isBurn?f32():null;
 const spots=[];
 if(isBurn)for(let j=0;j<5;j++)spots.push([(j+.18+.58*rn(81+j))*w/5,h*(.08+.83*rn(100+j)),(j===1||j===3?0:.14)+rn(40+j)*.26]);
 const screen=(x,y,c,s,p,a,b)=>{
  const z=.50+.243*Math.cos((x*c+y*s)*p)+.243*Math.cos((y*c-x*s)*p);
  return ramp(a,z-b*.028,.26);
 };
 let total=0,lo=99,hi=-99;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  if((A[i]|B[i])>>>24===0)continue;
  active[total++]=i;
  const u=x/w,v=y/h;
  const fib=stock[((y+seed)&511)*512+((x+seed*3)&511)]/255;
  const grain=(rn(i+149)-.5)*1.45+clamp((fib-.66)*2.7,-.65,.65);
  const dy=noise(x/64,y/54),large=noise(x/134,y/99),mid=noise(x/26,y/21),fine=noise(x/6.6,y/5.8),micro=noise(x/2.4,y/2.4);
  const px=sx+x,py=sy+y*ratio;
  const rough=clamp((stock[((py&511)<<9)+(px&511)]-128)/15,-3.6,2.5);
  const tooth=clamp((stock[(((py>>1)&511)<<9)+((px>>1)&511)]-128)/17,-3.5,2.2);
  const fiber=fibers[i]=.67*rough+.33*tooth+.36*micro+.12*grain;
  const stain=mottle[i]=.52*fine+.60*mid+.35*dy+.2*micro;
  if(isPrint){
   // Remove the gray component before misregistering the colour plates.
   // Neutrals are carried by key ink alone. No yellow or red flood.
   const b=B[i],r=red(b),gr=green(b),bl=blue(b);
   const max=Math.max(r,gr,bl),m=Math.max(max,48);
   const k=1-max/255,c=(max-r)/m,mag=(max-gr)/m,yel=(max-bl)/m;
   const X=px+.33*fine+.43*mid+.095*fiber,Y=py+.26*micro+.46*dy+.065*rough;
   const key=.20*k+.80*screen(X,Y,.7071,.7071,1.213,k*.91+.024,fiber);
   const cyan=c*(.46+.54*screen(X,Y,.966,.259,1.357,.20+.75*c,fiber));
   const pink=mag*(.46+.54*screen(X,Y,.259,.966,1.357,.20+.75*mag,fiber));
   const yellow=yel*(.46+.54*screen(X,Y,1,0,1.379,.20+.75*yel,fiber));
   inks[i]=rgb(255*cyan,255*pink,255*yellow);
   const paperLight=244+fiber*6+5*stain;
   // The first impression is a light key, carrying a trace of the photo.
   const first=paperLight*(1-.63*key-.19*k);
   under[i]=rgb(first*(1-.48*c),first*(.991-.48*mag),first*(.969-.47*yel));
   gum[i]=paperLight*(1-.47*key-.456*k);
   const lane=(sgn<0?1-u:u)+(v-.5)*angle;
   phase[i]=lane+.11*large+.055*dy+.035*mid+.017*fine+.008*micro+.014*grain+.044*(value(b)-.5);
   accent[i]=.026*dy+.015*mid+.011*fine+.009*grain
  }else if(isEtch){
   // Slightly uneven plate pressure and a roughened paper tooth interrupt
   // the burin lines. Never shift the photograph or the torn silhouette.
   const X=x+.12*y,Y=y*ratio+angle*x*.4;
   const line=Y+17*Math.cos(X/65+Y/104)+8*Math.sin(X/31-Y/85)+5*large;
   wave[i]=line+.51*fine+.25*micro+.10*fiber+.71*noise(X/18,Y/44);
   cross[i]=X-4*Math.cos(Y/35)+9*Math.sin(Y/17+X/74)+2*dy+.45*fine+.16*fiber;
   loading[i]=.078*stain+.03*micro-.043*fiber+.047*noise(X/48,line/2.7);
   phase[i]=line/(h*ratio)+.32*sgn*(u-.5)+.25*Math.sin(X/114)+.065*large+.035*mid+.006*grain;
   if(sgn===1)phase[i]=-phase[i]
  }else{
   const xw=x+19*dy+6*mid+1.6*fine,yw=y+16*large+5*mid+1.1*fine;
   let dist=2;
   for(const [cx,cy,delay] of spots)dist=Math.min(dist,Math.sqrt((xw-cx)**2+((yw-cy)*ratio)**2)/240+delay);
   phase[i]=dist+.035*mid+.012*fine+.004*micro+.0018*grain+.021*(value(A[i])-.5);
   accent[i]=.88+.15*dy+.14*mid+.08*fine+.07*grain;
   // Vary the speed and contour with capillary grain instead of dilating a ring.
   const flow=noise((x+11*mid+2*fine)/40,(y+8*dy+6*fine)/30);
   run[i]=.076*flow+.029*noise(x/14,y/10)+.009*noise(x/4.2,y/3.6)+.003*fiber+.013*large;
   pore[i]=clamp(.42+.47*dy+.38*flow+.21*fine+.09*micro+.052*rough,.035,1);
  }
  lo=Math.min(lo,phase[i]);hi=Math.max(hi,phase[i])
 }
 for(let k=0;k<total;k++){
  const i=active[k];phase[i]=(phase[i]-lo)/Math.max(.00001,hi-lo)
 }
 return {seed,phase,accent,active,total,fibers,mottle,gum,inks,under,wave,cross,loading,run,pore,ratio}
}

// Cached geometry belongs to an image pair. Read live pixels at every exposure
// so an interrupted opening cue can still be the destination of a Canvas join.
const falloff=Array.from({length:1024},(_,i)=>Math.exp(-i/100));
export function impression(field,job,type){
 const {phase,active,total,fibers,mottle,gum,inks,under,wave,cross,loading,run,pore,ratio}=field;
 const {tile:{w,h,ctx:g,frame:im,dest:D}}=job;
 const isPrint=type==='print',isEtch=type==='etch',etched=isEtch?new Uint32Array(w*h):null;
 const tone=(d,c,m,y)=>rgb(d*(1-c),d*(1-m),d*(1-y));
 const accent=isEtch?new Float32Array(w*h):field.accent,noise=isEtch?randomGrid(field.seed):null;
 let lastPitch=-1,amount=0,B;
 function etch(pitch){
  lastPitch=pitch;
  for(let k=0;k<total;k++){
   const i=active[k],inkAge=mottle[i],tooth=fibers[i],photo=B[i];
   const darkness=1-value(photo),sp=wave[i]/pitch,xp=cross[i]/(pitch*1.087);
   const gap=Math.abs(sp-Math.round(sp)),width=sat(.045+.859*darkness+loading[i]);
   const softness=clamp(1.93/pitch,.17,.79);
   const stroke=1-ramp(2*gap,width,softness);
   const hatch=(1-ramp(2*Math.abs(xp-Math.round(xp)),.43*darkness+loading[i]*.73,softness))*ramp(darkness,.675,.38);
   const coverage=1-(1-stroke)*(1-hatch);
   const skip=.68*ramp(tooth+.54*inkAge,1.035,.65);
   const pressure=clamp(.94-.10*inkAge-.053*tooth-skip,.14,1);
   const paper=tooth*7+inkAge*5;
   const inky=tooth*6+inkAge*4;
   const ground=rgb(236+paper,226+paper,197+paper);
   const ink=rgb(35+inky+.046*red(photo),36+inky+.046*green(photo),31+inky+.046*blue(photo));
   etched[i]=tint(ground,ink,coverage*pressure);
   accent[i]=(gap-.21)*.13+noise(Math.floor(sp+.5),(i%w)/233)*.057
  }
 }
 // Gap between the projected film edge and a given sheet fibre. The core
 // stays narrow even at maximum Heat. Hot spots are transient and sparse.
 function burn(i,a,b,time,heat,warp,mix){
  const e=accent[i];
  const delta=time*1.63-phase[i]-.36-warp*run[i];
  const next=delta>=0,p=next?b:a;
  let low=p;
  if(mix<1){
   const t=Math.min(16,amount),q=delta/(e*(.12+t*.0176));
   if(q>=-.29&&q<=.21){
    const j=Math.abs(q)*(next?1.43:1),hot=1-ramp(j,.152,.291),warm=1-ramp(j,.058,.131);
    const flare=1-ramp(j,.021,.055),expose=1-ramp(j,.037,.068);
    const pin=(1-value(p))*hot;
    const exposed=rgb(red(p)+(255-red(p))*Math.min(1,1.06*hot)+12*e*pin,
      green(p)*(1-.48*hot)+hot*34+warm*127+expose*82+flare*19,
      blue(p)*(1-.79*hot)+16*warm+158*expose+63*flare);
    low=tint(p,exposed,Math.min(1,.22+t*.0156)*ramp(time,.055,.11)*ramp(1-time,.055,.11))
   }
   if(mix===0)return low
  }
  const z=pore[i],fiber=fibers[i],grain=mottle[i];
  const d=delta*225/Math.max(.45,e),distance=Math.abs(d);
  if(distance>57)return low;
  const fire=sat(.35+z*.68+.23*grain-.045*fiber),h=heat*(.48+.68*fire);
  const wid=(next?3.3:6.3)*(1+1.14*h)*(.59+.61*fire);
  const spread=falloff[Math.min(1023,Math.round(distance*100/wid))];
  const impact=(next?.52:.81)*spread*(.56+.81*h)*(.32+.76*fire);
  const crack=sat(.18+.68*fire+.22*grain+.13*fiber);
  const under=1-ramp(Math.abs(d-.62-.32*grain),1.06+.96*h+.52*grain,1.22);
  const edge=1-ramp(Math.abs(d+.46-.38*grain-.21*fiber),.37+.93*h*crack,1.42);
  const flash=1-ramp(Math.abs(d+1.71+.55*grain),.77+1.48*h*crack,1.86);
  const pR=red(p),pG=green(p),pB=blue(p),paper=fiber*7+grain*10;
  // Compress exposure by channel. Halation lifts midtones without
  // erasing the texture already in the source highlights.
  const tone=rgb(pR+(248-pR)*impact/(.67+impact),
    pG+(175-pG)*impact/(1.48+impact)-pG*impact*.11,
    pB*(1-.32*impact/(1+impact))+(47-pB)*impact/(1.73+impact));
  const cinder=rgb(76+paper+30*fire,48+paper*.78,33+paper*.57);
  const char=tint(tone,cinder,under*(.53+.26*heat)*(1-.38*crack));
  const live=rgb(240+paper,119+paper+37*fire,55+paper*.65);
  const lit=tint(char,live,flash*(.16+.70*crack)*(.66+.30*heat));
  const ash=rgb(240+paper,219+paper+8*fire,166+paper+20*fire);
  const top=tint(lit,ash,edge*(.23+.77*crack)*clamp(.87+.15*fiber+.20*grain,.18,1));
  return tint(low,top,mix)
 }
 let registration=-1,redShift=0,greenShift=0,blueShift=0;
 function register(amount){
  registration=amount;
  redShift=amount-w*Math.round(amount*.25/ratio);
  greenShift=-Math.round(.75*amount)+w*Math.round(amount*.25/ratio);
  blueShift=Math.round(amount*.25)+w*Math.round(.75*amount/ratio)
 }
 function screenInk(i,b,q,edge){
  if(q<.245)return under[i];
  const x=i%w;
  const safe=x>=registration&&x<w-registration;
  const r=red(inks[safe&&B[i+redShift]>>>24?i+redShift:i])/255;
  const y=blue(inks[safe&&B[i+blueShift]>>>24?i+blueShift:i])/255;
  const m=green(inks[safe&&B[i+greenShift]>>>24?i+greenShift:i])/255;
  // Ink trapping holds a little of the local colour at a shifted edge.
  const base=inks[i],trap=.39,shift=1-trap;
  const second=tone(gum[i],shift*r+trap*red(base)/255,shift*m+trap*green(base)/255,shift*y+trap*blue(base)/255);
  if(q<.38)return tint(under[i],second,ramp(q,.294+edge,.024));
  if(q<.49)return second;
  const match=tint(second,b,.61+.11*mottle[i]);
  if(q<.70)return tint(second,match,ramp(q,.59-edge,.024));
  return tint(match,b,ramp(q,.94+edge,.020))
 }
 return (t,level,delay)=>{
  const A=job.old;B=job.next;amount=level;
  t=(t-delay)/.84;
  if(t<=0||t>=1){D.set(t<=0?A:B);g.putImageData(im,0,0);return}
  if(isEtch&&lastPitch!==amount)etch(amount);
  if(isPrint&&registration!==amount)register(amount);
  const time=.74*t+.26*ease(t);
  const heat=sat((amount-16)/84),warp=heat*(1.45-.45*heat),emulsion=ramp(amount,30,28);
  for(let k=0;k<total;k++){
   const i=active[k],a=A[i],b=B[i],edge=accent[i];let out;
   if(isPrint){
    const q=time*2.19-1.12*phase[i]-.04;
    if(q<.03)out=tint(a,under[i],ramp(q,0,.018));
    else if(q>1.03)out=b;
    else out=screenInk(i,b,q,edge);
   }else if(isEtch){
    const q=time*2.21-1.04*phase[i]-.126;
    out=q<.45?tint(a,etched[i],ramp(q,edge,.027)):tint(etched[i],b,ramp(q,.92-edge,.027))
   }else out=burn(i,a,b,time,heat,warp,emulsion);
   D[i]=(out&0xffffff)|((a>>>24)===(b>>>24)?a&0xff000000:Math.round((a>>>24)*(1-t)+(b>>>24)*t)<<24)
  }
  g.putImageData(im,0,0)
 }
}
