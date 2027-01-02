import {collection,drawPrint,preparePress} from './press.js'
import {artworkType} from './type-ink.js'
import {jacket,direction,designs} from './prints.js'
const names=['Phase Studies','Still Water','Relay','Soft Static','After Hours','Mirage','Fold','Vesper','Pollen','Northline','Transit','Ochre','Tides','Parallax','Chroma','Carrier','Eclipse','Solstice','Signal','Helix','Low Light','Westward','Halftone','Between','Contour','Gather','Evening','In Transit','Undertow','Fieldwork']
const inks=['f45223 191a19 fdeabd','b2ccce 13375e e5512c','dedaca 181c1c 20539f','e99eba 51203c f6eed6','252426 eee6ca e55632','f3ce62 24261b b74223','c43f24 fbe9bf 222222','43345b edb29e fa6239','d2dc82 223922 ff7442','173998 f6efce 79bebc','1c6758 f1da98 f0472b','ba892e 291e23 f3d399']
// Editable editions use the same vector plates at proof, playback and print sizes.
const artists=['Offset Service','Lake Rooms','Blue Station','Eden Street','Colfax Trio','The Far Side','Hinge','June Atlas','Wild Orbits','Redwood Express','Margin','Tin Roof','Swell','Subframe','Teo Silva','Breakwater','Thorn Quartet','Alba','Lark Radio','System Ten','Winter Relay','Prairie Lines','Milk Glass','Distances','Outcrop','The Small Hours','Flor Azul','Exit 77','Basalt Choir','Branch Library']
const writing={
 0:'Vacancy in the daytime / A key with a number / All the way from Reno / We never turned it over',
 2:'They drain it in September / We walk the tiled floor / You stand in the deep end / Tall as me once more',
 3:'The chain was on the inside / The clock was running slow / A cup was on the table / Still warm when I let go',
 5:'A bruise beneath the skin / September in the cellar / A ladder at the window / The bees keep coming in',
 8:'A shoe upon the floorboard / A needle in the red / I heard my mother laughing / Before the band came in',
 9:'Two birds in the shallows / One leg in the glass / A single breath between us / The reeds begin to part',
 11:'I wrote the house number / And left off the street / If this ever finds you / The postage is on me',
 12:'One fork for a person / Two bowls for the rain / My name in the plaster / Your chair on the train',
 14:'Through the blue / A thread of yellow / Spread the morning / Thin as you can',
 18:'Cut stems in the hallway / The water has turned / A picture of summer / With all the edges burned',
 21:'The factory breathes / In the middle of the night / A room full of lungs / With nobody inside',
 22:'Hold the slide steady / Bring down the light / An entire ocean / In a pinprick of white',
 25:'Parking lot palm trees / A calendar in June / All the office windows / Return the same blue',
 26:'We leaned on the aerial / Your face came through / Snow on the carpet / A room full of blue'
}
const extra=['ece1cf 942722 18445d','242533 cabff4 ef6231','ffc1aa 383d85 04a68c','e9dbcc 1a2724 ed4032','1a1919 e4dbc7 f8b567','ffebba d94b34 11615e','133832 d3e9be f06843','cededc 244b84 d44b31','131826 758194 fbd1a1','e79752 622b40 ffcf8e','e1d7c7 182527 88a69b','efe0cd 132540 ba4431','302d25 f0e1be 97b896','b9ce9c 264738 db5831','113865 f3b4ac f6c956','f15729 201f22 fbf1e0','292538 e5d8ca ab7bd2','ece4ce 365239 f8572c']
const palettes=inks.concat(extra,collection.map(a=>a.colors))
export const colors=i=>palettes[i].split(' ').map(v=>'#'+v)
export const editionId=i=>i>=30?collection[i-30]?.id:i===28?'edition-28-undertow':'edition-'+i
export const isEdition=id=>collection.some(item=>item.id===id)
export const defaultsFor=i=>({design:direction[i]||0,response:38,depth:55,plateX:0,plateY:0,motifScale:100,speed:i%3===0?2:1,amount:i<30?60:([0,5,8,13,23,28].includes(i-30)?22:68),palette:i,showType:1,showMotif:1})
export function editions(){
 return collection.map((a,i)=>({...a,recording:i,name:a.title,song:a.title,example:true,frames:24*(i?36+i*7%16:44),lines:writing[i]?.split(' / ')||[],prepare:()=>preparePress(a.edition),proof:side=>print(a.edition,side)}))
}
export function print(i,side,s=defaultsFor(i),phase=0,title=names[i]??collection[i-30]?.title,artist=artists[i]??collection[i-30]?.by){
 const c=document.createElement('canvas');c.width=c.height=side
 const g=c.getContext('2d');g.scale(side/1000,side/1000);plate(g,i,s,phase,title,artist);return c
}
let renderPattern
export function installPattern(fn){renderPattern=fn}
export function editionPalette(i,s){
 const [paper,ink,accent]=s.design===17&&(s.palette??i)===28?['#09222a','#f1e7ce','#ff4f29']:colors(s.palette??i)
 return [s.artPaper,s.artInk,s.artAccent].map((n,j)=>n>=0?'#'+n.toString(16).padStart(6,'0'):[paper,ink,accent][j])
}
export function plate(g,i,s,phase,title,artist=artists[i],energy=0){
 const [paper,ink,accent]=editionPalette(i,s)
 if(collection[i-30]&&!s.design&&!s.sleevePattern){
  const a=collection[i-30]
  return drawPrint(g,i,s,phase,title||a.title,artist??a.by,energy,[paper,ink,accent])
 }
 const {sin,cos,PI}=Math,tau=2*PI,t=tau*phase*s.speed,wave=sin(t)*s.amount/100
 const disk=(x,y,r,c=ink)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 const rect=(x,y,w,h,c=ink)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const stroke=(w=4,c=ink)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const ellipse=(x,y,a,b,angle=0)=>{g.beginPath();g.ellipse(x,y,a,b,angle,0,tau)}
 const path=(x,y)=>{g.beginPath();g.moveTo(x,y)}
 const polygon=(c,...points)=>{path(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=c;g.fill()}
 const text=(word,x,y,font,width,c=ink,align='left')=>{
  g.fillStyle=c;g.font=font;g.textAlign=align;artworkType(g,s,word,x,y,width)
 }
 rect(-6000,-6000,13000,13000,paper)
 if(s.design&&designs[s.design]&&!s.sleevePattern){
  jacket(g,s,t%tau,title||names[i]||'',artist??artists[i]??'',[paper,ink,accent],energy)
  return
 }
 const tag=String(i+1).padStart(2,'0')
 g.save()
 const fit=(i===15?.81:i===11?.89:[10,13,23,28].includes(i)?.83:i===0?.94:i%4===2?.91:.965)*s.motifScale/100
 g.translate((i%4===2?471:500)+s.plateX,(i===11?500:i%4===3?457:531)+s.plateY)
 g.scale(fit,fit)
 if(s.showMotif&&!(s.sleevePattern&&renderPattern?.(g,s.sleevePattern,t,s.amount/100)))switch(i){
 case 0:
  for(let k=0;k<35;k++){ellipse(-60+k*5,0,366-k*9,363-k*2,.32+.34*wave);stroke(6)}
  disk(149,-102+30*wave,69,accent);break
 case 1:case 12:case 26:{
  const horizon=i===26?-25:-70
  disk(50,horizon-42+wave*24,135,accent)
  for(let k=0;k<48;k++){
   const y=horizon+8*k,r=(16+k*.7)*sin(k*.57+wave*5)
   path(-410,y);g.bezierCurveTo(-140,y+r,170,y-r,410,y);stroke(3+k*.074)
   if(k<24)rect(-65+k*4+r,y,205-7*k,6,accent)
  }
  if(i===26){polygon(paper,[-144,-60],[-33,-60],[-88,-32]);polygon(ink,[-86,-65],[-86,-193],[-147,-65])}
  if(i===12){for(let j=0;j<7;j++){path(-420,-274+j*14);g.quadraticCurveTo(0,-185+j*14,420,-353+j*14);stroke(5)}}break}
 case 2:
  g.rotate(wave*.36)
  for(let k=0;k<34;k++){g.rotate(tau/34);rect(77,-12,290,26,k===12?accent:ink)}
  break
 case 18:{
  // Connected aerial and travelling radio waves.
  const d=284+27*wave
  for(let k=1;k<=7;k++){
   g.beginPath();g.arc(-240,0,k*49+d-284,-1.16,1.16);stroke(17)
   g.beginPath();g.arc(240,0,k*49+284-d,PI-1.16,PI+1.16);stroke(8,accent)
  }
  disk(-240,0,35,accent);disk(240,0,35);break}
 case 3:case 22:
  for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++)
   disk(x*66,y*61,i===3?16+14*sin(x*.54+y*.49+i+wave*3):4+24*(.5+.5*sin((x*x+y*y)*.24+wave)),x+y===1&&x%3===0?accent:ink)
  break
 case 4:
  g.rotate(.11+.18*wave)
  for(let k=12;k>0;k--){g.beginPath();g.arc(0,166,k*34,PI,tau);g.fillStyle=k%2?paper:ink;g.fill()}
  disk(0,166,43,accent);break
 case 5:case 21:case 24:{
  disk(i===5?-95:145,-164+wave*30,154,accent)
  for(let k=0;k<26;k++){
   const y=k*13
   path(-430,-112+y);g.bezierCurveTo(-141,85+y+wave*50,215,100+y,430,-245+y);stroke(i===5?10:4)
  }
  if(i===21)polygon(ink,[-410,-62],[-214,-233],[0,5],[325,-112],[430,-35],[430,64],[-410,64])
  if(i===24)for(let n=0;n<8;n++){ellipse(-200,-142,53+22*n,80+21*n,.45);stroke(6)}
  break}
 case 6:
  g.rotate(.14)
  for(let x=-6;x<=6;x++){const h=326-257*cos(.46*x+wave);rect(66*x-21,-h/2,42,h,x?ink:accent)}
  break
 case 15:
  // Crossed signal bands with two different spatial frequencies.
  for(let j=0;j<45;j++){
   let y=-306+j*14
   for(let band=0;band<2;band++){
    path(-418,y)
    for(let x=-418;x<=418;x+=6){
     const mask=cos(PI*x/836)**3
     g.lineTo(x,y+mask*98*sin(x*.025+y*.015+wave*4+band*PI))
    }
    stroke(band?3:4,band?accent:ink)
   }
  }
  break
 case 27:{
  // An elevated train and a city of passing cut-paper silhouettes.
  disk(180,-124,148,accent)
  for(let row=0;row<2;row++){
   for(let k=0;k<15;k++){
    const x=k*56-423-wave*23*(row+1)
    const height=98+Math.abs(sin(k*4.3+row))*210-row*49
    rect(x,123-height,53,height,row?ink:'#b63f2d')
    if(row)for(let j=0;j<3;j++)rect(x+9+j*12,144-height,6,16,accent)
   }
  }
  rect(-447,186,894,17);rect(-447,213,894,6)
  for(let k=-3;k<4;k++)rect(k*115-11,218,22,97)
  g.translate(wave*95,0)
  for(let k=-2;k<=2;k++){
   rect(k*128-62,128,124,52,accent)
   for(let n=-2;n<=2;n++)rect(k*128+n*22-8,138,16,20,ink)
  }
  break}
 case 7:case 16:case 28:
  if(i===28)for(let j=1;j<18;j++){ellipse(0,0,j*23,j*23);stroke(4)}
  disk(0,0,i===28?209:347);disk(i===7?110:50+wave*38,i===7?110:0,i===7?200:i===28?190:316,paper)
  disk(-87+56*wave,124, i===16?35:133,accent);break
 case 29:{
  // A swallow printed in overlapping planes above a sketched field.
  for(let j=0;j<60;j++){
   const x=j*14-412,y=247+sin(j*9)*48
   path(x,360);g.quadraticCurveTo(x-30,y+30,x+wave*24,y-48);stroke(3)
   ellipse(x+wave*24,y-48,6,23,-.3);g.fillStyle=ink;g.fill()
  }
  disk(128,-108,167,accent)
  polygon(ink,[-312,34],[-75,-54],[-242,-301-wave*90],[-9,-195],[60,-99],[211,-47],[63,-17],[-7,17],[-157,68],[-67,-5])
  polygon(ink,[-77,-51],[-46,-110],[28,-242+wave*72],[164,-292+wave*90],[68,-68])
  disk(133,-57,6,paper);break}
 case 8:case 17:case 25:{
  const flower=(x,y,size,color,n)=>{
   g.save();g.translate(x,y);g.scale(size,size);g.rotate(.18*wave)
   for(let k=0;k<n;k++){g.rotate(tau/n);ellipse(0,-172,44+10*wave,152);g.fillStyle=color;g.fill()}
   disk(0,0,62,paper);disk(0,0,47,color===ink?accent:ink);g.restore()
  }
  if(i===8||i===17){flower(0,0,1.04,ink,i===8?16:9);if(i===17)flower(0,0,.62,accent,9)}
  else for(let n=0;n<5;n++){let x=n*158-320,y=96-350*Math.abs(sin(n*2.35));path(x,360);g.quadraticCurveTo(x+55*wave,0,x,y);stroke(6);flower(x,y,.26+.11*cos(n*2),n%2?accent:ink,12)}
  break}
 case 9:case 19:
  for(let k=0;k<34;k++){
   path(-430,185-k*14);g.bezierCurveTo(-50,-311+k*17+wave*98,0,504-k*16,430,-220+k*9);stroke(5)
  }disk(-270,-272,65,accent)
  if(i===19){g.rotate(.8);for(let j=1;j<13;j++){ellipse(0,0,j*27,83);stroke(5)}}break
 case 10:case 13:case 23:
  for(let k=0;k<32;k++){g.rotate(.039+.007*wave);g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(-260,-260,520,520)}
  if(i===23)rect(-70,-320,140,640,accent)
  else disk(0,0,i===13?146+27*wave:87,accent)
  break
 case 14:
  for(let j=0;j<5;j++){
   const x=-293+j*146,y=sin(j*1.2+wave*3)*77
   g.beginPath();g.roundRect(x-66,y-262,132,524,65);g.fillStyle=j%2?ink:accent;g.fill()
   disk(x,y+118*cos(j-wave*3),47,paper);disk(x,y+118*cos(j-wave*3),29,j%2?accent:ink)
  }
  break
 case 11:case 20:
  for(let k=0;k<6;k++){
   const c=[ink,accent,paper][k%3],y=k*85-178
   polygon(c,[-440,310],[-440,y],[-238,y-98+wave*16],[-50,y-42],[66,y-136],[112,y-114],[258,y-199-wave*25],[440,y-96],[440,310])
  }
  if(i===20)for(let j=0;j<62;j++)disk((j*317)%890-445,(j*71)%153-364,1.4+j%3,accent)
  else disk(-136,-312,64+12*wave,accent);break
 }
 g.restore()
 if(!s.showType)return
 const name=title||names[i]
 if(i%4===1){
  text(name,500,126,'italic 114px Georgia',880,ink,'center')
  text((artist||artists[i]).toUpperCase().split('').join(' '),500,951,'22px monospace',860,ink,'center')
 }else if(i%4===2){
  text(name.toUpperCase(),40,110,'900 104px Arial',890)
  g.save();g.translate(941,940);g.rotate(-PI/2);text((artist||artists[i]).toUpperCase()+'    /    '+tag,0,0,'bold 26px Arial',730);g.restore()
 }else if(i%4===3){
  text((artist||artists[i]),54,92,'bold 37px Arial',560)
  text('SIDE  A     /     '+tag,944,90,'24px monospace',340,ink,'right')
  text(name,948,947,'italic 123px Georgia',900,ink,'right')
 }else{
  text(name,47,109,'bold 87px Arial',732)
  text('Nº '+tag,942,101,'32px monospace',150,ink,'right');rect(50,140,894,3)
  text((artist||artists[i]).toUpperCase(),49,949,'bold 24px Arial',700)
 }
}
