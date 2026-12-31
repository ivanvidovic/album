// Tear. The same sheet can be pulled along four deckled strips or lifted in
// sixteen scraps. Blend the fracture times before evaluating the paper edge.
// Each pixel belongs to a single photograph outside that very narrow edge.
import {hash,clamp} from './scene.js';

const sites=[
 [58,49,1.30,.15],[260,24,-1.20,.43],[522,10,.70,.32],[735,56,.35,.17],[963,33,1.60,.72],
 [81,213,-.60,.26],[302,174,-.75,.57],[426,307,.81,.28],[638,204,-.49,.49],[929,166,-1,.62],
 [83,424,.61,.68],[211,333,1.42,.85],[384,409,-.40,.65],[619,418,.80,.82],[841,281,-1.66,.45],[987,414,.10,.31]
];
const starts=[0,.34,.16,.5];
const sat=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
function smooth(t){t=sat(t);return t*t*(3-2*t)}
const ramp=(a,b,t)=>smooth((t-a)/(b-a));
const signed=v=>hash(v)/2147483648-1;
function noise(x,y,salt){
 const a=Math.floor(x),b=Math.floor(y),i=(a+b*19381+salt)|0;
 let u=x-a,v=y-b;
 u=u*(2-u)*.26+.74*u*u*(3-2*u);v=v*(2-v)*.26+.74*v*v*(3-2*v);
 return mix(mix(signed(i),signed(i+1),u),mix(signed(i+19381),signed(i+19382),u),v)
}
function jag(x,salt,seed){
 let h=0;
 for(let r=53;r>.31;r*=.48){
  const u=x/r,a=Math.floor(u),j=seed+salt++*239734+a;
  h+=r*.41*mix(signed(j),signed(j+1),u-a)
 }
 return h
}
// Invert the pulls once, at 1/8 design-pixel intervals. No per-frame search,
// random generator or re-baking is needed when either slider moves.
function clock(k,flip){
 const strip=k<4,index=strip?k:k-4;
 const span=strip?.5:.305,phase=index*(strip?2:.3);
 const start=strip?starts[k]:.89*(flip?1-sites[index][3]:sites[index][3])-.096;
 const tab=new Uint16Array(1270*8+1);
 let j=0;
 for(let n=0;n<=4096;n++){
  const u=n/4096;
  const pull=u+(.0127*Math.sin(25.13274*u+phase)+.0056*Math.sin(54.66371*u+phase*.3)+.002*Math.sin(u*119))*Math.sin(Math.PI*u);
  const s=mix(pull,smooth(u),strip?.30:.28);
  const x=strip?1270*s:488*s;
  const limit=Math.round(x*8);
  while(j<=limit)tab[j++]=clamp(Math.round((start+u*span)*65535),1,65534)
 }
 if(j<tab.length)tab.fill(tab[j-1],j);
 return tab
}
const clocks=[false,true].map(flip=>Array.from({length:20},(_,i)=>clock(i,flip)));

// Short, overlapping strands remain in place through scrubbing and export.
function pulp(w,h,seed){
 const a=new Float32Array(w*h);
 for(let i=0,n=w*h*.092;i<n;i++){
  const s=seed+i*1737+1024;
  let x=(signed(s)+1)*.5*w,y=(signed(s+1)+1)*.5*h;
  const f=(signed(s+2)+1)*.5,len=2+4*f+16*f**12,bend=signed(s+5)*1.45/len;
  const sign=signed(s+4);
  let angle=Math.PI*signed(s+3);
  if(i%3)angle=angle*.24+.57*noise(x/60,y/64,42*8253729+seed);
  for(let j=0;j<len;j++){
   angle+=bend+.16*signed(s+90+j);x+=Math.cos(angle);y+=Math.sin(angle);
   if(x<0||x>=w-1||y<0||y>=h-1)continue;
   const u=x|0,v=y|0,k=u+v*w,fx=x-u,fy=y-v,e=(1-(2*j/len-1)**2)*sign;
   a[k]+=e*(1-fx)*(1-fy);a[k+1]+=e*fx*(1-fy);a[k+w]+=e*(1-fx)*fy;a[k+w+1]+=e*fx*fy
  }
 }
 return a
}
const cos=sites.map(s=>Math.cos(s[2])),sin=sites.map(s=>Math.sin(s[2]));
const round8=v=>clamp((v+.5)|0,0,255);

