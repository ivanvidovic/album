import {hash,canvas,mod} from './scene.js';

// All paper distances live in the same square art units. The panel ID is
// sampled separately, so its geometry can never change a grain's aspect.
export function exposure(frame,s,rate=24,length=0){
 // Distribute all impressions evenly over the cycle. No one-frame final
 // hold when the selected length is not divisible by the print interval.
 if(length)frame=mod(frame,length);
 const tick=length?Math.floor(frame*Math.round(length*s.printFps/rate)/length):Math.floor(frame*s.printFps/rate);
 const strength=s.texture/65;
 const offset=(n,w=1920,h=1080)=>{const k=hash(n);return [k%w,(k>>>16)%h]};
 const options=Array.from({length:7},(_,k)=>{
  const local=s.parts?.[k-1]||{};
  const salt=k?offset(Math.imul(1399,k)+Math.imul(19753,local.seed||0)+Math.imul(757,tick)):[0,0];
  return {xy:salt,levels:[strength*(local.flecks??s.flecks)/70,strength*(local.print??s.print)/40,strength*(local.fiber??s.fiber)/55]};
 });
 const material={on:s.independent,levels:options.flatMap(o=>o.levels),xy:options.flatMap(o=>o.xy)};
 return {material,dots:offset(tick+832),paper:offset(tick+13145),press:offset(tick+40942),film:offset(frame+1843,384,384),
 levels:[strength*s.flecks/70,strength*s.print/40,strength*s.fiber/55,strength*s.grain/35]};
}

