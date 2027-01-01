// The appearance renderer is display-only. Transport, edit frames and exports remain independent.
import {defaults,readMotion,resinField} from './resin.js'
import {prepareInks} from './pigments.js'
import {wordStarts} from '../modules/lyrics.js'
import {colors} from '../modules/editions.js'
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),lerp=(a,b,p)=>a+(b-a)*p
const rgb=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16))
const hex=v=>'#'+v.map(x=>Math.round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mixRGB=(left,right,t)=>hex(rgb(left).map((x,i)=>lerp(x,rgb(right)[i],t)))
const {sin,cos,exp,abs,PI,min,max,floor}=Math,tau=PI*2,gauss=x=>exp(-x*x)
const materials={1:['Kelp Forest','Long blades lean into a shared current.',12.5,8.1,1.32,.82,.27,.04],8:['Undercurrent','',17,7,1.23,.32,.36,.09],10:['Jellyfish','',14,6.8,1.05,.62,1.35,.09]}
const N=252,stepHz=120,dtSim=1/stepHz
const line=()=>new Float32Array(N+1)
const atNode=(a,j,u)=>a[j]+(a[j+1]-a[j])*u
const detailSeed=Float32Array.from({length:N+1},(_,j)=>Math.sin(j*77.541)*.59+Math.sin(j*31.1)*.41)

// A damped line carries the pressure from a stroke. Its lateral flow and pressure
// drive the stem bank. Each of the four joints has its own angular velocity.
class Stems{
 constructor(id){
  this.id=id
  this.a=Array.from({length:4},line);this.v=Array.from({length:4},line)
  this.bead=line();this.bv=line()
  this.trail=Array.from({length:46},line);this.history=Array.from({length:46},line)
  this.drive=line();this.wick=line();this.prev=line()
 }
 reset(){
  for(const a of [...this.a,...this.v,...this.trail,...this.history,this.bead,this.bv,this.drive,this.wick,this.prev])a.fill(0)
 }
 step(f,params){
  const id=this.id,p=materials[id],a=this.a,v=this.v,x=f.flow,h=f.h
  const d=dtSim,frequency=p[2]*Math.sqrt(params.stiff*.01),damping=p[3]*Math.sqrt(100/params.tail)
  const variation=p[7],cohere=p[5],link=cohere*390
  
  const aa=a[0],ab=a[1],ac=a[2],ad=a[3],b=this.bead,bv=this.bv
  const receipt=this.trail[f.head],press=this.history[f.head],prev=this.prev
  const damp=exp(-damping*d),dampB=exp(-d*8.1*Math.sqrt(100/params.tail))

  for(let j=0;j<=N;j++){
   const l=j===0?1:j-1,r=j===N?N-1:j+1
   const grad=h[l]-h[r],noise=detailSeed[j],len=f.length[j]
   const flow=id===8?x[j]:(x[l]+x[j]*2+x[r])*.25
   let wind=flow+grad*.96,fold=0
   const speed=frequency*(1.17-.35*len+noise*variation)
   const k=speed*speed
   if(id===1)wind=wind*1.24+.36*(x[l]+x[r]-flow*2)
   if(id===8)wind+=grad*.24
   if(id===10){wind=flow*.38-grad*1.25;fold=-.63*flow}
   const force=wind*p[4]*(.75+.55*len)
   // Parent drag delays the tip on reversals. Torques are applied before integration.
   for(let m=0;m<4;m++){
    const u=a[m],w=v[m],pos=u[j]
    const parent=m?a[m-1][j]:0
    let target=force*(m===0?.22:m===1?.49:m===2?.65:.79)+parent*.51
    if(m>=2)target+=fold*(m===2?.56:1)
    target=target/(1+abs(target)*.17)
    const coupling=link*(u[l]+u[r]-pos*2)
    w[j]=(w[j]+d*((target-pos)*k+coupling))*damp
   }
   const tip=ad[j],mass=tip*.34+ac[j]*.23+ab[j]*.16+aa[j]*.09
   bv[j]=(bv[j]+d*((tip-b[j])*285+19*(b[l]+b[r]-2*b[j])))*dampB
   const hit=mass*.72+h[j]*.62
   this.drive[j]+=(hit-this.drive[j])*.106
   this.wick[j]+=(this.drive[j]-this.wick[j])*.082
   receipt[j]=mass
   press[j]=h[j]
   prev[j]=this.wick[j]
  }
  let e=0
  for(let j=0;j<=N;j++){
   for(let m=0;m<4;m++){
    a[m][j]+=v[m][j]*d
    e=max(e,abs(a[m][j]),abs(v[m][j])*.03)
   }
   b[j]+=bv[j]*d
   e=max(e,abs(b[j]),abs(bv[j])*.05,abs(prev[j]))
  }
  return e
 }
}
// Directional friction along a separate elastic cord. Columns are contact width, grip,
// home spring frequency, lateral tension, damping, transverse coupling, lag, settling.
const responses={5:['Resin','A broad, slow pull that clings and lets go.',4.8,1.05,9.5,41,20,.21,.38,.65]}
const delayFrames=46
class Cord{
 constructor(index){
  this.id=index;this.p=responses[index]
  this.x=line();this.v=line();this.y=line();this.vy=line()
  this.hx=Array.from({length:delayFrames},line);this.hy=Array.from({length:delayFrames},line)
  this.budget=0
 }
 reset(){
  for(const l of [this.x,this.v,this.y,this.vy,...this.hx,...this.hy])l.fill(0)
 }
 push(start,end,speed,kind,cfg){
  const [,,width,grip]=this.p,dist=(end-start)*N
  const u=Math.sqrt(clamp(abs(speed)*1.3))
  const count=Math.ceil(abs(dist)/1.4)||1,r=width*cfg.rWidth*.01
  const power=cfg.power*.01*cfg.grip*.01
  const kick=kind===1?.33:kind===2?-.12*u:0
  for(let k=0;k<count;k++){
   const center=N*start+dist*(k+.5)/count
   for(let j=max(0,floor(center-r*2.8));j<=min(N,Math.ceil(center+r*2.8));j++){
    const q=(j-center)/r,g=exp(-q*q),slide=(dist/count)*(.46+.54*u)
    const friction=grip*power*g
    if(!kind){
     const inc=friction*slide*(1-.64*sat(this.x[j]*Math.sign(dist)*.4))
     this.x[j]+=inc*.38
     this.v[j]+=inc*5.7
    }else{
     this.v[j]+=kick*friction*q*32
     this.vy[j]-=kick*friction*24
    }
   }
  }
 }
 step(cfg,head){
  const p=this.p,k=p[4]*p[4],t=p[5]*p[5],dt=dtSim
  const relax=100/cfg.release
  const drag=exp(-dt*p[6]*Math.sqrt(relax)),pull=k*relax
  const x=this.x,y=this.y,v=this.v,b=this.vy,xx=this.hx[head],yy=this.hy[head]
  let level=0
  for(let j=0;j<=N;j++){
   const a=j===0?1:j-1,z=j===N?N-1:j+1
   const squeeze=.5*(x[a]-x[z])
   const tx=(x[a]+x[z]-2*x[j])*t-pull*x[j]
   v[j]=(v[j]+dt*tx)*drag
   const flex=squeeze+.21*x[j]
   b[j]=(b[j]+dt*((y[a]+y[z]-2*y[j])*t*.72+pull*.78*(flex-y[j])))*drag
  }
  for(let j=0;j<=N;j++){
   xx[j]=x[j]+=dt*v[j];yy[j]=y[j]+=dt*b[j]
   level=max(level,abs(x[j]),abs(y[j]),abs(v[j])*.035,abs(b[j])*.035)
  }
  return level
 }
}

class Current {
 constructor(){
  this.h=line();this.v=line();this.flow=line();this.pull=line();this.ink=line()
  this.length=line()
  this.cords=[];this.cords[5]=new Cord(5)
  this.lines=[];for(const id of [1,8,10])this.lines[id]=new Stems(id);this.selected=1
  this.reset()
 }
 reset(){
  for(const a of [this.h,this.v,this.flow,this.pull,this.ink])a.fill(0)
  for(const id of [1,8,10])this.lines[id].reset()
  this.cords[5].reset()
  this.head=0;this.warm=0;this.low=0;this.dir=0
 }
 setSong(levels,keep=false){
  if(!keep)this.reset()
  for(let i=0;i<=N;i++)this.length[i]=levels[min(levels.length-1,floor(i/N*levels.length))]
 }
 touch(start,end,vel,kind,cfg){
  if(!cfg.power)return
  this.cords[5].push(start,end,vel,kind,cfg)
  const from=start*N,to=end*N,len=abs(to-from)
  if(!kind&&len<.0001)return
  const u=clamp(Math.sqrt(abs(vel)*1.45)),width=cfg.radius*.0195
  const dir=Math.sign(to-from)||this.dir||1
  const steps=max(1,Math.ceil(len/.7)),part=len/steps
  const boost=this.dir&&dir!==this.dir?1.26:1
  this.dir=kind===1?0:dir
  this.warm=1;this.low=0
  for(let i=1;i<=steps;i++){
   const center=lerp(from,to,i/steps)
   const power=(kind===1?1:kind===2?-.24*u:part*(.09+.52*u)/width)*cfg.power*.01*boost
   for(let j=max(0,floor(center-3*width));j<=min(N,Math.ceil(center+3*width));j++){
    const q=(j-center)/width,core=exp(-q*q),slope=q*exp(-q*q*.58)
    const impulse=power*((1.6*q*q-1)*core+(kind?0:slope*dir*.45))
    this.v[j]+=impulse*24
    this.flow[j]+=power*(kind===1?slope*1.7:dir*core*.90+slope*.28)
    this.pull[j]-=slope*power
    if(kind===1)this.h[j]+=impulse*.33
    if(cfg.trail&&kind!==2&&j>=floor(min(from,to))&&j<=Math.ceil(max(from,to))&&abs(j-center)<1.1)
      this.ink[j]=max(this.ink[j],(.32+.68*u)*cfg.trail*.01)
   }
  }
 }
 step(cfg){
  if(!this.warm)return
  this.head=(this.head+1)%46
  const d=dtSim,h=this.h,v=this.v,x=this.flow,p=this.pull
  const k=cfg.spread*7.84,drag=exp(-d*610/cfg.tail),fade=exp(-d*8.3*Math.sqrt(100/cfg.tail)),visc=cfg.viscosity*.043
  let energy=0,old=0,oldX=0
  for(let j=0;j<=N;j++){
   const l=j?j-1:1,r=j<N?j+1:N-1
   const diff=h[l]+h[r]-2*h[j],shear=(j?old:v[1])+v[r]-2*v[j]
   const flow=(j?oldX:x[1])+x[r]-2*x[j]
   old=v[j];oldX=x[j]
   v[j]=(old+d*(k*diff-92*h[j]+visc*shear))*drag
   x[j]=(oldX+d*(visc*2.5*flow+(h[l]-h[r])*4.8))*fade
   p[j]*=fade
  }
  for(let j=0;j<=N;j++){
   h[j]+=d*v[j];this.ink[j]*=.95
   energy=max(energy,abs(h[j]),abs(v[j])*.04,abs(x[j]),this.ink[j])
  }
  if(this.selected!==cfg.s){this.selected=cfg.s;this.lines[cfg.s].reset()}
  energy=max(energy,this.lines[cfg.s].step(this,cfg))
  energy=max(energy,this.cords[5].step(cfg,this.head))
  if(energy<.0018)this.low++
  else this.low=0
  if(this.low>48)this.reset()
 }
}
const base=['#f4f3ee','#191a1b']
const init={...defaults,styled:false,finish:'Glaze',layer:0,ribbon:false,captions:false,material:0,p:0,w:34,scale:100,vivid:100,contrast:100,method:2,presence:100,spreadBars:4,spots:100,i:2,m:0,s:0,r:11,grip:100,rWidth:100,release:100,ripple:100,rStrength:20,delay:130,amount:35,stiff:100,tempo:100,power:105,radius:100,spread:100,tail:100,viscosity:100,buoy:90,trail:0,points:100,density:100,bar:0,bead:0,voice:0,color:0,react:45}
const weaves=['Mesa','Serrated Diamond','Diamonds','Sun Ladder','Thunderhead','Twill','Double Thread','Sunbursts','Inlay','Canyon Steps','Double Diamond','Broken Arrow','Sun Gate','Mountain Range','Lightning','Woven Eye','Horizon','Rain Ladder','Mirrored Mesa','Obsidian','Tapestry','Floating Points']
const dyes=[
 ['High Desert','967655 efaa00 46ffca 008e7b f66937','886947 b97b00 00af83 044e51 e3431c'],
 ['Santa Fe','b27a67 ff6444 40f1e1 238e9a ffe2a3','8b5749 e33e1c 00adbc 12495b b97517'],
 ['White Sands','7c939e ffecc0 71f3fc 418aa6 ffbe41','8a8071 007794 00bfca 0f4656 d47e00'],
 ['Ghost Ranch','a3767a ff8144 c6a4ff 8a5cb7 83dfbb','895852 dc4a21 9140ff 572087 198c6b'],
 ['Monsoon','85799d 4be4ff d795ff 8757ee ff8059','625784 008fba 843aff 391d82 e55032'],
 ['Taos','677ea2 ff4f35 689cff 214ede ffc653','455681 de2b0c 115dff 132a8a d1810a'],
 ['Golden Hour','ad6970 ffb331 ff6098 a62664 ffeb87','985052 d57b00 f8005d 810349 9842aa'],
 ['Desert Night','5d7391 94fff1 ff6d42 b44028 e0d5b5','52607d 008983 ff4020 862f20 4159ba'],
 ['Sangre de Cristo','8c7565 fe4760 89efb0 288570 fabe47','695543 b9183e 009368 00543e d79000'],
 ['Painted Sky','a57aa4 ff9d75 67ceff 347bd4 fe66a5','84618e ef5f26 0977ff 16439a e61a79'],
 ['Mineral','5b8b80 4be39e 5bb1ff 206fc5 ff9951','537867 00865f 006eff 113881 d75610'],
 ['Sun Bleached','a1836c ff9573 8cddd3 52867f f4d894','846b59 c95334 05998b 235054 be870c']
]
// Paired woven inks, keyed to the main paper or accent in each of the seven sleeves.
const fallbackInk=['967655 efaa00 46ffca 008e7b f66937','886947 b97b00 00af83 044e51 e3431c']
dyes.push(['Album',...fallbackInk])
const makePair=([name,d,l])=>[l,d].map((str,theme)=>{
 const on=str.split(' ').map(v=>'#'+v)
 return [on.map(c=>mixRGB(base[theme],c,.59)),on,on.map(c=>mixRGB(c,theme?'#fff8c4':'#341125',theme?.53:.32))]
})
const places=['New Mexico','Pacific Northwest','Southern California','Iceland','Kyoto','Marrakech']
const atlas=[
 ['Forest Floor','748567 f7cb49 8df3b0 21827a fe8c4e','586636 c77b00 02835b 103f42 e74a14','Moss and cedar'],
 ['Columbia Fog','759094 9aeeef f8c16c 5072ac b3f4bd','456071 00858d ce7200 15305f 458246','River glass and basalt'],
 ['Salmon Run','87819b ff7864 55efd0 3644a8 ffcd73','765870 f13729 008773 152f61 d88300','Pacific blue and coral'],
 ['Alpenglow','8b70a0 ffb46a ffa1d8 624bc1 60dcff','665086 c87500 ce2967 372061 0078ad','Snowfields at dusk'],
 ['Poppy Fields','9c7940 ff6a2b ebff80 248355 ffce30','976427 f74809 768b00 0a4832 e99700','Poppy and chaparral'],
 ['Pacific Glass','637dac 64e9f7 fffe91 0b62c2 ff7e50','47618d 0083aa c48d00 0c306e f24820','Deep ocean and citrus'],
 ['Palm Springs','bb7677 ff64a5 49efcc a3345b fff5ae','8e535e e40066 008676 681549 d69819','Pool blue and flamingo'],
 ['Santa Ana','91624e ffaf33 ff7c59 851d3d fbe9be','814533 d57700 e0411e 540a30 b17206','Ember and dry grass'],
 ['Black Sand','747881 d7efff ff4c25 39497d 70f4ed','5b5e6b 1466b6 f33b00 192146 007e8b','Basalt and lava'],
 ['Northern Lights','767aa1 4bffac fd86fc 4c35b5 5ad9ff','4e527f 008f61 d20aa8 361a7b 087abc','Aurora and polar sky'],
 ['Glacial Blue','6b8cae 7deaff f5fffb 275eb9 8bffbc','346495 008ab4 5768cb 103c87 00815b','Blue ice and snow'],
 ['Lava Moss','7d885f c7f447 ff864b 496443 f8cf8c','6d772e 688000 eb4710 284632 d08c36','Lichen and volcanic stone'],
 ['Vermilion','957256 ff553d ffe594 a32925 98dbbc','75543f ec2c1a b88405 711319 007657','Lacquer and pine'],
 ['Indigo Rain','7177a5 92caff fff0ae 3b45af e582ff','46477c 155ec5 c2860b 1b286b ac2db1','Indigo and wisteria'],
 ['Bamboo Grove','738e5c c6fb7d f8c448 167f62 f0f6cf','526a38 528400 d98007 0d4835 899121','Tea leaves and straw'],
 ['Spring Lantern','ab7183 ff8da9 fcd8ef 873b77 ffc551','885574 e02b62 a83295 601747 d68000','Plum and blossom'],
 ['Cobalt Tile','7776aa 56cbff ffd952 003ebe ff7750','584d92 0066cc d99605 001f7d f53f15','Cobalt and saffron'],
 ['Red City','aa654c ff804b 41ffd1 a82b37 fddf92','893d28 e64017 008875 73162e cd8c00','Terracotta and jade'],
 ['Spice Market','9f7454 ffc329 ff5630 9d276a 51f5bc','864529 cc8000 fc3300 660643 008c64','Turmeric and chili'],
 ['Courtyard','628f84 7affce ffc072 007d92 ff8091','386a61 008d70 e16d08 004356 e72055','Mint and rosewater']
]
dyes.push(...atlas,['Custom',...fallbackInk])
const customIndex=dyes.length-1
const regions=[Array.from({length:12},(_,i)=>i),...places.slice(1).map((_,i)=>[13,14,15,16].map(j=>j+i*4))]
const regionOf=p=>regions.findIndex(a=>a.includes(p))
function polar(c){
 const [r,g,b]=rgb(c).map(n=>n<11?n/3294.6:((n/255+.055)/1.055)**2.4)
 const l=Math.cbrt(.41222147*r+.53633254*g+.05144599*b),m=Math.cbrt(.2119035*r+.68069955*g+.10739696*b),s=Math.cbrt(.08830246*r+.28171884*g+.6299787*b)
 const a=1.9779985*l-2.4285922*m+.4505937*s,z=.025904*l+.7827718*m-.8086758*s
 return [.2104543*l+.7936178*m-.0040721*s,Math.hypot(a,z),Math.atan2(z,a)*180/Math.PI]
}
function pigment(L,C,H){
 const h=H*Math.PI/180
 let lo=0,hi=C,out
 for(let i=0;i<12;i++){
  const c=i?(lo+hi)/2:C,a=c*Math.cos(h),b=c*Math.sin(h)
  const l=(L+.396338*a+.215804*b)**3,m=(L-.105561*a-.063854*b)**3,s=(L-.089484*a-1.291486*b)**3
  const v=[4.076742*l-3.307712*m+.230970*s,-1.268438*l+2.609757*m-.341319*s,-.004196*l-.703419*m+1.707615*s]
  if(v.some(k=>k<0||k>1)){hi=c;continue}
  out=v;lo=c;if(!i)break
 }
 return hex(out.map(k=>255*(k<=.0031308?k*12.92:1.055*k**(1/2.4)-.055)))
}
const grades=[
 null,
 [[.46,.615,.55,.30,.655],[.083,.23,.21,.10,.23],[0,-5,3,-4,2],.51],
 [[.50,.665,.62,.39,.62],[.145,.29,.26,.18,.31],[0,-11,0,6,-6],.42],
 [[.39,.56,.51,.295,.735],[.11,.29,.245,.16,.25],[-7,-18,16,17,-6],.46],
 [[.305,.665,.60,.235,.71],[.045,.265,.28,.06,.245],[0,-7,3,0,5],.48],
 [[.54,.69,.545,.405,.685],[.10,.26,.24,.19,.265],[7,3,-5,6,10],.43]
]
// Five hand-tuned swatches for the opening record, in thread order.
const desert=[
 null,'764326 c66a00 008573 003939 e94a1f','ad4520 ffae00 009974 004ba1 ee3209',
 '413664 ee4700 006bc2 20124b 00c79b','272829 fba000 00997f 042731 ff4614','9b6041 fca400 0080a6 006e6b ff6741'
]
function reink(original,id,high){
 if(!id)return original
 const [L,C,H,distance]=grades[id],ref=original[1],tones=ref.map(polar)
 const on=high?desert[id].split(' ').map(c=>'#'+c):tones.map(([l,c,h],i)=>{
  let level=L[i]+Math.min(.056,Math.max(-.045,(l-.58)*.39))
  if(i===2&&Math.abs(level-L[4])<.083)level=L[4]-.10
  if(i===1&&h>60&&h<110)level+=.035
  const hue=h+H[i]
  return pigment(level,C[i],hue)
 })
 const off=on.map((color,i)=>{
  const [l,c,h]=polar(color)
  return pigment(l+(.963-l)*(distance+[-.04,-.06,-.10,-.12,-.06][i]),c*.82,h)
 })
 return [off,on,on.map(c=>mixRGB(c,'#270d25',.28))]
}
const patterns=new Map()
function fabric(code,j,repeat,n){
 const key=code*100+repeat
 let all=patterns.get(key)
 if(!all){all=[];patterns.set(key,all)}
 if(all[j])return all[j]
 const q=j%(2*repeat),t=q/repeat,u=t%1,f=1-abs(t-1),small=1-abs(2*u-1)
 const tier=floor(f*4.95)/4,S=floor(small*3.99)/3
 const z=floor(u*6)/6,alt=t<1,block=floor(j/(repeat*2))%2
 const stripes=[]
 let dot=2
 const bar=(lo,hi,ink)=>{lo=clamp(lo);hi=clamp(hi);if(hi-lo>.006)stripes.push([lo,hi,ink])}
 const ring=(mid,d,c)=>bar(mid-d,mid+d,c)
 const tip=(a,c)=>bar(1-a,1,c)
 switch(code){
  case 21:tip(.129,3);dot=2;break
  case 0:bar(.26,1,3);bar(.26,.42+.40*tier,4);bar(.42+.40*tier,.57+.40*tier,2);if(tier===0||tier===1)tip(.11,1);if(tier!==0)dot=-1;break
  case 1:bar(.28,1,3);ring(.62,.36*tier,4);ring(.62,.205*tier,0);if(tier===1)ring(.62,.082,2);tip(.075,2);dot=-1;break
  case 2:ring(.65,small*.29,3);if(small>.48)ring(.65,small*.14,4);tip(.095,2);if(S<1)dot=-1;break
  case 3:bar(.28,1,3);bar(.35,.51,4);bar(.60,.77,4);if(tier>=.75)bar(.28,1,0);if(tier===.25)bar(.38,.9,2);tip(.1,2);if(j%3)dot=-1;else dot=4;break
  case 4:bar(.25+.71*z,.39+.71*z,2);bar(.25+.42*(1-z),.39+.42*(1-z),4);if(q<2){tip(.21,3);dot=-1}break
  case 5:if(j%3===0)bar(0,1,3);bar(.23+.54*u,.37+.54*u,4);tip(.075,2);if(j%2===0)dot=-1;break
  case 6:tip(.27,3);tip(.18,0);tip(.085,2);break
  case 7:tip(.09+.33*small,4);dot=small>.7?1:2;break
  case 8:ring(.65,.077,2);if(S>.58)tip(.12,4);dot=-1;break
  case 9:bar(0,1,block?3:0);bar(.18,.98-.52*tier,block?4:2);bar(.27,.86-.52*tier,block?0:3);tip(.48*tier,4);tip(.26*tier,3);if(tier!==1)dot=-1;break
  case 10:bar(0,1,3);ring(.60,f*.4,2);ring(.60,f*.31,0);ring(.60,f*.23,4);ring(.60,f*.12,3);tip(.07,1);dot=tier===1?4:-1;break
  case 11:bar(0,1,alt?3:0);if(tier!==.5){ring(.32+tier*.51,.098,2);ring(.14+tier*.51,.046,4)}else{bar(.28,.82,5);ring(.56,.064,1)}dot=tier===.5?2:-1;break
  case 12:bar(0,1,3);bar(0,.4+.5*tier,4);bar(0,.27+.44*tier,0);if(tier>=.75)bar(0,.49,1);if(tier===1)tip(.1,2);dot=tier===1?4:-1;break
  case 13:bar(0,1,2);bar(0,.34+.56*f,3);bar(0,.26+.38*(1-f),4);bar(0,.19+.21*small,0);dot=j%4?-1:3;break
  case 14:bar(0,1,3);bar(.1+.62*z,.27+.62*z,4);bar(.26+.62*z,.38+.62*z,2);if(u<.14)bar(.24,.97,4);dot=u>.8?2:-1;break
  case 15:{const eye=Math.sqrt(max(0,1-(t-1)**2));bar(0,1,0);ring(.57,.41*eye,3);ring(.57,.31*eye,2);ring(.57,.23*eye,4);if(f>.65)ring(.57,.2*Math.sqrt((f-.65)/.35),3);if(tier===1)ring(.57,.12,1);dot=tier===1?2:-1;break}
  case 16:bar(0,1,3);bar(.16,.29,2);bar(.37,.61,4);bar(.67,.79,0);bar(.87,.93,2);if(j%repeat<2)bar(.26,.73,3);dot=-1;break
  case 17:bar(0,1,3);if(q%4===0)bar(.29,.97,2);else{ring(.42,.056,4);ring(.69,.056,4);tip(.077,2)}dot=j%4?2:4;break
  case 18:bar(0,1,4);ring(.56,.40-.31*tier,3);ring(.56,.29-.29*tier,0);if(tier===1)bar(.38,.74,2);tip(.085,3);dot=tier===.75?1:-1;break
  case 19:bar(0,1,2);bar(.16,.92,3);ring(.55,f*.38,5);ring(.55,f*.22,3);if(tier===1)ring(.55,.08,4);dot=-1;break
  case 20:bar(.05,1,3);bar(.21,.33,1);ring(.58,.32*tier,4);ring(.58,.21*tier,0);ring(.58,.1*tier,2);if(tier<.5)ring(.63,.10*S,2);tip(.13,4);tip(.065,3);dot=q%3?-1:2;break
 }
 // Resolve overlaps once so no per-frame masking or compositing is needed.
 const colors=new Uint8Array(40)
 for(const [a,b,c] of stripes)colors.fill(c,Math.round(40*a),Math.round(40*b))
 const bands=[]
 for(let i=0;i<40;){const start=i,c=colors[i++];while(i<40&&colors[i]===c)i++;bands.push(start*.025,i*.025,c)}
 return all[j]={bands,dot}
}
const species=[
 ['Sockeye','Olive head · Vermilion flanks',
 'fc4626 ffd26b 97242a e41f1b fda96b 244633 501e29 fed57c ff7030 919d37 ef3725 d2eb73',
 'ed3518 ffaf16 922829 c81d15 f28e36 154631 421627 c24018 fa551b 6b8420 ff5920 426d26',
 '7294a3 b3dcdd 335068 506f82 b6bfb2 21364a 162633 75a49b 8caaaa 486a67 9bb6b7 80b6c7'],
 ['Chinook','Oblong ink spots · Violet back',
 'ab9eda ffc877 6947aa 866ac9 fde2ac 3c2c5b 14112a b699ff ded4dc 537ebc f0daee edaffc',
 '8772c4 e6870b 3c265f 7651b7 d5a768 251741 130e25 5836a2 b5a8bf 3d6284 cbd0f0 592783',
 '828699 c4d3dc 424f75 606685 b4bfc6 273348 232538 7787b2 9ca9b9 556779 9faac2 8996bf'],
 ['Coho','Silver scales · Pine and copper',
 'd37660 ffbb61 007e79 31b1a0 c9e6d9 194b50 082731 8ef5d0 e99b85 2a9976 ffc5a4 64ddcf',
 'cc5136 d89200 064b55 148b75 6abdb8 0d4341 092d31 007569 eb7866 146960 f2b37b 06776a',
 '8babb2 c4d7db 30556a 628695 b9c8c5 284953 233740 8ebbc1 a7b9be 416676 b9d6dc 87a9bd'],
 ['Rainbow Trout','Rose stripe · Speckled jade',
 '9cd7b4 ff4991 287f80 52bd97 ffe7ab 22564b 142435 bbf4d2 f3d9bc 568a84 f5a6ae 4be0b3',
 '6dc392 f51d65 00635f 109c77 d4ac5b 0a4643 0c2030 147366 dfb994 267374 fb90a2 097957',
 '93a6a4 bf9eac 4b6f76 70928b a9bbb0 2e5656 263838 8fa8a5 a4b1ae 728594 b2b9b9 86aaae'],
 ['Redband Trout','Crimson belt · Golden underside',
 'c3c655 ff343d 708337 a8b442 ffad27 3a551e 1f2720 ffd873 f5d053 6f852b ff753a e3ed75',
 '9ead37 d70e25 45511b 788e21 f59607 30391c 212119 e27400 dbaf3d 475518 ff5a1d 708014',
 '939b88 af8c84 4e6660 748a76 bbb69a 404e43 293836 9aab91 aba993 516766 a99f8b 869d86'],
 ['Coastal Cutthroat','Blue-green back · Scarlet slash',
 '66d3ce ff6432 116389 2698ab ffeec6 1e5060 0b213a a8fff0 c5ddbc 1f827c ffb049 5ceaff',
 '43afa5 ff4316 003c67 00788d d7b370 113b45 091f30 067e7a 97bda1 056561 f9860e 007ba1',
 '6e99a0 b6937b 345773 54788b adbbb4 2d4549 20313c 8ab9bf 94aaaa 477a7b a9ac96 739898']
]
// Paired inks for each species. Positions represent threads, never screen coordinates.
species.push(
 ['Brown Trout','Honey, espresso and vermilion',
 'd39542 ff4a21 402215 874019 ffd688 563119 1c1316 ffda89 b86425 e2ae54 fff0bb ff6c32',
 'c08b3b df310e 492319 884016 f4c970 5a2612 221710 b4310b aa5423 d09338 fff2ca bd390f',''],
 ['Brook Trout','Blue rings on a moss ground',
 '407855 ff5c44 0d3833 224932 b6d970 132d2a 071c21 69c7ff 91bd53 779b3c 47aaff fff9be',
 '346743 e6291e 062e27 244a32 b4cb66 18363a 091e22 006ade 669d38 87ab55 2089fd 104031',''],
 ['Bull Trout','Ivory flecks and charcoal',
 '44605a ff9d7c 243e39 26483d e5de95 1c302f 101e24 ffe1a0 628471 798858 fff8d1 f2b690',
 '446456 df7149 203834 274234 d6c781 23423a 152323 bc533c 537f69 677346 fff4bd 294639',''],
 ['Steelhead','Silver, midnight and rose',
 '92a9c2 f786ab 182a4b 4c628a f4e4c4 364e74 13223b b3d6fe 8399c9 8e7aba e0f6ff aebdff',
 '778baf cb305f 132c52 394f7a c3c8da 2c4362 141e3a 224478 546eaa 6f6599 f6e7cd 313568',''],
 ['Chum','Plum bars through lichen',
 'a9b942 fe7399 435831 5b713c e7d877 404534 27132f ff9342 814279 788d4c c65699 cef350',
 '859c33 d42c67 31452d 46602d dbcb63 2e3921 26122a 963550 6c2c5c 687e36 b74080 415223',''],
 ['Pink Salmon','Ink ovals on silver and blush',
 'ca94a0 ffa297 273c54 5b7386 f5dbbf 49384b 0d1625 ffdae8 7da1ae ae7b9b fbc5d1 b7ebf5',
 'b2728a d84264 243853 567184 e7bfa3 63455e 101728 9d3360 79a6ac a46998 f9d6cf 24416b','']
)
const fishWeave=[32,29,28,31,24,27,22,23,30,33,26,25]
const essentials=[
 ['Monochrome',34,'adadad ffffff cacaca 777777 999999','696969 151515 3d3d3d 8a8a8a 555555'],
 ['Graphite',8,'828484 dededc dcdedc 535655 b7b7b5','565958 141515 202421 929390 444744'],
 ['Silver',6,'9f9f9f ececec f9f9f9 535353 cbcbcb','686868 161616 232323 acacac 393939'],
 ['Carbon',1,'727272 f6f6f6 b8b8b8 3b3b3b 919191','767676 181818 424242 252525 b4b4b4'],
 ['Linen',5,'a2998c f5eada f0e9d8 756c64 ccc4b3','817669 2c2721 473e36 b6ad9e 5d5549'],
 ['Newsprint',17,'6e6e6e ffffff d7d7d7 959595 c5c5c5','858585 0b0b0b 303030 5c5c5c 242424']
]
weaves.push('Halo','Vermiculation','Lateral Band','Rosette','Parr Marks','Broken Twill','Medallion','Scale Mail','Riverstone','Double Border','Stepped Field','Silver Chevron','Plain')
weaves.push('Peak Light','Natural')
const catalog=essentials.map(([name,w,d,l])=>({name,w,d,l,group:'Neutrals'}))
catalog.push({name:'From Artwork',w:20,group:'Artwork'})
for(const i of regions.flat())catalog.push({name:dyes[i][0],group:places[regionOf(i)],w:[0,1,3,4,2,8,7,9,12,15,11,6,17,1,3,18,9,5,10,8,19,15,6,14,13,17,20,18,10,11,2,3][catalog.length-7],dye:i})
const startFish=catalog.length
species.forEach(([name],i)=>catalog.push({name,fish:i,w:fishWeave[i],group:'Salmonids'}))
const customID=catalog.push({name:'Custom Ink',w:0,group:'Custom'})-1
const ways=[
 ['Ocean to Spawning','Cool silver turns to breeding color.'],
 ['Raw Fiber','Warm linen, stone and unbleached wool.'],
 ['Dormant','A muted version of the played colors.'],
 ['Graphite','Near-neutral bands with a trace of pigment.'],
 ['Ghost Weave','Close to the surface, with darker markings.'],
 ['Embers','Muted threads with small, vivid points.'],
 ['Seasonal Color','Soft river greens turn to spawning colors.'],
 ['Dither'],['Trace'],['Carbon']
]
const skinMap=new Map()
const cssList=s=>s.split(' ').map(c=>'#'+c)
const inksByTone=[
 ['928372 bca580 625142 786756 b39f84 4c4136 39322b b09f85 9e8d75 736451 a79883 bdab90','a79b87 9a825e 756553 8b7d68 c7bda5 766a59 5f5346 937954 b6aa92 938368 ae9f82 886e4f'],
 ['737879 939b9c 4e5254 5d6364 888d8e 403f41 292b2d 8a9597 787f82 505556 878b90 828d90','939997 737a7b 555c5f 757b80 b7bbb7 474b51 41484d 747779 a4a8a9 64686b a1a5a5 71797a']
]
function rand(seed){let z=Math.imul(seed+0x17B77,0x45d9f3b);z=Math.imul(z^(z>>>16),0x45d9f3b);return ((z^(z>>>16))>>>0)/4294967296}
// A quiet, solid ink for each thread. Separate inks are computed once per theme.
// The cover sampler and the preset inks share five lightness roles in OKLCH.
// Keep printed panels and user-authored custom ink independent of the display.
const coverLevels=[[.51,.55,.38,.29,.64],[.56,.76,.84,.35,.69]]
const roles=[0,1,2,3,4,3,3,2,0,0,4,1]
function displayInk(color,i,d,meta){
 const [L,C,H]=polar(color),neutral=meta.group==='Neutrals'
 const role=roles[i],base=coverLevels[d][role]
 // Retain the values that distinguish adjacent stitches and natural markings.
 const weight=(meta.fish!=null||neutral)?.27:d?.19:.59
 const level=lerp(L,base,weight)
 const chroma=C<.023?C:min(.27,C*(i===1?1.45:d?1.02:1.15))
 return pigment(level,chroma,H)
}
const toneCache=new Map()
function rawInk(v,d){
 const p=catalog[v.p],id=p.fish
 if(id!=null){
  const pigments=cssList(species[id][d?2:3])
  if(d||v.i===2)return pigments
  return pigments.map((c,i)=>{const [l,s,h]=polar(c)
   return pigment(clamp(v.i===4?l*.85+.02:v.i===1?.14+l*.68:l*.92+.06,.18,.92),s*(v.i===4?1.3:v.i===1?.82:1.16),h+(v.i===5?7:0))})
 }
 if(p.group==='Neutrals')return cssList(d?p.d:p.l)
 if(v.p===customID)return cssList((v.custom||defaultCustom)[d?0:1])
 const row=v.p===6?['Artwork',...artInks]:dyes[p.dye]
 const pair=makePair(row)
 return d?pair[1][1]:reink(pair[0],v.i,p.dye===0)[1]
}
export function heldPalette(v){
 return v.styled?{...v,held:[palette(v,0),palette(v,1)]}:v
}
function palette(v,d,print=false){
 if(v.held&&!print)return v.held[d]
 const adaptive=!print&&v.p!==0&&v.p!==6&&v.p!==customID
 const key=[print,v.w===36,v.p,v.i,v.p===6?artKey:'',d,v.finish,v.method,v.presence,v.contrast,v.vivid,v.custom].join(':')
 if(toneCache.has(key))return toneCache.get(key)
 const meta=catalog[v.p],id=meta.fish,raw=rawInk(v,d)
 if(v.w===36&&id===4)raw[1]=d?'#ff6559':'#ba0928'
 if(v.w===36&&id===3)raw[1]=d?'#ffacd7':'#b40852'
 if(!d&&id!==4&&v.p!==customID){
  const [l,s,h]=polar(raw[1])
  if(l>.76)raw[1]=pigment(.748,s*1.15,h-6)
 }
 if(adaptive)for(let i=0;i<raw.length;i++)raw[i]=displayInk(raw[i],i,d,meta)
 const a=raw.length===12?raw:raw.concat([raw[3],mixRGB(raw[3],'#050811',.54),raw[2],raw[4],raw[0],raw[2],raw[2]])
 const paper=base[d],solid=v.p===0&&v.method===2
 const stock=a.map((c,i)=>{
  if(v.p===0){
   const z=lerp(d?26:244,rgb(c)[0],v.contrast/100)
   return hex([z,z,z])
  }
  if(!d&&v.p>5){
   const [l,s,h]=polar(c)
   // Light paper shows between the bars. Deepen the midtones while
   // retaining highlight separation and each palette's chroma.
   return pigment(clamp(((l-.55)*v.contrast/100+.55)-.086*Math.sin(l*PI),.14,.97),s*v.vivid/100,h)
  }
  if(v.vivid===100&&v.contrast===100)return c
  const [l,s,h]=polar(c)
  return pigment(clamp((l-.55)*v.contrast/100+.55,.15,1),s*v.vivid/100,h)
 })
 // Preserve the stock plate for Classic. Change value and chroma separately
 // in perceptual space so highlights stay distinct from the midtones.
 const on=v.p===0||v.finish==='Classic'||!v.finish?stock:stock.map((color,i)=>{
  const [l,c,h]=polar(color),sign=d?1:-1
  const edge=i===1||i===7||i===11
  const etch=v.finish==='Etch',over=v.finish==='Overprint'
  const L=.54+(l-.54)*(etch?1.23:over?1.1:.94)+sign*(edge?.038:over?.054:etch?.021:.032)
  return pigment(clamp(L,.115,.952),c*(etch?.76:over?1.105:1.025),h)
 })
 const graphite=cssList(inksByTone[1][d?0:1]),linen=cssList(inksByTone[0][d?0:1])
 const ocean=cssList(species[id]?.[4]||'7498af bce6e7 294965 496983 b6cbd0 335160 1d3446 8dd5ec 8eaeb7 496a7b 91b2bc 7bb7d2')
 const river=cssList(d?'668364 dbcb86 38574d 446745 abb887 3a5b49 1e392b f7de79 8e9461 588178 c0cb91 e7ebac':'68896d 9b682e 234633 4e7651 a7ad6e 335343 1a3927 895412 7b915c 546854 919e72 59754e')
 const playedDistance=abs(polar(on[1])[0]-(d?.207:.964))
 const tones=on.map(polar),primary=tones[0][1]>.025?tones[0]:tones.slice().sort((a,b)=>b[1]-a[1])[0]
 const angle=primary[2],foil=tones.find(t=>t[1]>.042&&Math.cos((t[2]-angle)*PI/180)<.35)?.[2]??angle
 const un=on.map((c,i)=>{
  const tip=i===7||i===11
  if(v.method>=7){
   const [l,c,h]=tones[i],trace=v.method===8,carbon=v.method===9
   const edge=tip||i===1||i===4
   const lift=trace?(edge?.50:.11+.21*(d?l:1-l)):carbon?.09+.39*(d?l:1-l):.08+.34*(d?l:1-l)
   // Light gaps between bars dilute the quiet ink. Increase separation from
   // paper without filling the gaps, changing bar width or moving the needle.
   const amount=adaptive&&!d?lift*1.12+(edge&&trace?0:.037):lift
   const L=(d?.207:.964)+(d?1:-1)*amount*v.presence/100
   const tint=adaptive&&!d?1.25:1
   return pigment(clamp(L,.16,.94),v.p<6?min(c,.008):carbon?.009:trace?(edge?.115:.048)*tint:min(.104*tint,c*.63*tint),trace?edge?foil:angle:carbon?angle:h)
  }
  let off=[ocean[i],linen[i],mixRGB(graphite[i],c,.52),mixRGB(graphite[i],c,.055),mixRGB(graphite[i],c,.16),tip?c:mixRGB(graphite[i],c,i===1?.39:.08),river[i]][v.method]
  if(!solid&&(v.method===2||v.method===5)){
   const [L,C,H]=polar(c),accent=v.method===5&&(tip||i===1||i===4)
   const lo=d?.28:adaptive?.366:.43,hi=d?.73:adaptive?.858:.91
   const target=lo+L*(hi-lo)+(accent?(d?.07:-.08):0)
   const amount=clamp(v.presence*.01,.35,1.15)
   return pigment(clamp(lerp(d?.207:.964,target,amount),.15,.95),C*(accent?.82:.52)*(adaptive&&!d?1.2:1),H)
  }
  if(v.method===0&&i===1)off=d?'#acdeee':'#35758b'
  if(solid)off=i===1?(d?'#959595':'#848484'):(d?'#616161':'#a1a1a1')
  const [l,s,h]=polar(off),paperL=d?.207:.964
  const strength=(solid?1:[.80,.73,.78,.77,.44,tip?.99:.62,.83][v.method]+(i===1?.10:i===6?.12:0))*v.presence/100
  // The quiet ribbon stays behind the played ink in perceptual lightness.
  // Bright ochres need less competition from the surrounding threads on paper.
  let target=clamp(paperL+(l-paperL)*strength,.13,.96)
  if(i===1){
   const limit=max(.062,min(playedDistance*.73,playedDistance-.062))
   target=paperL+(d?1:-1)*min(abs(target-paperL),limit*min(1.17,v.presence/100))
  }else if(!d&&playedDistance<.29&&i!==6&&!(v.method===5&&tip)){
   target=max(target,.964-(.21+playedDistance*.42)*v.presence/100)
  }
  if(solid){const z=rgb(off)[0],n=lerp(d?26:244,z,v.presence/100);return hex([n,n,n])}
  return pigment(target,s*min(1,strength*1.11),h)
 })
 const out=Array.from({length:25},(_,j)=>on.map((c,i)=>j===24?c:j===0?un[i]:mixRGB(un[i],c,smooth(j/24))))
 if(v.method===7){
  // The lattice stays attached to the bar index as the playhead moves.
  out[0].fleck=un.map((c,i)=>mixRGB(c,on[i],.49))
 }
 if(toneCache.size>275)toneCache.clear()
 toneCache.set(key,out);return out
}
const defaultCustom=['937a59 ffd26b 00ecc2 14585d f76135','735345 b35100 00865e 064144 e14f24']
const mod=(a,b)=>((a%b)+b)%b
const repeatSize=[24,24,32,24,32,20,32,16,32,28,32,24]
// Twelve grids woven in integer steps. The two halves share the center thread.
function stitch(w,x,y,lower,amt){
 const period=repeatSize[w-22],h=period/2
 const m=mod(x,period),f=abs(m-h),u=mod(x,h),b=abs(u-h/2)
 const cross=(a,z)=>min(mod(x-a,z),mod(a-x,z))
 const ry=abs(y-12),edge=y>=21,mid=y<=2
 let c=0
 switch(w){
 case 22:{ // Brown trout: concentric rings, alternating fire and dark centers
  const dx=cross(lower?0:12,24),dy=abs(y-12)
  const r=dx+dy,bead=12-dx+abs(y-11)
  c=y<4?3:y<7?8:0
  if(r<=10)c=2;if(r<=8)c=4;if(r<=6)c=10;if(r<=4)c=6;if(r<=2)c=2
  if(bead<=5)c=3;if(bead<=4)c=4;if(bead<=2)c=1
  if(dx===0&&dy===0)c=1
  if(edge)c=y===21?2:y===22?4:x%3?8:6
  if(mid)c=y===2?4:2
  if(amt&&mod(x,6)===0&&(y===5||y===18))c=6
  break}
 case 23:{ // Brook trout: branching meanders and blue ringed jewels
  c=2
  const k=mod(x+(lower?12:0),24),v=abs(k-12)
  const arc=floor(abs(mod(k,12)-6)*.7)
  if(mod(y+arc+(k>12?4:0),8)<2)c=4
  if((k===4||k===20)&&y>7&&y<15)c=4
  if((k===5||k===19)&&y>9&&y<15)c=2
  const jewel=v+abs(y-12)
  if(jewel<=8)c=5;if(jewel<=6)c=10;if(jewel<=4)c=6;if(jewel<=3)c=1
  if(12-v+ry<3)c=7
  if(y>20)c=y===21?4:y===22?5:10
  if(mid)c=y===2?6:8
  break}
 case 24:{ // Redband: three hot pigments bordered by quieter gold and olive
  const k=floor(b/2),d=abs(y-(14+k))
  c=lower?4:3
  if(y<9+k)c=lower?8:0
  if(y<6+k*.5)c=8
  if(y<5)c=10
  if(y<=2)c=1
  if(d<2)c=lower?0:2
  if(y>18)c=lower?8:2
  if(y===21)c=3
  if((mod(x,8)===0&&y>=20)||b+abs(y-12)<=2||8-b+abs(y-18)<2)c=6
  if(b+abs(y-10)===0)c=7
  break}
 case 25:{ // Rosettes
  const dx=cross(lower?0:12,24),dy=abs(y-12)
  c=dy>7?3:8
  if(dx+dy<=11)c=2
  if(dx+dy<=9)c=4
  if(max(dx,dy)<=7&&min(dx,dy)<=3)c=0
  if(dx+dy<=5)c=6
  if(dx+dy<=3)c=1
  if(dx+dy<=1)c=10
  if(12-dx+dy<4)c=6
  if(y<3||y>21)c=y===1||y===22?4:2
  break}
 case 26:{ // Parr marks
  const k=abs(mod(x+floor((y-12)/4)+(lower?6:0),16)-8)
  c=y<5?4:0
  if(k<7&&ry<11-k*.6)c=3
  if(k<5&&ry<10-k*.65)c=6
  if(k<4&&ry<9-k*.55)c=8
  if(k<2&&ry<8-k*.6)c=10
  if(k===0&&ry<5)c=1
  if(y===22||y===1)c=2
  break}
 case 27:{ // Cutthroat: angled red cuts across a broken twill
  const z=mod(x+(lower?-y:y)+floor(y/6)*3,20)
  c=z<8?2:z<13?3:0
  if(z<2||z===11)c=4
  if(z>13&&z<=18&&y>3&&y<20)c=z===14?6:1
  if(edge)c=y===21?5:x%4?3:2
  if(mid)c=y?2:4
  break}
 case 28:{ // Coho: broad stepped medallion chain
  const q=floor(f/2)*2,dist=q+floor(ry/2)*2
  c=3
  if(dist<14)c=2;if(dist<10)c=4;if(dist<8)c=5;if(dist<6)c=0;if(dist<4)c=1
  if(16-q+ry<6)c=8;if(16-q+ry<3)c=4
  if(y===1||y===22)c=4
  break}
 case 29:{ // Scale Mail
  const l=mod(y,10),dx=abs(mod(x+(floor(y/10)%2)*8,16)-8)
  const a=l+floor(.11*dx**2)
  c=y>13?0:8
  if(a<9)c=3;if(a<7)c=2;if(a<5)c=4;if(a<4)c=0;if(a<2)c=6
  if(y<3)c=1;if(edge)c=y===22?4:2
  break}
 case 30:{ // Riverstone: offset light diamonds
  c=y<7?0:y<17?3:2
  const q=abs(mod(x+(lower?8:0),32)-16)
  if(q+ry<=7)c=5;if(q+ry<=5)c=4;if(q+ry<=3)c=10
  if(16-q+abs(y-8)<4)c=1
  if(16-q+abs(y-17)<3)c=4
  if(abs(q-8)+abs(y-17)<=1)c=10
  if(y===22)c=8;if(y===2)c=5
  break}
 case 31:{ // Rainbow: double woven borders
  const z=abs(b-3)
  c=y<4?1:y<6?10:y<10?0:3
  if(y>=9&&y<=18)c=2
  if(abs(y-13)+b<7)c=0
  if(abs(y-13)+b<5)c=4
  if(abs(y-13)+b<3)c=6
  if(y===18||y===22)c=4
  if(y>=19&&y<22)c=x%4<2?3:6
  if(z<1&&y===8)c=6
  break}
 case 32:{ // Sockeye: olive steps on red
  const k=floor(f/3)*3
  c=y<5?8:0
  if(y>k+5)c=2
  if(y>k+7)c=4
  if(y>k+9)c=5
  if(y>k+12)c=9
  if(16-f+ry<4)c=3
  if(y===22)c=5
  if(y===1)c=1
  break}
 case 33:{
  const diag=mod(y+f,12)
  c=diag<2?2:diag<4?0:diag<6?4:diag<9?3:5
  if(y<4)c=y<2?1:10
  if(y>21)c=2
  if(f+ry<4)c=6
  break}
 }
 if(amt&&y>4&&y<20&&rand(x*133+floor(y/2)*239+w*173+(lower?888:0))<amt*.018)c=w===30||w===23?4:6
 return c
}
function packRow(row,dot){
 const bands=[]
 for(let i=0;i<row.length;){const j=i,c=row[i++];while(i<row.length&&row[i]===c)i++
 bands.push(j/row.length,i/row.length,c)}
 return {bands,dot}
}
function buildSkin(v,n,data=null){
 const w=v.w,key=[w,n,v.spots,v.density,v.scale,!!data,w>=22&&w<34&&data?data.id:0].join('/')
 if(skinMap.has(key))return skinMap.get(key)
 const ratio=100/v.density
 const rep=max(4,Math.round((n<125?7:11)*ratio))
 const rows=[]
 for(let j=0;j<n;j++){
  let pair
  if(w===35){
   const tip=clamp(.105*v.scale/100,.025,.35),bar={bands:[0,1-tip,0,1-tip,1,2],dot:-1}
   pair=[bar,bar]
  }else if(w===34){const bar={bands:[0,1,0],dot:-1};pair=[bar,bar]}
  else if(w<22){
   const orig=fabric(w,j,rep,n),bands=orig.bands.map((a,i)=>i%3===2?(a===5?12:a):clamp(.5+(a-.5)*v.scale/100))
   if(bands[0]>0)bands.unshift(0,bands[0],0)
   if(bands.at(-2)<1)bands.push(bands.at(-2),1,0)
   const q=rand(j*13+111)
   const cell={bands,dot:v.spots>100&&q<(v.spots-100)*.008?2:q<v.spots/100?orig.dot:-1};pair=[cell,cell]
  }else{
   // Cut the same woven grid against the envelope. A tall transient keeps its true peak.
   let scale=1
   if(data){
    let sum=0,k=0
    for(let i=max(0,j-6);i<=min(n-1,j+6);i++){sum+=data[i].amp;k++}
    scale=clamp(data[j].amp/max(.1,.98*sum/k),.45,1.35)
   }
   const count=clamp(Math.round(24*scale),10,32),x=floor(j/ratio)
   pair=[true,false].map(lower=>{
    const row=new Uint8Array(count)
    for(let r=0;r<count;r++)row[r]=stitch(w,x,clamp(Math.round(12+(r-12)*100/v.scale),0,23),lower,v.spots*.01)
    const tip=rand(j*17+w*29+(lower?4:21))<v.spots*.004?(lower?7:11):-1
    return packRow(row,tip)
   })
  }
  rows.push(pair)
 }
 if(skinMap.size>=40)skinMap.delete(skinMap.keys().next().value)
 skinMap.set(key,rows)
 return rows
}
function colorAt(inks,gap,dist,spread,offset=0){
 if(!spread)return inks[dist<=0?24:0]
 return inks[Math.round(24*clamp(.5-dist/(spread*gap)-offset))]
}
const sx=new Float32Array(11),sy=new Float32Array(11),angles=new Float32Array(4)
const sat=Math.tanh
const along=(arr,v)=>{const t=v*10,i=min(9,floor(t));return lerp(arr[i],arr[i+1],t-i)}
function thread(g,x,y,dir,A,bw,cloth,pal,back,rad,gap,extension,swing,curved,beads=pal,root=null){
 let X=x,Y=y
 sx[0]=X;sy[0]=Y
 // Subpixel bends can use an ordinary translated bar. Longer bends
 // need only the vertices that affect the silhouette at this scale.
 let stride=1
 if(root){
  const extent=max(abs(root.mid-root.dx),abs(root.tip-root.dx))*root.factor
  if(extent<.12){root=null;curved=false}
  else stride=extent<1.1?5:extent<8?2:1
 }
 if(root){
  for(let k=1;k<=10;k++){
   const u=k*.1,t=u*u*root.factor
   X=x+2*t*(1-t)*(root.mid-root.dx)+t*t*(root.tip-root.dx)
   Y=y+dir*u*A
   sx[k]=X;sy[k]=Y
  }
 }else if(curved){
  for(let k=1;k<=10;k++){
   const t=(k-.5)*.4,index=floor(t),u=t-index
   const theta=lerp(index?angles[index-1]:0,angles[index],u)
   X+=sin(theta)*A*.1;Y+=dir*cos(theta)*A*.1
   sx[k]=X;sy[k]=Y
  }
 }
 if(cloth===true){
  const p=g,h=bw*.5
  if(!curved){p.fillRect(x-h,dir<0?y-A:y,bw,A);return}
  p.beginPath();p.moveTo(x-dir*h,y)
  for(let i=stride;i<=10;i+=stride)p.lineTo(sx[i]-dir*h,sy[i])
  for(let i=10;i>=0;i-=stride)p.lineTo(sx[i]+dir*h,sy[i])
  p.closePath();p.fill();return
 }
 const bands=cloth.bands
 const end=cloth.dot
 for(let r=0;r<bands.length;r+=3){
  const a=bands[r],b=bands[r+1],ink=bands[r+2]
  g.fillStyle=ink===12?back:pal.fleck&&(pal.phase+r+(dir>0?2:0))%4===0?pal.fleck[ink]:pal[ink]
  if(!curved){g.fillRect(x-bw*.5,y+dir*a*A,bw,dir*((b-a)*A+(b===1?0:.45)));continue}
  const hi=min(1,b+.39/A),xa=along(sx,a),ya=along(sy,a),xb=along(sx,hi),yb=along(sy,hi)
  const half=bw*.5
  g.beginPath();g.moveTo(xa-half,ya)
  for(let k=(floor(a*10/stride)+1)*stride;k<hi*10;k+=stride)g.lineTo(sx[k]-half,sy[k])
  g.lineTo(xb-half,yb);g.lineTo(xb+half,yb)
  for(let k=(Math.ceil(hi*10/stride)-1)*stride;k>a*10;k-=stride)g.lineTo(sx[k]+half,sy[k])
  g.lineTo(xa+half,ya);g.closePath();g.fill()
 }
 if(end<0||!rad||A<rad*3)return
 const phi=root?0:curved?angles[3]*.78:0
 g.fillStyle=beads[end];g.beginPath()
 g.arc((curved?X:x)+sin(phi)*extension+swing,(curved?Y:y+dir*A)+dir*cos(phi)*extension,rad,0,tau);g.fill()
}
// Solid miniature prints need a wider middle register than sparse bars.
function proofColor(color,d){
 const [L,C,H]=polar(color)
 const level=L+(d?.12:.28)*Math.sin(L*PI)*(1-L*.56)
 return pigment(clamp(level,.12,.96),C<.02?C:min(.26,C*(d?1.02:1.16)),H)
}
function swatch(c,v,d){
 const W=c.w,H=c.h;if(!W||!H)return
 const g=c.ctx,thumb=c.preview===true,cw=c.width,ch=c.height
 const pal=palette(v,d,!thumb)[24]
 if(natural(v)){
  const art=getArt(v,0)
  if(art.naturalWidth){
   g.save();g.setTransform(1,0,0,1,0,0)
   if(thumb){
    // The native thumbnail has no paper showing through the grain.
    const finish={Glaze:[1.01,.96],Overprint:[1.09,1],Etch:[.81,1.12],Classic:[1,.94]}[v.finish]||[1,1]
    g.filter='saturate('+v.vivid*finish[0]+'%) contrast('+v.contrast*finish[1]+'%) brightness(1.085)'
   }
   else if(v.finish&&v.finish!=='Classic')g.filter=wildFilter(v,d)
   else if(v.vivid!==100||v.contrast!==100)g.filter='saturate('+v.vivid+'%) contrast('+v.contrast+'%)'
   const fit=max(cw/art.naturalWidth,ch/art.naturalHeight),pw=art.naturalWidth*fit,ph=art.naturalHeight*fit
   g.drawImage(art,(cw-pw)/2,(ch-ph)/2,pw,ph);g.restore()
  }
  return
 }
 const n=clamp(Math.round(W/2.65),64,200),strip=buildSkin(v,n),cy=floor(ch/2)
 const col=(thumb?pal.map(x=>proofColor(x,d)):pal).concat(base[d])
 const shades=col.map(c=>[mixRGB(c,'#0d0a0b',thumb?.086:.17),c,mixRGB(c,'#fff9e7',.12),mixRGB(c,'#070716',thumb?.15:.34)])
 g.save();g.setTransform(1,0,0,1,0,0)
 for(let i=0;i<n;i++){
  const x=Math.round(i*cw/n),w=Math.round((i+1)*cw/n)-x
  for(const sign of [1,-1]){
   const {bands}=strip[i][sign>0?0:1]
   for(let a=0;a<bands.length;a+=3){
    const t=sign>0?ch-cy:cy
    const y=cy+sign*Math.round(t*bands[a]),h=cy+sign*Math.round(t*bands[a+1])-y
    const ink=shades[bands[a+2]]
    g.fillStyle=ink[i%5===0?0:1];g.fillRect(x,y,w,h)
    if(w>=3){g.fillStyle=ink[3];g.fillRect(x,y,1,h)}
    if(w>=4){g.fillStyle=ink[2];g.fillRect(x+1,y,1,h)}
   }
  }
 }
 addFiber(g,cw,ch)
 g.restore()
}
function sheet(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// Fixed warp and weft. Every other stitch alternates the direction of its highlight.
const grain=sheet(192,192)
;(()=>{
 const g=grain.getContext('2d'),buf=g.createImageData(192,192)
 for(let j=0;j<192;j++)for(let i=0;i<192;i++){
  const a=(i+j*192)*4,x=i%4,y=j%4,flip=(floor(i/4)+floor(j/4))%2
  const step=flip?x:y,lay=flip?y:x
  const value=133+[0,35,15,-43][step]+[-7,5,4,-12][lay]+(rand(a)-.5)*39+20*(rand(floor(i/4)+floor(j/4)*53)-.5)
  buf.data[a]=buf.data[a+1]=buf.data[a+2]=value;buf.data[a+3]=255
 }
 g.putImageData(buf,0,0)
})()
function addFiber(g,w,h,mask=false){
 g.save();if(mask)g.globalAlpha=.16;else g.globalCompositeOperation='soft-light';g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);g.restore()
}
const natural=v=>v.w===36&&catalog[v.p]?.fish!=null
const paperCache=new Map()
function wildFilter(v,d){
 const finish={Glaze:[1.04,1.03,d?1.055:.939],Overprint:[1.12,1.1,d?1.04:.9],Etch:[.79,1.28,d?1.08:.908]}[v.finish]
 if(finish)return 'saturate('+v.vivid*finish[0]+'%) contrast('+v.contrast*finish[1]+'%) brightness('+finish[2]+')'
 const ink=d?1:({1:.95,2:1.13,4:1.18,5:1.09}[v.i]||1)
 return 'saturate('+v.vivid*ink+'%) contrast('+v.contrast*(d?1:ink)+'%) brightness('+(d?1.05:v.i===4?.82:v.i===1?.92:v.i===5?1:.93)+')'
}
// The active request always takes priority over warming the visible collection.
// Never queue intermediate slider values behind an in-flight job.
const inkKey=(v,d)=>[v.p,d,v.i,v.finish,v.method,v.contrast,v.vivid,v.presence].join(' ')
let worker,job,next
const queue=new Map(),failed=new Set()
function finishInk(key,pair){
 if(pair){
  if(paperCache.size>=10){
   const oldest=paperCache.keys().next().value
   for(const image of paperCache.get(oldest))image.close?.()
   paperCache.delete(oldest)
  }
  paperCache.set(key,pair)
 }else failed.add(key)
 job=null
 window.dispatchEvent(new CustomEvent('pigmentsready',{detail:{key}}))
 pump()
}
async function localInk(data){
 try{
  const src=getArt(data.v,2)
  await src.decode()
  finishInk(data.key,prepareInks(data,src,sheet))
 }catch{finishInk(data.key,null)}
}
function pump(){
 if(job)return
 const item=next||queue.values().next().value
 if(!item)return
 next=null
 const {key,v,d}=item
 queue.delete(key)
 if(paperCache.has(key)||failed.has(key))return pump()
 const off=palette(v,d)[0]
 job={key,v,d,filter:wildFilter(v,d),cuts:[6,5,3,0,4,7].map(k=>rgb(off[k])),url:artURL(v,2).href}
 if(worker===undefined){
  try{
   worker=new Worker(new URL('./pigment-worker.js',import.meta.url),{type:'module'})
   worker.onmessage=({data})=>data.pair?finishInk(data.key,data.pair):localInk(job)
   worker.onerror=e=>{e.preventDefault();worker.terminate();worker=null;if(job)localInk(job)}
  }catch{worker=null}
 }
 if(worker)worker.postMessage(job)
 else localInk(job)
}
export function warmInks(looks,d){
 queue.clear()
 for(const v of looks)if(natural(v)){
  const key=inkKey(v,d)
  if(job?.key!==key&&!paperCache.has(key))queue.set(key,{key,v,d})
 }
 pump()
}
export const matchesInk=(v,d,event)=>natural(v)&&inkKey(v,d)===event.key
// Keep the previous proof visible while the next skin is decoding.
export const proofReady=(v,d)=>!natural(v)||!!setPigments(v,d)||failed.has(inkKey(v,d))
function setPigments(v,d){
 const key=inkKey(v,d),found=paperCache.get(key)
 if(found)return found
 if(!failed.has(key)&&job?.key!==key){
  next={key,v,d}
  pump()
 }
 return null
}
// Skin uses the original pigments. Filter the continuous sheet once at display
// density, then fill the same bar silhouettes as the other themes. Sampling
// separate fractional crops for every bar causes a repeating dark seam.
const inkTiles=new WeakMap()
function skinBrush(g,images,H){
 const {a,d}=g.getTransform(),id=[a,d,H].join('/')
 const last=inkTiles.get(images)
 if(last?.id===id)return last.brush
 const brush=images.map(image=>{
  const span=image.width-48,scale=H*1.13/image.height
  const w=Math.max(1,Math.round(span*scale*a)),h=Math.max(1,Math.round(image.height*scale*d))
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,0,span,image.height,0,0,w,h)
  const pat=g.createPattern(canvas,'repeat-x')
  pat.setTransform(new DOMMatrix([1/a,0,0,1/d,0,Math.round((H*d-h)/2)/d]))
  return pat
 })
 brush.density=d;inkTiles.set(images,{id,brush});return brush
}
function strand(g,brush,H,X,x,A,bw,root,force){
 const left=x-bw/2,cy=H*.5,played=force??clamp(X-left,0,bw)
 function fill(ink,start,w){
  if(w<=0)return
  g.fillStyle=ink
  if(!root){g.fillRect(start,cy-A,w,2*A);return}
  // Transform the pigment with its stem. Each join lands on a device
  // scanline so adjacent sections share the same edge without alpha seams.
  const mid=(root.mid-root.dx)*root.factor,tip=(root.tip-root.dx)*root.factor
  const density=brush.density,base=start-root.dx
  const extent=Math.max(Math.abs(mid),Math.abs(tip))
  const count=extent<.06?1:Math.min(10,2+2*Math.ceil(Math.sqrt(extent/2)))
  g.save()
  let last=cy-A,x0=tip
  for(let j=1;j<=count;j++){
   const u=Math.abs(1-2*j/count),p=1-u
   const y=j===count?cy+A:Math.round((cy+Math.sign(2*j-count)*A*u*(1.16-.16*u))*density)/density
   if(y<=last||j<count&&y>=cy+A)continue
   const x1=2*p*u*mid+u*u*tip,lean=(x1-x0)/(y-last),tx=root.dx+x0-lean*last
   g.transform(1,0,lean,1,tx,0)
   g.fillRect(base,last,w,y-last)
   g.transform(1,0,-lean,1,-tx,0)
   last=y;x0=x1
  }
  g.restore()
 }
 fill(brush[1],left,played);fill(brush[0],left+played,bw-played)
}
const inkGradeNames={1:'Mineral',2:'Pigment',4:'Woven Ink',5:'Sunlit'}
const mainFish=[4,6,7,8,3,5,9,1,2,0,10,11].map(i=>startFish+i)
function look(p){
 const a=catalog[p]
 return {...init,styled:true,ribbon:true,p,w:a.w,method:8}
}
const restored=[
 ['High Desert',0,0],['River Glass',14,1],['Aurora',22,15],['Red Earth',3,3],
 ['Pacific Drift',18,5],['Canyon Echo',1,9],['Night Train',7,6],['Indigo Rain',26,2],
 ['Summer Storm',4,4],['Marigold',6,7],['White Sands',2,8],['Cobalt Tile',29,10],
 ['Afterglow',16,18],['Evergreen',13,17],['Album Thread',12,20]]
