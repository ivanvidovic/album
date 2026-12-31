import {hash,clamp} from './scene.js';

export {isPaint} from './direction.js';
const smooth=t=>t*t*(3-2*t);

// Two to five alternating passes of the original dry brush. Sample the
// bundles continuously across the bent stroke, including the outer hairs.
function dry(n,seed,W,H,age,fibers,directed=false,amount=50){
 const rand=i=>hash(seed+Math.imul(7937,i))/4294967296;
 const N=directed?clamp(Math.round(H/147),2,8):clamp(Math.round(H/124),2,5),step=H/N,dir=!directed&&rand(1)>.5?-1:1;
 const pitch=(rand(2)-.5)*.65;
 age.fill(1e7);
 for(let k=0;k<N;k++){
  const sign=dir*(k%2?-1:1),rise=step*(.16+.15*rand(23+k));
  const phase=rand(38+k)*3,mid=(k+.5)*step;
  const rad=step*(.73+.13*rand(k+69)),bend=(rand(k+237)-.5)*.32;
  const hairs=new Float32Array(1025);
  for(let h=0;h<hairs.length;h++){
   const u=(h-512)*rad/512,t=n(u/1.44,k+41),split=n(u/3.65,k+34);
   const gap=Math.max(0,t+.44*split-.15);
   hairs[h]=n(u/16,k+13)*.115+split*.075+t*.061+Math.min(.115,gap*gap*.74)
  }
  for(let x=0;x<W;x++){
   const f=x/W,t=sign>0?f:1-f;
   const curve=mid+step*pitch*(f-.5)+rise*Math.sin(phase+f*3.6)+step*bend*f+step*.08*n(x/97,k+7);
   const half=rad*(.97+.15*Math.sin(t*Math.PI)+.1*n(x/142,k+2));
   const y0=k?Math.max(0,Math.floor(Math.min(curve-half*1.37,k*step))):0;
   const y1=k===N-1?H:Math.min(H,Math.ceil(Math.max(curve+half*1.37,(k+1)*step)));
   for(let y=y0,i=y0*W+x;y<y1;y++,i+=W){
    const u=(y-curve)/half,dist=Math.abs(u);
    const v=u*.77;
    const j=clamp(v*475+512+n(x/57,y/10)*6,0,1023.99),b=j|0;
    const bristles=hairs[b]+(hairs[b+1]-hairs[b])*(j-b);
    const pressure=n(x/60,(y-curve)/3.2);
    const pull=n(x/42,(y-curve)/1.45)+.38*pressure;
    const skip=Math.max(0,bristles+.10*pressure+.075*n(x/29,y/4)-.08);
    const paper=fibers?(fibers[((y+7)&511)*512+((x+seed)&511)]-128)/110:0;
    // The two inside edges meet through thinning bundles of hair. Carry
    // them past the nominal width so the brush has no straight cutoff.
    const inside=u<0?k>0:k<N-1;
    const lift=inside?Math.max(0,dist-.64+.16*n(x/59,k+99)+.049*n(x/16,y/6)+.025*paper):0;
    const edge=3.9*lift*lift+.058*dist*dist+.018*pressure+.005*n(x/6,y/3)+.0016*paper;
    // Dry pockets follow the stroke, with only an occasional long split.
    const drag=Math.max(0,pull-.19);
    const when=k*.76+t+(.05+amount*.019)*(bristles+.52*skip+(.29+.23*lift)*drag)+edge;
    if(when<age[i])age[i]=when
   }
  }
 }
}