// Downsample the full-resolution separations once per output. Both paths see
// the same filtered pixels. A portrait sheet is a quarter turn of a wide one.
export function surfaces(art,grain,density){
 function filtered(source){
  const scale=Math.min(1,density*1920/source.width);
  if(scale>.9999)return source;
  const tile=canvas(Math.max(1,Math.round(source.width*scale)),Math.max(1,Math.round(source.height*scale)));
  const g=tile.getContext('2d',{alpha:false,willReadFrequently:true});
  g.imageSmoothingQuality='high';g.drawImage(source,0,0,tile.width,tile.height);
  return tile
 }
 return [filtered(art.stock),filtered(art.press),grain]
}
export function mapping(e,s,k,ox,oy,tall){
 const size=n=>Math.max(.25,Math.min(3,(s[n]??100)*.01));
 e.geom=[ox,oy,1/k,tall?1:0];
 // Very fine film becomes single-pixel grain below the sampling limit.
 e.pitch=[1/size('fleckSize'),1/size('paperSize'),1/(.84*size('inkSize')),Math.min(k,1/(.59*size('grainSize')))];
 return e
}
export const finish=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D surface,stock,press,grain,zones;
uniform vec4 levels,geom,pitch;
uniform bool independent;
uniform vec3 strength[7];
uniform ivec2 salt[7];
uniform ivec2 dotsShift,paperShift,inkShift,filmShift;
uniform vec2 screen;
out vec4 color;
void main(){
 ivec2 at=ivec2(gl_FragCoord.xy);
 vec3 base=texelFetch(surface,at,0).rgb;
 vec2 pos=(vec2(gl_FragCoord.x,screen.y-gl_FragCoord.y)-geom.xy)*geom.z;
 ivec2 m=clamp(ivec2(pos),ivec2(0),textureSize(zones,0)-1);
 int id=independent?clamp(int(texelFetch(zones,m,0).r*255./32.+.5),0,6):0;
 vec2 p=geom.w>.5?vec2(pos.y,1080.-pos.x):pos;
 vec2 shift=vec2(salt[id]);
 vec3 power=strength[id];
 vec2 page=vec2(1920.,1080.);
 vec2 fleck=texture(stock,(p*pitch.x+shift+vec2(dotsShift))/page).rg;
 float fiber=texture(stock,(p*pitch.y+shift+vec2(paperShift))/page).b-128./255.;
 vec2 ink=texture(press,(p*pitch.z+shift+vec2(inkShift))/page).rg;
 float luma=dot(base,vec3(.24,.66,.1));
 float pale=smoothstep(.64,.845,luma);
 float chip=min(.99,power.x*max(fleck.r*(.40+.62*pale),fleck.g*(.26+.16*pale)));
 float dry=min(.9,(.29-.20*pale)*ink.r*power.y);
 float bite=min(.77,(.205-.059*pale)*ink.g*power.y);
 vec3 c=base+fiber*.149*power.z*vec3(.94,1.,1.11);
 c=mix(c,vec3(.14,.087,.054),bite);
 c=mix(c,vec3(.979,.931,.796),dry);
 c=mix(c,vec3(1.,.992,.955),chip);
 float film=texture(grain,(p*pitch.w+shift+vec2(filmShift))/384.).r*2.-1.;
 c+=film*.043*levels.w*(.89+.44*luma*(1.-luma));
 color=vec4(c,1.);
}`;
// Bilinear reading with wrap at the sheet edge, including between the last
// texel and the first. Use the exact same units and offsets as the shader.
function lookup(img){
 const w=img.width,h=img.height;
 const g=canvas(w,h).getContext('2d',{willReadFrequently:true});
 g.drawImage(img,0,0);
 const data=g.getImageData(0,0,w,h).data;
 return (x,y,channel=0)=>{
  let i=Math.floor(x),j=Math.floor(y);
  const tx=x-i,ty=y-j;
  i-=Math.floor(i/w)*w;j-=Math.floor(j/h)*h;
  const a=4*(j*w+i)+channel,b=i+1===w?a+4-4*w:a+4;
  const c=j+1===h?4*w*(1-h):4*w;
  const u=data[a]+tx*(data[b]-data[a]),v=data[a+c]+tx*(data[b+c]-data[a+c]);
  return u+ty*(v-u)
 }
}
export function cpuSurface(stock,press,grain){
 let materials;
 return (g,e,zones,display=null,hold=null,job=null)=>{
  if(!e.levels.some(Boolean)&&(!zones||!e.material.levels.some(Boolean))){
   if(job)job.publish();else if(display)display.drawImage(g.canvas,0,0);
   return
  }
  materials??=[stock,press,grain].map(lookup);
  const [a,b,n]=materials,W=g.canvas.width,H=g.canvas.height,buf=g.getImageData(0,0,W,H),d=buf.data;
  // Optional print separation for the software preview. During a camera
  // move keep the emulsion stationary and redraw the live layers under it.
  const plate=hold?.createImageData(W,H),ink=plate?.data
  const [ox,oy,inv,tall]=e.geom,[chipsF,fiberF,inkF,filmF]=e.pitch;
  const grainFilm=e.levels[3],ds=e.material.xy,strength=e.material.levels,map=job?zones?.ids?.slice():zones?.ids;
  const mw=tall?1080:1920,mh=tall?1920:1080,sx=stock.width/1920,sy=stock.height/1080,bx=press.width/1920,by=press.height/1080;
  // Only a live, reusable paper overlay may yield. The frame and material
  // map are snapshots, so a seek never changes pixels inside this batch.
  let i=0,y=0
  function rows(){
   if(job&&!job.current())return
   const end=job?performance.now()+4:Infinity
   for(;y<H;y++){
    if(job&&!(y%4)&&performance.now()>=end){
     if(globalThis.requestIdleCallback)requestIdleCallback(rows,{timeout:24})
     else setTimeout(rows,8)
     return
    }
   const v=(y+.5-oy)*inv,row=Math.min(mh-1,Math.max(0,v|0))*mw;
   for(let x=0;x<W;x++,i+=4){
    const u=(x+.5-ox)*inv,id=map?map[row+Math.min(mw-1,Math.max(0,u|0))]:0;
    const px=tall?v:u,py=tall?1080-u:v,dx=ds[id*2],dy=ds[id*2+1];
    const chips=strength[id*3],inks=strength[id*3+1],grainPaper=strength[id*3+2];
    const fx=(px*chipsF+dx+e.dots[0])*sx-.5,fy=(py*chipsF+dy+e.dots[1])*sy-.5;
    const ix=(px*inkF+dx+e.press[0])*bx-.5,iy=(py*inkF+dy+e.press[1])*by-.5;
    const f=(a((px*fiberF+dx+e.paper[0])*sx-.5,(py*fiberF+dy+e.paper[1])*sy-.5,2)-128)*.149*grainPaper;
    const l=(.24*d[i]+.66*d[i+1]+.1*d[i+2])/255,t=Math.max(0,Math.min(1,(l-.64)/.205)),p=t*t*(3-2*t);
    const c=Math.min(.99,chips*Math.max(a(fx,fy)*(.40+.62*p),a(fx,fy,1)*(.26+.16*p))/255);
    const r=Math.min(.9,(.29-.20*p)*b(ix,iy)*inks/255),k=Math.min(.77,(.205-.059*p)*b(ix,iy,1)*inks/255);
    const z=(n(px*filmF+dx+e.film[0]-.5,py*filmF+dy+e.film[1]-.5)*2-255)*.043*grainFilm*(.89+.44*l*(1-l));
    const m=(1-k)*(1-r)*(1-c),v1=255*k*(1-r)*(1-c),v2=255*r*(1-c),v3=255*c;
    if(ink){
     const alpha=Math.min(1,1-m+(Math.abs(f)+Math.abs(z))/128)
     if(alpha>.001){
      const a=m+alpha-1
      ink[i]=(d[i]*a+f*.94*m+.14*v1+.979*v2+v3+z)/alpha
      ink[i+1]=(d[i+1]*a+f*m+.087*v1+.931*v2+v3+z)/alpha
      ink[i+2]=(d[i+2]*a+f*1.11*m+.054*v1+.796*v2+.955*v3+z)/alpha
      ink[i+3]=alpha*255
     }
    }
    d[i]=(d[i]+f*.94)*m+.14*v1+.979*v2+v3+z;
    d[i+1]=(d[i+1]+f)*m+.087*v1+.931*v2+.992*v3+z;
    d[i+2]=(d[i+2]+f*1.11)*m+.054*v1+.796*v2+.955*v3+z;
   }
  }
  if(plate)hold.putImageData(plate,0,0);
  if(job)job.publish()
  else (display||g).putImageData(buf,0,0)
  }
  rows()
 };
}