// Store the release clock of each region and the two closest neighbors.
// A border casts a shadow only while its adjacent sheets are separated.
export function tearMap(seed,box,stock,sy=1,jobs=[]){
 const {w,h}=box,N=w*h,flip=hash(seed)>>>31;
 const timing=clocks[flip],d=1040/w,e=448/h,scale=clamp(Math.min(w/1040,h*sy/448)**.48,.46,1);
 const times=new Uint16Array(6*N),edges=new Uint8Array(4*N),texture=new Uint8Array(8*N);
 const cotton=pulp(w,h,seed),used=new Uint8Array(N);
 for(const {left,top,tile,alpha} of jobs){
  const o=left-box.x+(top-box.y)*w;
  for(let y=0,k=0;y<tile.h;y++){
   const z=o+y*w;
   for(let x=0;x<tile.w;x++,k++)if(!alpha||alpha[k])used[z+x]=1
  }
 }
 const lo=new Float32Array(w),mid=new Float32Array(w),hi=new Float32Array(w);
 for(let i=0;i<w;i++){
  const x=(i+.5)*d;
  lo[i]=96+.053*x+1.14*jag(x,57,seed);
  mid[i]=209-.028*x+1.03*jag(x,81,seed);
  hi[i]=273+.088*x+1.1*jag(x,138,seed)
 }
 const cuts=new Float32Array(5),slant=new Float32Array(4),rows=new Uint16Array(4);
 const dx=new Float32Array(16),dy=new Float32Array(16);
 cuts[0]=-990;cuts[4]=1250;
 const bx=box.x-440,by=box.y-400;
 for(let iy=0;iy<h;iy++){
  const y=(iy+.5)*e;
  for(let k=0;k<4;k++)slant[k]=(((k&1)^flip)?-.37:.52)*(y-(k*94+60))+1.3*jag(y,k*56+7,seed);
  for(let ix=0,i=iy*w;ix<w;ix++,i++){
   if(jobs.length&&!used[i])continue;
   const x=(ix+.5)*d,X=ix+bx+.5,Y=(iy+by+.5)*sy;
   const hair=cotton[i],dust=signed(seed+i*1091+88112);
   const grain=stock?clamp((stock[(((Y*1.32)&511)<<9)+((X*1.32)&511)]-128)/17,-2.6,2.6):0;
   const fine=noise(X/2.15,Y/1.44,seed+51*8253729),wisp=noise((X+.11*Y)/8,(Y-.16*X)/.88,seed+374*8253729);
   const fiber=noise(X/9.5,Y/4.1,seed+78*8253729),haze=noise(X/34,Y/16,seed+81*8253729);
   const small=noise(X/3.12,Y/2.39,seed+151*8253729),coarse=noise(X/48,Y/39,seed+21*8253729);
   const tooth=.76*noise(X/2.4,Y/.81,seed+13*8253729)+1.4*hair+.22*dust+.65*small;
   const ridge=1.63*noise(X/5.8,Y/4.2,seed+12*8253729)+.78*small+.29*tooth;
   const press=clamp(.53*haze+.22*fiber+.46*coarse+.29*noise(X/10,Y/9.4,seed+42*8253729),-1,1);
   const beard=2.6*fiber+1.43*wisp+1.31*small+1.2*hair+fine+dust*.4;
   const burr=1.09*tooth+1.2*wisp+.44*grain+.4*fine+2.3*Math.min(0,hair)**2;
   const tone=9.4*grain+13*fiber+5.5*fine+6*dust+9*wisp+26*hair+8*haze;
   const base=.33*grain+small*.43+.94*fiber+1.4*coarse+hair;
   const m=8*i;
   texture[m]=round8(10*Math.max(1.25,7.9+6*press+3*coarse));
   texture[m+1]=round8(10*Math.max(1,9+5.5*press+3.75*coarse));
   texture[m+2]=round8(128+11*(.58*beard+.60*burr+1.08*hair));
   texture[m+3]=round8(128+tone+7*ramp(.16,.29,hair+.028*grain));
   texture[m+4]=round8(160*(.72+.32*noise(X/66,Y/98,seed+22*8253729)+.09*haze));
   texture[m+5]=round8(128+20*(.45*base+.33*beard));
   texture[m+6]=round8(255*ramp(.33,.46,base*.14+hair*.79+grain*.08));

   // Four horizontal pulls. Adjacent strokes run in opposite directions.
   const fuzz=ridge*.72+.46*wisp;
   cuts[1]=lo[ix]+fuzz;cuts[2]=mid[ix]+fuzz;cuts[3]=hi[ix]+fuzz;
   let band=0;
   for(let k=0;k<4;k++){
    if(y>=cuts[k])band=k;
    rows[k]=timing[k][clamp(Math.round((((k&1)^flip?1040-x:x)+slant[k]+ridge+100)*8),0,10160)]
   }
   const a=6*i,b=4*i;
   times[a]=rows[band];times[a+1]=rows[Math.max(0,band-1)];times[a+2]=rows[Math.min(3,band+1)];
   edges[b]=round8((y-cuts[band])*sy/e*3);edges[b+1]=round8((cuts[band+1]-y)*sy/e*3);
   texture[m+7]=(band&1)^flip;
   // A torn, warped Voronoi partition. The grain stays isotropic in portrait.
   const u=x+29*noise(x/138,y/98,seed+131*8253729)+14*noise(x/47,y/39,seed+54*8253729)+7*noise(x/16,y/13,seed+23*8253729)+ridge;
   const ry=y+28*noise(x/89,y/115,seed+94*8253729)+10*noise(x/51,y/42,seed+561*8253729)+6*noise(x/19,y/13,seed+177*8253729)+.77*tooth+small+.4*wisp;
   const v=flip?448-ry:ry;
   let d0=Infinity,d1=Infinity,d2=Infinity,j0=0,j1=0,j2=0;
   for(let j=0;j<16;j++){
    const px=dx[j]=u-sites[j][0],py=dy[j]=v-sites[j][1],dd=px*px+py*py;
    if(dd>=d2)continue;
    if(dd<d0){d2=d1;j2=j1;d1=d0;j1=j0;d0=dd;j0=j}
    else if(dd<d1){d2=d1;j2=j1;d1=dd;j1=j}
    else {d2=dd;j2=j}
   }
   for(let k=0;k<3;k++){
    const j=k===0?j0:k===1?j1:j2;
    const proj=dx[j]*cos[j]+dy[j]*sin[j]+ridge;
    times[a+3+k]=timing[j+4][clamp(Math.round((238+proj)*8),0,3904)]
   }
   const near=Math.sqrt(d0);
   edges[b+2]=round8((Math.sqrt(d1)-near)*1.5*scale);edges[b+3]=round8((Math.sqrt(d2)-near)*1.5*scale)
  }
 }
 return {tear:true,times,edges,texture,scale}
}