// The two approved swatches use one continuous impression across changed
// panels. Plate-space paper stays attached to the sheet while the tips move.
function stroke(roller,seed,W,H,age,fibers,directed=false,amount=50){
 const weight=2**((50-amount)/(roller?23:21));
 const reverse=!directed&&hash(seed+9*7937)>0x7fffffff;
 const value=(i,j)=>hash(seed+Math.imul(i,17393)+Math.imul(j,37633))/2147483648-1;
 const table=directed?new Float32Array(256*256):null;
 if(table)for(let j=0;j<256;j++)for(let i=0;i<256;i++)table[(j<<8)+i]=value(i,j);
 const val=table?(i,j)=>table[((j&255)<<8)+(i&255)]:value;
 function n(x,y){
  const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
  return (1-v)*((1-u)*val(i,j)+u*val(i+1,j))+v*((1-u)*val(i,j+1)+u*val(i+1,j+1))
 }
 // Preserve bristle and paper scale on the full composition. Only the bow
 // and the pressure envelope need to grow with a taller arrangement.
 const scale=clamp(Math.min(W/554,H/197),.72,1.52),radius=H*118/197;
 const contact=new Float32Array(H);
 if(roller)for(let y=0;y<H;y++)
  contact[y]=n(y/37,68)*7.4+9.2*n(y/96,33)+(directed?.055:.18)*(y-H*.5-1.5);
 for(let x=0;x<W;x++){
  const d=reverse?W-1-x:x,t=d/Math.max(1,W-1),angle=reverse?.8:2.7;
  const center=H*(.60+.095*Math.sin(angle+t*5)+(reverse?.14:-.14)*(t-.5))+3*n(d/94,126);
  const pressure=.84+.16*Math.sin(t*3.45)+.044*n(d/110,94);
  for(let y=0,i=x;y<H;y++,i+=W){
   const fiber=fibers?(fibers[((y+7)&511)*512+((x+seed)&511)]-128)/110:0;
   if(roller){
    const pick=.6*n(d/8,y/8)+.41*n(d/3.6,y/3.6)+.22*n(d/1.75,y/1.75)+.42*fiber;
    age[i]=d+contact[y]+weight*(22*pick+58*Math.max(0,pick-.12))+6*n(d/30,y/21)
   }else{
    const r=(y-center)/pressure,u=r+.85*n(d/63,r/21);
    const swell=scale*63*(r/radius)**2+29*n(u/37,22)+16*n(u/14,46);
    const tips=13*n(u/5.1,12)+6.8*n(u/2.7,15)+3.2*n(u/1.49,4);
    const split=Math.max(0,n(u/2.45,105)+.31*n(u/9.2,2)+.22*n(d/77,u/4)-.46);
    age[i]=d+swell+weight*(tips+split*76)+fiber*1.5+1.7*n(d/15,u/6)
   }
  }
 }
}


// Project a travel field, never the collage or its alpha. These coordinates
// are in square artwork pixels, independent of output crop and resolution.
// The projected extent covers every corner including the two oblique tips.
// A reusable square covers the bounding diagonal at any angle. Keep two
// recently edited stamps at hand, independently of the finished mask cache.
const stamps=new Map();
export function stampFor(kind,seed,box,sy,amount=50){
 const d=Math.ceil(Math.hypot(box.w-1,(box.h-1)*sy))+1;
 return stamps.get([seed,kind,d,amount].join('/'))
}
export function adoptStamp(map){
 const p=map.stamp;if(!p)return;
 stamps.delete(p.key);
 if(stamps.size>=2)stamps.delete(stamps.keys().next().value);
 stamps.set(p.key,p);delete map.stamp
}
function directed(kind,seed,n,W,H,age,fibers,angle,box,sy,amount=50){
 const t=angle*Math.PI/180;
 const C=Math.round(Math.cos(t)*1e10)/1e10,S=Math.round(Math.sin(t)*1e10)/1e10;
 const X=W-1,Y=(H-1)*sy;
 const w=Math.ceil(Math.hypot(X,Y))+1,h=w;
 const key=[seed,kind,w,amount].join('/');
 const roller=kind==='roller';
 let stamp=stamps.get(key);
 if(!stamp){
  const ramp=new Float32Array(w*h);
  if(kind==='brush')dry(n,seed,w,h,ramp,null,true,amount);
  else stroke(roller,seed,w,h,ramp,null,true,amount);
  stamp={key,ramp}
 }
 const {ramp}=stamp;
 // Start the dry pass at the leading edge of the rotated box so the first
 // sweep follows the arrow. Center the loaded bristles and the roller.
 const vspan=kind==='brush'?Math.abs(S)*X+Math.abs(C)*Y:h-1;
 const u0=(w-1-C*X-S*Y)*.5,v0=(vspan+S*X-C*Y)*.5;
 const gain=roller?14*2**((50-amount)/23):kind==='brush'?.0016:1.5;
 for(let y=0,i=0;y<H;y++){
  const row=((box.y+y)&511)*512;
  for(let x=0;x<W;x++,i++){
   const u=clamp(u0+C*x+S*y*sy,0,w-1),v=clamp(v0-S*x+C*y*sy,0,h-1);
   const a=Math.floor(u),b=Math.floor(v),j=b*w+a,m=a<w-1?1:0,k=b<h-1?j+w:j;
   const first=ramp[j]+(ramp[j+m]-ramp[j])*(u-a);
   const second=ramp[k]+(ramp[k+m]-ramp[k])*(u-a);
   const grain=fibers?(fibers[row+((x+box.x)&511)]-128)/110:0;
   age[i]=first+(second-first)*(v-b)+gain*grain
  }
 }
 return stamp
}

function extent(age,jobs,box){
 let lo=Infinity,hi=-Infinity;
 if(jobs)for(const {tile,left,top,alpha} of jobs){
  for(let y=0,j=0;y<tile.h;y++){
   let i=(top-box.y+y)*box.w+left-box.x;
   for(let x=0;x<tile.w;x++,i++,j++){
    if(alpha&&!alpha[j])continue;
    if(age[i]<lo)lo=age[i];
    if(age[i]>hi)hi=age[i]
   }
  }
 }
 if(!(hi>lo))for(let i=0;i<age.length;i++){lo=Math.min(lo,age[i]);hi=Math.max(hi,age[i])}
 return [lo,hi]
}