const byDye=id=>id===12?6:catalog.findIndex(a=>a.dye===id)
const picks=[
 {title:'Monochrome',p:0,w:34,method:2},
 {title:'Peak Light',p:byDye(0),w:35,method:2},
 ...[4,6,7].map(i=>({title:species[i][0],p:startFish+i,w:fishWeave[i],method:6})),
 ...restored.map(([title,id,w])=>({title,p:byDye(id),w,method:2}))
]


export const albumLook=()=>({...look(6),w:0,method:8})
export const highDesert=()=>({...look(byDye(0)),w:0})
export {palette,polar,init,catalog,mainFish,look,ways,places,weaves,picks,swatch,customID,defaultCustom,natural,inkGradeNames,Current}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const loaded=new Map()
const artURL=(v,i)=>new URL('../../assets/salmonids/'+catalog[v.p].fish+'-'+i+'.webp',import.meta.url)
function getArt(v,i){
 const key=catalog[v.p].fish+'-'+i
 if(!loaded.has(key)){
  const image=new Image()
  loaded.set(key,image)
  if(i===0)image.onload=()=>window.dispatchEvent(new CustomEvent('pigmentsready',{detail:{thumb:v.p}}))
  image.src=artURL(v,i)
 }
 return loaded.get(key)
}
let artKey=0,artInks=fallbackInk,proof,keyBefore,coverBefore,projectBefore
export function paletteSource(fn){proof=fn}
export function albumPalette(state,cover){
 const n=state.edition==null?undefined:state.settings.palette??state.edition,s=state.settings
 const custom=state.cover&&cover
 const key=JSON.stringify([state.artwork,state.name,state.artist,n,state.edition,state.albumCover,state.coverFrame,
  state.delivery?.profiles?.[state.albumCover]?.frame,state.delivery?.shared,s.fills,s.sleevePattern,s.design,
  s.artPaper,s.artInk,s.artAccent,s.surfaceInk,s.surfaceAlpha,s.visInk,s.visPaper,s.visAccent,s.bloomPaper,s.petalInk,s.orbitInk,s.plateX,s.plateY,s.motifScale,s.showMotif,s.showType,s.signal,s.carSize,s.skyOffset,s.amount,s.depth,s.speed,s.response,state.cues?.findLast(q=>q.frame<=(state.coverFrame||0))?.values])
 if(projectBefore===state&&custom===coverBefore&&key===keyBefore)return
 const picture=proof?.(state)||custom
 let set=[]
 if(picture){
  const g=sheet(64,64).getContext('2d')
  g.drawImage(picture,0,0,64,64)
  const data=g.getImageData(0,0,64,64).data,counts=new Map()
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<128)continue
   const c=hex([0,1,2].map(j=>(data[i+j]&240)+8))
   counts.set(c,(counts.get(c)||0)+1)
  }
  const tones=[...counts].map(([c,hits])=>{
   const [l,ch,h]=polar(c)
   return {c,ch,h,score:Math.sqrt(hits)*(.018+ch)**1.45*(l<.16||l>.94?.35:1)}
  }).sort((a,b)=>b.score-a.score)
  // Preserve small accents. Repeated shades of paper shouldn't occupy every ink.
  const chosen=[]
  for(const a of tones){
   if(chosen.some(b=>Math.cos((a.h-b.h)*Math.PI/180)>.81||a.ch<.032&&b.ch<.032))continue
   chosen.push(a);if(chosen.length===4)break
  }
  set=chosen.map(a=>a.c)
 }
 if(!set.length)set=Number.isInteger(n)?colors(n):['#dfa321','#028ec0','#ec4b25','#624534']
 projectBefore=state;keyBefore=key;coverBefore=custom;artKey++
 artInks=[false,true].map(light=>[0,0,1,2,3].map((k,i)=>{
  const [,c,h]=polar(set[k%set.length])
  return pigment(coverLevels[light?0:1][i],c<.023?c:min(.27,c*(i===1?1.45:1)),h).slice(1)
 }).join(' '))
 toneCache.clear()
 return true
}
export const limits={presence:[35,130],spreadBars:[0,14],contrast:[65,140],vivid:[0,155],scale:[55,175],density:[60,150],spots:[0,175],amount:[0,100],power:[0,180],rStrength:[0,60],delay:[0,350]}
export function normalize(src){
 const v={...init}
 if(!src||typeof src!=='object')return v
 for(const [k,values] of Object.entries({s:[0,1,8,10],layer:[0,1,2],m:[0,5],r:[2,11],i:[1,2,4,5],material:[0,1]}))if(values.includes(src[k]))v[k]=src[k]
 for(const [k,pool] of Object.entries({p:catalog,w:weaves,method:ways}))if(Number.isInteger(src[k])&&pool[src[k]])v[k]=src[k]
 for(const k of ['ribbon','captions'])if(typeof src[k]==='boolean')v[k]=src[k]
 for(const [k,[lo,hi]] of Object.entries(limits))if(Number.isFinite(src[k]))v[k]=clamp(src[k],lo,hi)
 if(Array.isArray(src.custom)&&src.custom.length===2&&src.custom.every(x=>typeof x==='string'&&/^([0-9a-f]{6} ){4}[0-9a-f]{6}$/i.test(x)))v.custom=src.custom.slice()
 if(v.w===36&&!natural(v))v.w=catalog[v.p].w
 Object.assign(v,readMotion(src))
 // Beta 44 wrote the same neutral style for an untouched timeline and a reset.
 v.styled=src.styled===true||v.p!==0||v.w!==34||v.method!==2||v.contrast!==100||v.presence!==100
 if(!v.styled)return {...init}
 if(['Glaze','Classic','Overprint','Etch'].includes(src.finish))v.finish=src.finish
 if(![2,5,7,8,9].includes(v.method))v.method=8
 return v
}
let generation=0
function envelope(clock,state,n,mode,withLyrics){
 const studio=mode>=0,peaks=clock.peaks,features=clock.features,words=[]
 if(withLyrics)for(const l of state.lines||[]){
  if(!l.text?.trim()||l.end<=l.frame||!state.settings.lyricMode)continue
  const starts=wordStarts(l),parts=l.text.trim().split(/\s+/),span=l.end-l.frame
  starts.forEach((s,i)=>words.push({l:(l.frame+s*span)/clock.frames,r:(l.frame+(starts[i+1]??1)*span)/clock.frames,sz:min(12,(parts[i]?.length||0)+1.3)}))
 }
 let index=0
 const data=Array.from({length:n},(_,j)=>{
  const x=(j+.5)/n
  while(index<words.length&&words[index].r<=x)index++
  const word=words[index]?.l<=x?words[index]:null
  const size=studio&&features?features.N:peaks.length
  const first=floor(j*size/n),end=Math.ceil((j+1)*size/n)
  let peak=0,sum=0,z=0
  for(let i=first;i<end;i++){
   if(studio&&features){peak=max(peak,features.levels[i*5]);sum+=features.levels[i*5+1]}
   else peak=max(peak,peaks[i])
  }
  if(word){const t=clamp((x-word.l)/max(1e-7,word.r-word.l));z=.296*sin(PI*t)**.97*(.32+.064*word.sz)*(.64+.36*cos(33*t))}
  return {x,amp:studio?.96*min(.95,peak**.78):.94*peak,rms:mode===1?.96*min(.95,1.3*sum/max(1,end-first)):0,z,word,r:0}
 })
 for(let j=0;j<n;j++){
  const a=data[j]
  if(a.word)a.r=min(a.amp*.8,((data[j-1]?.z||0)+a.z*2+(data[j+1]?.z||0))*.265)
 }
 return Object.assign(data,{id:++generation,hasWords:!!words.length,rx:new Float32Array(n),ry:new Float32Array(n),rib:new Float32Array(n)})
}
export function createBand(){
 let surface=null,field=null,lyricsOn,features,dimensions='',lastTheme=-1,art
 const legacy=()=>surface||=new Current()
 let wake=null,simClock=0,acc=0,lastTouch=-10,lastX=0,velocity=0,source,style,lines,data,mode,painted=-1
 function reset(){field=null;style=null;wake=null;source=null;data=null;surface?.reset();lastTouch=-10;simClock=0;acc=0;painted=-1}
 function step(t,v){
  acc+=clamp(t-simClock,0,.09);simClock=t
  while(acc>=dtSim){surface.step(v);acc-=dtSim}
 }
 function touch(x,kind=0){
  if(!style?.styled||reduced.matches)return
  const t=performance.now()*.001,dt=max(.001,t-lastTouch)
  if(!style.s){field?.touch(x,kind,t);return}
  if(kind===1){velocity=0;lastX=x}
  else if(!kind)velocity=lerp(velocity,clamp((x-lastX)/dt,-4,4),1-exp(-dt*80))
  step(t,style);surface.touch(lastX,x,velocity,kind,style)
  lastTouch=t;lastX=x
 }
 function render(g,W,H,clock,state,v,theme,color,reveal=1,variant=-1,inner=null,section=null,force=false,playTime=clock.time){
  const studio=variant>=0,n=studio?Math.ceil(W/(variant?2:3)):max(1,Math.round(W/2.6)),bw=studio?(variant?1.25:2.25):1.6
  if(!W||!H)return
  if(!clock.peaks?.length){
   if(source||force)g.clearRect(0,0,W,H)
   if(source)reset()
   return
  }
  const t=performance.now()*.001,pos=clamp(playTime/clock.duration)
  const active=v.styled
  const timed=!!(active&&v.ribbon&&state.settings.lyricMode)
  if(source!==clock.peaks||!data||data.length!==n||mode!==variant||timed&&lines!==state.lines||lyricsOn!==timed||features!==clock.features){
   const changed=source!==clock.peaks
   if(changed)reset()
   data=envelope(clock,state,n,variant,timed);lines=state.lines;source=clock.peaks;mode=variant
   features=clock.features;lyricsOn=timed
   field=null;surface?.reset();style=null;force=true
  }
  const size=W+':'+H
  if(lastTheme!==theme||size!==dimensions||v.p===6&&art!==artKey)force=true
  lastTheme=theme;art=artKey
  if(style!==v||size!==dimensions){
   dimensions=size;field=null;surface?.reset();lastTouch=-10;wake=null
   if(active&&v.s)legacy().setSong(data.map(a=>a.amp),false)
   if(active&&!v.s)field=resinField(data,W,H,clock,v)
  }
  // Neutral bars have no interactive displacement. Only the needle responds.
  if(!active){
   if(!force&&style===v&&painted>=0)return
   style=v;painted=0
   const pitch=W/n,cy=H*.5
   // Keep numeric screen reveals and static Studio renders on their original path.
   if(typeof reveal==='object'){
    g.clearRect(0,0,W,H)
    g.fillStyle=g.strokeStyle=color;g.lineWidth=bw;g.beginPath()
    for(let j=0;j<n;j++){
     const a=data[j],q=reveal.bar(j,n,a.amp)
     if(!q){const half=max(.55,a.amp*cy);g.fillRect(j*pitch,cy-half,bw,2*half);continue}
     const h=min(cy-1,max(.55,a.amp*cy)*(q.y??1)),x=j*pitch+bw/2
     if(h<.025)continue
     if(abs(q.tip-q.dx)>.07){
      g.moveTo(x+q.tip,cy-h)
      g.quadraticCurveTo(x+q.mid,cy-h*.58,x+q.dx,cy)
      g.quadraticCurveTo(x+q.mid,cy+h*.58,x+q.tip,cy+h)
     }else g.fillRect(x-bw/2+q.dx,cy-h,bw,h*2)
    }
    g.stroke();return
   }
   g.clearRect(0,0,W,H)
   for(let j=0;j<n;j++){
    const a=data[j],h=max(studio?.5:.55,a.amp*cy)
    g.fillStyle=color;g.fillRect(j*pitch,cy-h,bw,2*h)
    if(a.rms){g.fillStyle=inner;g.fillRect(j*pitch,cy-a.rms*cy,bw,2*a.rms*cy)}
   }
   return
  }
  // Leave the last complete frame in place while a new pattern decodes.
  const waiting=natural(v)&&!setPigments(v,theme)&&!failed.has(inkKey(v,theme))
  if(waiting&&painted>=0&&!force)return
  const classic=v.p===0&&v.w===34&&v.method===2&&v.presence===100&&v.contrast===100
  const cursor=classic&&(!data.hasWords||!v.ribbon)?0:floor(pos*W)
  let a=section?.[0]||0,b=section?.[1]||W
  const anim=field?field.active:surface.warm||v.m&&t-lastTouch<5.1
  const patch=!force&&style===v&&painted>=0
  if(patch&&!anim&&!wake&&cursor===painted)return
  if(field){if(anim)field.advance(t)}else step(t,v)
  const previous=wake
  wake=null
  // Scan the small simulation grid, not the thousands of visible stitches.
  // Include the old footprint so that settled stems leave no pixels behind.
  if(field){wake=field.bounds}
  else if(anim){
   let lo=N,hi=0
   if(surface.warm){
    const stem=surface.lines[v.s],cord=surface.cords[5]
    const lag=(surface.head+delayFrames-Math.round(v.delay*.001*stepHz))%delayFrames
    for(let j=0;j<=N;j++){
     const drift=abs(surface.h[j])+abs(surface.flow[j])+abs(stem.bead[j])+
      abs(stem.a[0][j])+abs(stem.a[1][j])+abs(stem.a[2][j])+abs(stem.a[3][j])+
      abs(cord.x[j])+abs(cord.hx[lag][j])+abs(cord.hy[lag][j])+abs(stem.history[lag][j])+abs(stem.trail[lag][j])
     if(drift>.0003){lo=min(lo,j);hi=j}
    }
   }
   if(v.m&&t-lastTouch<5.1){
    const reach=Math.sqrt(max(0,8-(t-lastTouch)*.8))/14
    lo=min(lo,(lastX-reach)*N);hi=max(hi,(lastX+reach)*N)
   }
   if(hi>=lo)wake=[lo*W/N,hi*W/N]
  }
  if(patch){
   const pad=(v.spreadBars+3)*W/n+3,r=g.getTransform().a
   let start=cursor===painted?W:min(painted,cursor)-pad,end=cursor===painted?0:max(painted,cursor)+pad
   const margin=field?max(v.pull*2,v.resinPull,H*.56)+8:H*.56+W*5/N+4
   for(const box of [previous,wake])if(box){start=min(start,box[0]-margin);end=max(end,box[1]+margin)}
   a=max(a,floor(start*r)/r)
   b=min(b,Math.ceil(end*r)/r)
  }
  painted=waiting?-1:cursor;style=v
  if(b<=a)return
  g.save();g.beginPath();g.rect(a,0,b-a,H);g.clip();g.clearRect(a,0,b-a,H)
  const overlap=anim?Math.ceil((field?max(v.pull*2,v.resinPull,H*.56):H*.56+5*W/N)*n/W)+5:12
  paint(g,W,H,data,v,theme,pos,bw,color,inner,reveal,studio,max(0,floor(a*n/W)-overlap),min(n,Math.ceil(b*n/W)+overlap))
  if(v.material&&v.w!==34){g.globalCompositeOperation='source-atop';addFiber(g,W,H,true)}
  g.restore()
 }

function paint(g,W,H,data,v,d,pos,bw,color,back,reveal=1,studio=false,first=0,last=data.length){
 const n=data.length,gap=W/n,cy=H*.5,stamp=performance.now()*.001
 const plain=v.p===0&&v.w===34&&v.method===2&&v.presence===100&&v.contrast===100
 const X=W*pos
 const bypass=reduced.matches,unit=clamp(H/88,.8,2)
 const bars=natural(v)
 const images=bars&&setPigments(v,d),skins=images&&skinBrush(g,images,H)
 if(bars&&!skins)g.fillStyle=palette(v,d)[0][0]
 let inks=palette(v,d)
 const skin=bars?null:buildSkin(v,n,data)
 if(document.documentElement.classList.contains('toning')){
  const t=parseFloat(document.documentElement.style.getPropertyValue('--night'))/100
  const light=palette(v,0),dark=palette(v,1)
  if(t>0&&t<1)inks=light.map((row,i)=>row.map((c,k)=>mixRGB(c,dark[i][k],t)))
 }
 const sea=surface,stem=sea?.lines[v.s]
 const wet=!field&&sea?.warm&&!bypass&&v.power>0
 const idle=bypass?0:v.m,amt=v.amount*.01
 const R=v.w===34?0:min(gap*.45,unit*1.08*v.points/100)
 const extra=plain?0:unit*3.2
 const idx=field?0:(stem.trail.length+sea.head-Math.round(v.delay*.001*stepHz))%stem.trail.length
 const pressure=stem?.history[idx]
 const cord=!field&&v.r>=6?sea.cords[v.r-6]:null
 const late=cord?cord.p[8]:0
 const gain=v.rStrength*.01
 const wave=v.ripple*.01
 const {rx,ry,rib}=data
 const begin=first,finish=last
 const idlePhase=idle===5&&lastTouch>0?Math.max(0,stamp-lastTouch):1e3
 const damp=idlePhase<5?exp(-idlePhase*.8):0
 for(let j=begin;j<finish;j++){
  const a=data[j],spring=typeof reveal==='object'?reveal.bar(j,n,a.amp):null
  const joint=spring||field?.nodes[j],origin=j*gap+bw/2,x=origin+(joint?.dx||0)
  if(field&&!joint&&!a.amp){rib[j]=0;continue}

  const node=a.x*N,k=floor(node),t=node-k,noise=detailSeed[k]
  const dist=pos<=0?Infinity:pos>=1?-Infinity:x-X
  let reach=0,sway=0,bob=0,rb=0,swing=0
  if(idle===5&&damp){const local=gauss((a.x-lastX)*14);bob=amt*unit*7*damp*local*sin(8*idlePhase*v.tempo*.01+noise);sway=amt*.15*damp*local*cos(6*idlePhase+a.x*36)}
  let ink=colorAt(inks,gap,dist,v.spreadBars),w=0
  if(ink.fleck)ink.phase=j
  const show=spring?spring.y:reveal>=1?1:smooth((1.48*reveal-j/n)/(.42+.044*sin(j*1.78)))
  if(spring?show<=.008:show===0){rib[j]=0;continue}
  const A0=max(studio?.5:.55,a.amp*cy)*show
  if(wet){
   w=sat(atNode(sea.h,k,t))
   const extension=materials[v.s][6]
   reach+=(v.s===10?-w*.67-.25*abs(sat(atNode(sea.flow,k,t))):w*.23)*extension
   swing=atNode(stem.bead,k,t)-atNode(stem.a[3],k,t)
   bob+=sat(swing)*unit*1.5*v.buoy*.01

  }
  let shift=0,offset=0,puff=0
  if(wet&&cord){
   const fast=atNode(cord.x,k,t),slow=atNode(cord.hx[idx],k,t)
   const press=atNode(pressure,k,t),tight=.5*(cord.x[max(0,k-1)]-cord.x[min(N,k+1)])
   const pull=lerp(fast,slow,late)*1.35,flow=atNode(cord.hy[idx],k,t)+.32*press
   const displacement=3.65*sat(gain*pull*2.48)
   shift=displacement*W/N
   offset=cy*.175*sat(flow*wave*gain*cord.p[7]*3.4)
   rb+=gain*(.49*sat(tight)-.38*abs(sat(pull))+.12*sat(flow))
  }
  if(wet&&v.r===2&&a.r){
   const lag=sat(atNode(stem.trail[idx],k,t))
   shift=gap*1.55*sat(lag*2.5*gain*2.3);offset=.17*lag*cy*gain*.33;rb-=abs(lag)*.8*gain
  }
  rx[j]=origin+(joint?.rx??shift);ry[j]=cy+(joint?.ry??offset)
  if(!field&&(cord||v.r===2)&&j>begin)rx[j]=max(rx[j-1]+gap*.31,rx[j])
  const amplitude=A0*(1+reach)+w*cy*.047
  // A stitch tip is part of the envelope. Keep it inside the same
  // vertical extent as the neutral stem or continuous Skin pigment.
  const A=plain&&!wet?A0:clamp(amplitude,min(.55,A0),max(2,cy-1))
  rib[j]=a.r&&(!field||joint)?max(.48,min(A0*.95,a.r*cy*(spring?spring.r:1+rb))):0
  const root=joint&&abs(joint.dx)+abs(joint.tip)+abs(joint.mid)>.01?joint:null
  if(root&&!spring)root.factor=lerp((A/(H*.42))**2,.5+.5*root.size,v.influence*.01)
  if(skins){
   strand(g,skins,H,X,x,A,bw,root,pos<=0?0:pos>=1?bw:null)
   continue
  }
  if(plain&&!wet&&!sway&&!root){
   g.fillStyle=color;g.fillRect(j*gap,cy-A,bw,2*A)
   if(a.rms){g.fillStyle=back;g.fillRect(j*gap,cy-a.rms*cy,bw,2*a.rms*cy)}
   continue
  }
  let rmsBar
  if(plain&&!a.rms)ink=[color]
  else if(plain){const ratio=min(1,a.rms/max(a.amp,.001));ink=[color,back];const bar={bands:[0,ratio,1,ratio,1,0],dot:-1};rmsBar=bar}
  const beads=colorAt(inks,gap,dist,v.spreadBars,-.13)
  const factor=clamp(.14+.97*a.amp,.19,.95)
  let curved=!!root
  if(wet||sway){
   for(let m=0;m<4;m++){
    let bend=wet?atNode(stem.a[m],k,t):0
    const lean=1.29*sat((bend+sway*(m+1)*.42)*factor*1.56)
    angles[m]=lean
    if(abs(lean)*A>.19)curved=true
   }
  }
  const radius=max(R*1.48,extra+bob)
  const radial=radius+R
  const stemHeight=max(0,A-radial)
  const side=unit*sat(swing)*v.buoy*.022
  const cell0=bars||rmsBar||skin[j][0]
  thread(g,x,cy,1,cell0.dot>=0&&stemHeight>=3*R?stemHeight:A,bw,cell0,ink,base[d],stemHeight>=3*R?R:0,gap,radius,side,curved,beads,root)

  
  if(v.s===8&&curved)for(let u=0;u<4;u++)angles[u]*=-.9
  const cell1=bars||rmsBar||skin[j][1]
  thread(g,x,cy,-1,cell1.dot>=0&&stemHeight>=3*R?stemHeight:A,bw,cell1,ink,base[d],stemHeight>=3*R?R:0,gap,radius,v.s===8?-side:side,curved,beads,root)
 }

 if(!v.ribbon||!data.hasWords)return
 // The closed, solid lyric edge is continuous. Only the playhead partitions its fill.
 g.beginPath()
 for(let j=begin;j<finish;j++){
  if(!rib[j])continue
  const l=j;while(j+1<finish&&rib[j+1])j++
  g.moveTo(rx[l]-gap*.7,ry[l])
  for(let k=l;k<=j;k++)g.lineTo(rx[k],ry[k]-rib[k])
  g.lineTo(rx[j]+gap*.7,ry[j])
  for(let k=j;k>=l;k--)g.lineTo(rx[k],ry[k]+rib[k])
  g.closePath()
 }
 const xx=clamp(X,0,W)
 const sweep=v.spreadBars*gap
 if(!sweep||pos<=0||pos>=1){
  if(pos<=0||pos>=1)g.fillStyle=inks[pos<=0?0:24][1]
  else{
   const grad=g.createLinearGradient(0,0,W,0)
   grad.addColorStop(xx/W,inks[24][1]);grad.addColorStop(xx/W,inks[0][1])
   g.fillStyle=grad
  }
 }else{
  const grad=g.createLinearGradient(X-.66*sweep,0,X+.34*sweep,0)
  for(let z=0;z<=24;z+=4)grad.addColorStop(z/24,inks[24-z][1])
  g.fillStyle=grad
 }
 g.fill()
}

 return {render,touch,reset,invalidate(){lines=null},busy:()=>field?field.active:!!surface?.warm||!!style?.m&&performance.now()*.001-lastTouch<5.12}
}

// Optional printed panels use project-owned swatches. Studio preferences never
// recolor an export. Build the print once and animate its framing in album time.
const plates=new Map()
export async function preparePrint(raw){
 if(!raw)return
 const v=normalize(raw)
 if(natural(v))await getArt(v,1).decode()
}
export function printPattern(g,raw,phase,amount){
 const v=normalize(raw),key=JSON.stringify(v)
 if(v.p===6||v.w===34)return false
 let plate=plates.get(key)
 if(!plate){
  if(natural(v)){
   const image=getArt(v,1)
   if(!image.naturalWidth)return false
   plate=image
  }else{
   plate=sheet(2304,2304)
   const ctx=plate.getContext('2d')
   swatch({ctx,w:520,h:520,width:2304,height:2304},v,1)
  }
  if(plates.size>=4)plates.delete(plates.keys().next().value)
  plates.set(key,plate)
 }
 const x=24*cos(phase)*amount,y=35*sin(phase)*amount
 const side=max(896,896*plate.width/plate.height),height=side*plate.height/plate.width
 g.save();g.beginPath();g.rect(-413,-320,826,640);g.clip()
 g.drawImage(plate,-side/2+x,-height/2+y,side,height)
 g.restore()
 return true
}