// Work in sheet space until the very last step. If a neighboring fragment
// has lifted, its common edge limits the exposed rim on the remaining piece.
function corner(dist,edge,other){
 return dist>=0?Math.min(dist,edge+Math.max(0,other)):Math.max(dist,-edge+Math.min(0,other))
}
export function tearTile(field,box,job,t,roughness=50,form=50){
 const {times,edges,texture,scale}=field;
 const {tile,left,top,old,next}=job,{dest,w,h,frame}=tile,out=frame.data;
 if(t<=0||t>=1){dest.set(t<=0?old:next);tile.ctx.putImageData(frame,0,0);return}
 const f=clamp(form*.01,0,1),r=clamp(roughness*.01,0,1);
 const m=ramp(0,.068,t)*ramp(1,.933,t);
 const rise=.88+.14*Math.sin(t*21)+.17*Math.sin(t*41);
 const speed=(2400-740*f)*scale/65535,gate=t*65535*speed;
 const s0=(1-f)*speed,s1=f*speed,thickness=(.22+1.56*r)*scale,rag=.16+1.68*r;
 const tint=mix(4.1,1.9,f),white=mix(229,222,f);
 for(let y=0,k=0;y<h;y++){
  let j=(y+top-box.y)*box.w+left-box.x;
  for(let x=0;x<w;x++,k++,j++){
   const prior=old[k],after=next[k];
   if((prior|after)>>>24===0){dest[k]=0;continue}
   const a=6*j,b=4*j,q=j*8;
   const u=times[a]*s0,v=times[a+3]*s1,raw=u+v-gate;
   let d=raw;
   if(f<1){
    if(edges[b]<255)d=corner(d,edges[b]/3,times[a+1]*s0+v-gate);
    if(edges[b+1]<255)d=corner(d,edges[b+1]/3,times[a+2]*s0+v-gate)
   }
   if(f>0){
    if(edges[b+2]<255)d=corner(d,edges[b+2]/3,times[a+4]*s1+u-gate);
    if(edges[b+3]<255)d=corner(d,edges[b+3]/3,times[a+5]*s1+u-gate)
   }
   if(d>40){dest[k]=prior;continue}
   if(d< -85){dest[k]=after;continue}
   const base=mix(texture[q],texture[q+1],f)*.1*thickness;
   const rim=(texture[q+2]-128)/11*rag*scale;
   const pull=(texture[q+5]-128)*.05*rag*scale;
   const width=Math.max(.5,base+rim)*m,lip=d+width;
   const force=texture[q+4]/160*rise,cast=16*force*scale;
   const distance=Math.min(0,.3*lip+.7*(d+base*m));
   const shadow=1-m*(.27*ramp(-7-cast*1.51,2,distance)+.26*ramp(-4.5-.324*cast,1,.5*(lip+distance)));
   const pos=4*k;
   dest[k]=d>=0?prior:after;
   if(lip<=-1.15){
    if(shadow<1){out[pos]*=shadow;out[pos+1]*=shadow;out[pos+2]*=shadow}
    continue
   }
   // Exposed stock, loose fibers, contact shadow, then the raised print.
   const chalk=ramp(-1.15,1.15,lip),level=1-ramp(-1,.94,d+pull);
   const age=sat(-d/Math.max(1,width));
   const foot=1-ramp(0,3.6,lip),raised=ramp(0,2,lip)*ramp(6,2,lip);
   const ink=.055*(1-age)+.19*ramp(-2.9,-.45,d+pull)+.13*texture[q+6]/255;
   const light=white-14*(1-age)+(texture[q+3]-128)*(.50+.42*r)-19*foot+13*raised;
   const lift=ramp(34,1,d)*(.044+.118*force);
   const ridge=ramp(2,14,d)*ramp(29,14,d)*.15;
   const gain=1+.32*lift-.18*(1-sat(.7*d))*m-ridge*.66;
   const face=(1-level)*chalk,fringe=level*chalk,under=(1-chalk)*shadow;
   const dry=fringe*(1-ink),wet=fringe*ink,shine=lift*152*m*face;
   let p0=prior,p1=prior,shift=0;
   if(f<1&&raw<46&&d>0&&d<40){
    const dx=(texture[q+7]?-1:1)*(1-ramp(0,40,d))*force*4.7*(1-f)*scale;
    const l=Math.floor(dx),ix=k-l;
    if(x-l>0&&x-l<w&&old[ix]>>>24>252&&old[ix-1]>>>24>252){p0=old[ix];p1=old[ix-1];shift=dx-l}
   }
   const v0=(1-shift)*face*gain,v1=shift*face*gain;
   out[pos]=(after&255)*under+(prior&255)*wet+(p0&255)*v0+(p1&255)*v1+(light+5+tint)*dry+shine;
   out[pos+1]=(after>>>8&255)*under+(prior>>>8&255)*wet+(p0>>>8&255)*v0+(p1>>>8&255)*v1+(light-2-.42*tint)*dry+.92*shine;
   out[pos+2]=(after>>>16&255)*under+(prior>>>16&255)*wet+(p0>>>16&255)*v0+(p1>>>16&255)*v1+(light-13-1.97*tint)*dry+.75*shine
  }
 }
 tile.ctx?.putImageData(frame,0,0)
}