// Equalise dry passes by visible area, so strokes in the empty margins
// of a triangular scrap never cause a pause.
function equalize(age,jobs,box,lo,hi){
 const bins=new Float64Array(8193),scale=8191/Math.max(.00001,hi-lo);
 for(const {tile,left,top,alpha} of jobs){
  for(let y=0,k=0;y<tile.h;y++){
   let i=(top-box.y+y)*box.w+left-box.x;
   for(let x=0;x<tile.w;x++,i++,k++){
    if(alpha&&!alpha[k])continue;
    bins[1+Math.floor((age[i]-lo)*scale)]+=alpha?alpha[k]:255
   }
  }
 }
 for(let i=1;i<bins.length;i++)bins[i]+=bins[i-1];
 const factor=65500/Math.max(1,bins[bins.length-1]);
 for(let i=0;i<age.length;i++){
  const q=clamp((age[i]-lo)*scale,0,8191),j=q|0;
  age[i]=17+factor*(bins[j]+(bins[j+1]-bins[j])*(q-j))
 }
}

// Store an arrival time and the local width of a single contact edge.
// This is shared by worker, preview, loop return and offline render.
export function paintMap(kind,seed,n,box,jobs,fibers,angle=null,sy=1,amount=50){
 const {w:W,h:H}=box,count=W*H,age=new Float32Array(count);
 const original=kind==='brush';
 let stamp;
 if(Number.isFinite(angle))stamp=directed(kind,seed,n,W,H,age,fibers,angle,box,sy,amount);
 else if(original)dry(n,seed,W,H,age,fibers,false,amount);
 else stroke(kind==='roller',seed,W,H,age,fibers,false,amount);
 const [lo,hi]=extent(age,jobs,box);
 const area=original&&jobs?.length;
 if(area)equalize(age,jobs,box,lo,hi);
 const scale=area?1:65535/(hi-lo+34),base=area?0:lo-17;
 const arrival=new Uint16Array(count),edge=new Uint16Array(count);
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
  const dx=age[x<W-1?i+1:i]-age[x?i-1:i],dy=age[y<H-1?i+W:i]-age[y?i-W:i];
  const gradient=Math.sqrt(dx*dx+dy*dy);
  const v=arrival[i]=clamp(Math.round((age[i]-base)*scale),1,65534);
  const width=area?Math.min(1460,28+.55*gradient):scale*Math.min(16,1.7+.39*gradient);
  edge[i]=Math.max(1,Math.min(Math.round(width),v,65535-v))
 }
 const out={arrival,edge};
 if(stamp)out.stamp=stamp;
 return out
}

// Premultiplied edge coverage preserves the torn silhouette. All fully
// transferred pixels are copied intact, including fine printed details.
const blends=new Float32Array(1025),pigment=new Float32Array(1025);
for(let i=0;i<=1024;i++){
 const d=(i-512)/192;
 blends[i]=smooth(clamp(.5+.5*d,0,1));
 pigment[i]=Math.exp(-((d-.2)**2)*1.4)
}
export function paintTile(field,kind,progress,job,box){
 const {arrival,edge}=field,{tile,left,top,old,next}=job;
 const {w,h,frame,dest}=tile,rgba=frame.data;
 if(progress<=0){dest.set(old);return}
 const dry=kind==='brush',t=dry?progress:.60*progress+.40*smooth(progress);
 const gate=Math.round(65535*t),pool=(dry?.055:.095)*Math.min(1,40*t,40*(1-t));
 for(let y=0,i=0;y<h;y++){
  let j=(top-box.y+y)*box.w+left-box.x;
  for(let x=0;x<w;x++,i++,j++){
   const d=gate-arrival[j],width=edge[j];
   if(d<=-2.6*width){dest[i]=old[i];continue}
   if(d>=2.6*width){dest[i]=next[i];continue}
   const a=old[i],b=next[i];
   if(!(a|b)){dest[i]=0;continue}
   const l=512+Math.round(192*d/width),v=blends[l],m=1-pool*pigment[l];
   const s=(1-v)*(a>>>24),r=v*(b>>>24),op=s+r;
   if(!op){dest[i]=0;continue}
   const k=i*4,sa=s*m/op,sb=r*m/op;
   rgba[k]=(a&255)*sa+(b&255)*sb;
   rgba[k+1]=((a>>>8)&255)*sa+((b>>>8)&255)*sb;
   rgba[k+2]=((a>>>16)&255)*sa+((b>>>16)&255)*sb;
   rgba[k+3]=op
  }
 }
}
