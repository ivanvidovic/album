// Release plates are data. Existing editions (slots 0–29) remain readable.
// Columns: title, artist, source, colors, typeface, search terms, build note.
const lines=[
['Last Stop, Nevada','The Mile Markers',0,'6e4849 fff4cd dc3920','Shrikhand','americana desert country vintage film faded family photograph','Leave the neon sign clear. Shift the light leak across the sky.'],
['Sunday Service','Mae Park & Choir',1,'131312 ffe89c d15525','League Gothic','gospel soul jazz documentary monochrome portrait silver gelatin','Condensed ink runs vertically beside the singer. Lower motion for a still print.'],
['Municipal Swimming Pool','Civic Works',2,'f6efe3 132c28 f0461a','Archivo','ambient institutional photography swimming 1980s','Crop the lanes into an institutional book jacket. Use Accent for the accession strip.'],
['The House Was Empty','Avery Moss',3,'382627 fbf1d2 ca4932','Special Elite','dark ambient horror flash domestic photography','Understate the imprint and flicker the lamp against the dark hall.'],
['Contact Sheet','Minor Evidence',24,'171615 f0ebe1 ff4821','Martian Mono','post punk contact sheet grease pencil negatives','Turn the contact print under a strip of masking tape. Accent recolors the marked frame.'],
['The Orchard Keeper','Lucia Bell',4,'18130f eddcb4 aa7830','Cormorant Garamond','classical still life orchard oil painting antique old masters','Float spaced lettering in the shadow of the fruit. Depth warms the varnish.'],
['Black River Hymnal','The Lower Fork',5,'e7d5ae 1c1814 b13b21','Pirata One','folk old country record woodcut letterpress vintage distressed lettering heavy ink','Set the woodcut into a blackletter broadside. Drop the ink for a two-color reprint.'],
['Hotel Imperial','Mira Leon',6,'0f1c18 ffd68e f5b43a','Limelight','jazz art nouveau gold foil peacocks 1920s metallic','Keep gilt type inside the arch. Sweep a narrow reflection across the gold.'],
['Field Recordings Vol. III','Vernon County',25,'cdbb88 271c12 72341c','Special Elite','archival old country record 1970s folk typewriter vintage faded family photograph','Set a field photo on aged stock. The catalog strip borrows its ink from Accent.'],
['A Study of Birds','Finch Quartet',7,'ede0be 483126 bd341f','Instrument Serif','chamber music birds historical natural history etching ornithology','Offset two engraved birds with scientific plate numbering on ivory paper.'],
['Loose Threads','Sister Knot',8,'112450 ffd42a f5f4ea','Fredoka','indie handmade embroidery denim stitch fabric','Frame the embroidered snake in stitched type and let a glint travel over the weave.'],
['Dead Letter Office','Rue Lune',9,'9eb2bd 251a51 af3229','Special Elite','blues postmark distressed lettering tape torn paper stamps','Overprint a diagonal cancellation and let the address line sit on torn paper.'],
['Kitchen Table','Milk Teeth',10,'f54a2a 111317 fffece','Grandstander','naive handmade collage illustration crayon garage rock','Set each word on a separate paper scrap. Animate the loose edges with Motion.'],
['Wet Cement','Service Entrance',11,'91918a 272625 fce8c1','Big Shoulders','industrial concrete embossed lettering minimal tactile','Cut the name into concrete with opposed light and shadow offsets.'],
['Butter Knife','Mild Drama',12,'592b9a fffbcc fb4028','Young Serif','impasto paint experimental tactile brush oil','Let the paint carry the entire front. The small imprint keeps a field of thick paint visible.'],
['PUBLIC NUISANCE','Flat Rate',13,'171719 0d0d0e e8fa18','Dela Gothic One','photocopied punk flyer xerox grunge distressed lettering print garage torn','Put a torn highlighter strip over the xerox and move the two type lines separately.'],
['Cheap Meat','Nice Dogs',14,'ec91bf de241b fdf544','Shrikhand','pop surreal vulgar supermarket packaging comic cheap magazine printing','Price-sticker ink and a hard offset shadow turn the pack into a grocery ad.'],
['Customer Satisfaction','The Claims Department',15,'d7dddf 0a3281 e11824','DM Sans','corporate satire muzak 1990s digital','Use the clean insurance-company footer to sharpen the absurdity of the portrait.'],
['Rotten Flowers','Spoil',16,'381038 f8cfda fda253','Sinistre','shoegaze dark gothic flowers emulsion chemical film damaged paper','Use the damaged negative as a field. Bring the thin lettering out with a second exposure.'],
['100% Satisfaction Guaranteed','Bargain Bin',17,'ffec27 121421 f52b14','Archivo','maximalist supermarket discount cheap magazine printing noise','Layer an impact headline, a sale band and microtype above the flying groceries.'],
['Mercury Bath','Mirror Error',18,'060707 e6e6e8 76acde','Syne','ambient chrome typography mercury reflective liquid metal 3d','Light a chrome surface with a moving gradient. A small imprint leaves the reflection open.'],
['Soft Machinery','Pneumatics',19,'e9eaed 171616 f65a22','Bricolage Grotesque','techno inflatable floating objects industrial packaging 3d','Pair a technical part number with a floating soft assembly. Use Audio for a restrained pulse.'],
['Specimen 04','Agar',20,'020504 caff55 fdffe9','Martian Mono','biology organism experimental refraction microscopic glass 3d','Overlay a live reticle and scale bar on a transparent specimen. Depth changes the glint.'],
['Heavy Air','Monument Survey',21,'b5846e 372a23 ead7c7','Newsreader','cinematic brutalism architecture fog ambient spatial 3d','Build scale by spacing out the title above tiny steps. Keep the atmospheric shift slow.'],
['Plastic Religion','Novelty Dept.',22,'fffefa e22621 18181a','Righteous','industrial packaging blister pack plastic pop toy surreal 3d','Keep the product window clear and register the label to the white card.'],
['SCREEN SAVER','Local Disk',23,'19378d 161a47 e4e4df','Chakra Petch','early digital 1990s computer chrome nostalgia vaporwave 3d','Float a period dialog on a dithered seascape. Slow the window drift using Motion.'],
['Channel 00','VHF Club',26,'0a132e e6faff 68fafc','Orbitron','CRT distortion analog broadcast tracking lines obsolete video VHS','Paint a rolling line field and a sync break over the CRT plate. Adjust Cycles for playback.'],
['Second Surface','Optical Works',27,'2d1e4e f8ebfb a6ffeb','Urbanist','holographic lenticular foil optical iridescent reflective electronic','Use moving slats and a light sweep to simulate a lenticular print.'],
['Nothing Further','Near Silence',-1,'e7e4da c1bbac fffffe','Libre Baskerville','minimalism blind emboss embossed lettering paper still classical','No bitmap. The title casts a hairline relief in two inks on paper. Depth sets the press.'],
['The Complete Index','The Bureau of Sound',-1,'f2efdf 13110d ef421a','Martian Mono','maximalist information typography experimental catalog Swiss industrial','Build a live index from the other titles. The active row follows the cycle.']
]
export const collection=lines.map(([title,by,source,colors,face,tags,method],i)=>({title,by,source,colors,face,tags,method,id:'press-'+String(i+1).padStart(2,'0'),edition:i+30}))
const plates=new Map(),jobs=new Map()
export function preparePlate(i){
 const item=collection[i-30]
 if(!item||item.source<0)return Promise.resolve()
 if(!jobs.has(i)){
  const img=new Image()
  img.decoding='async'
  img.src=new URL('../../assets/press/'+String(item.source).padStart(2,'0')+'.webp',import.meta.url)
  jobs.set(i,img.decode().then(()=>{plates.set(i,img)}).catch(()=>{jobs.delete(i);throw Error('Could not load '+item.title+' artwork. Try again.')}))
 }
 return jobs.get(i)
}

import {faces,ensureFace} from '../../assets/fonts/library.js'
import {artworkType} from './type-ink.js'
for(const item of collection)item.faceIndex=faces.findIndex(f=>f?.[1]===item.face)
export async function preparePress(i){
 const item=collection[i-30]
 if(item)await Promise.all([preparePlate(i),ensureFace(item.faceIndex)])
}
let warming
export function warmPress(){
 return warming??=warmCollection().catch(e=>{warming=null;throw e})
}
async function warmCollection(){
 let n=0
 async function worker(){
  while(n<collection.length){
   await preparePress(30+n++).catch(()=>{warming=null})
   await new Promise(r=>setTimeout(r,0))
  }
 }
 await Promise.all(Array.from({length:4},worker))
}
// The same drawing code feeds project thumbnails, live frames and export.
// No pixel reads, per-frame texture generation, or remote stock dependencies.
export function drawPrint(g,num,s,phase,title,artist,energy,[paper,ink,accent]){
 const i=num-30,a=collection[i],image=plates.get(num),family=faces[a.faceIndex]
 const t=phase*Math.PI*2*s.speed,m=s.amount/100,b=energy*s.response/100
 const z=s.depth/100,drift=Math.sin(t)*m,rise=(1-Math.cos(t))*m
 const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const local=(x,y,r,fn)=>{g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
 const text=(word,x,y,size,width,color=ink,style='',align='left',tracking=0)=>{
  g.save();g.font=(style||family[4]||400)+' '+size+'px '+(style==='bold'?'Albert':style==='normal'?'DM':family[3])+',sans-serif'
  g.letterSpacing=tracking+'px';g.fillStyle=color;g.textAlign=align
  artworkType(g,s,word,x,y,width);g.restore()
 }
 const type=(...args)=>text(title,...args),up=title.toUpperCase()
 const micro=(word,x,y,w=690,c=ink,align='left',sz=21)=>text(word.toUpperCase(),x,y,sz,w,c,'normal',align,3)
 const tag=(x,y,w=620,c=ink,align='left')=>micro(artist,x,y,w,c,align)
 const words=title.trim().split(/\s+/),cut=Math.ceil(words.length/2),first=words.slice(0,cut).join(' '),second=words.slice(cut).join(' ')
 const photo=(x,y,w,h=w)=>{
  const d=Math.min(image.width,image.height),l=Math.max(w,h)
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
  g.drawImage(image,0,0,d,d,x+(w-l)/2,y+(h-l)/2,l,l);g.restore()
 }
 fill(paper,-6500,-6500,14000,14000)
 g.save();g.beginPath();g.rect(0,0,1000,1000);g.clip()
 if(s.showMotif){
  g.save()
  g.translate(500+s.plateX+drift*4*z,500+s.plateY+rise*3*z)
  const scale=s.motifScale/100*(1+z*(rise*.022+b*.035))
  g.scale(scale,scale);g.translate(-500,-500)
  if(image){
   if(i===2)photo(32,202,936,763)
   else if(i===6)photo(46,226,908,713)
   else if(i===8){fill(ink,58,224,884,655);photo(67,233,866,637)}
   else if(i===17)photo(0,0,1000,792)
   else photo(-5,-5,1010)
   if(s.artPaper>=0||s.palette!==num){g.globalAlpha=.22;fill(paper,0,0,1000,1000);g.globalAlpha=1}
   // Depth is also the gain for reflected highlights. Clip to the plate.
   if([0,3,5,7,10,12,14,16,18,20,21,22,23,24,27].includes(i)){
    const x=500+740*drift
    const ramp=g.createLinearGradient(x-310,0,x+190,195)
    ramp.addColorStop(0,'transparent');ramp.addColorStop(.52,accent);ramp.addColorStop(1,'transparent')
    g.globalCompositeOperation='screen';g.globalAlpha=z*(i===27?.56:.21)+.08*b
    fill(ramp,0,0,1000,1000);g.globalAlpha=1;g.globalCompositeOperation='source-over'
   }
   if(i===4){
    g.strokeStyle=accent;g.lineWidth=6;g.beginPath();g.ellipse(372,629,145+11*drift,119,-.23,0,Math.PI*2);g.stroke()
   }else if(i===26){
    for(let l=0;l<1000;l+=7)fill('#04103555',0,l,1000,2)
    const y=500+430*drift
    g.globalAlpha=.45;g.drawImage(image,0,y*image.height/1000,image.width,.023*image.height,0,y,1040,24);fill(accent,0,y,1000,3)
   }else if(i===27){
    g.globalAlpha=.22+.32*z
    for(let x=0;x<1000;x+=20)g.drawImage(image,((x*.61+10+8*drift)%606)/619*image.width,0,.01*image.width,image.height,x,0,10,1000)
   }
  }else if(i===28){
   // Relief uses three impressions. No blurred masks.
   const h=1+z*6
   for(let k=0;k<2;k++){
    g.lineWidth=3;g.strokeStyle=k?accent:ink
    g.beginPath();g.arc(500,500+k*h,338+8*rise,0,2*Math.PI);g.stroke()
   }
  }else{
   for(let j=0;j<3;j++)for(let l=0;l<40;l++){
    const x=42+j*308,y=290+l*16.6
    const pick=(l+j*40)%30
    const hot=pick===Math.floor((t/(Math.PI*2)%1)*30)
    if(hot)fill(accent,x-3,y-13,298,16)
    text(String(j*40+l+1).padStart(3,'0')+'  '+collection[pick].title.toUpperCase(),x,y,12.7,284,ink,'normal')
   }
  }
  g.restore()
 }
 if(s.showType){
  g.save()
  switch(i){
   case 0:local(664,329,-.09,()=>{for(const d of [6,0]){
    text(first,0,d,111,561,d?accent:ink,'','center');text(second,0,108+d,144,558,d?accent:ink,'','center')
   }});tag(936,933,526,ink,'right');break
   case 1:local(202,960,-Math.PI/2,()=>{fill('#090909',-40,-203,1000,220);text(up,0,0,216,903)});fill(accent,230,847,520,76);tag(253,893,465,paper);break
   case 2:text(up,36,113,82,920,ink,'900');fill(accent,35,151,120,20);micro('DEPT. 03    /    RECREATION',178,168,425);tag(963,168,319,ink,'right');break
   case 3:local(60,213,-.017,()=>{text(first,0,0,45,584,paper);text(second,0,60,45,584,paper)});tag(50,939,500);break
   case 4:local(28,405,-.085,()=>{fill(ink,0,0,691,95);text(up,27,73,60,635,paper,'700')});tag(947,983,560,accent,'right');break
   case 5:text(up,500,858,63,896,ink,'','center',5);tag(500,932,560,accent,'center');break
   case 6:type(500,154,147,922,ink,'','center');fill(accent,44,188,910,8);tag(500,980,670,ink,'center');break
   case 7:text(first,500,404,63,332,ink,'','center');text(second,500,483,79,333,ink,'','center');tag(500,575,284,accent,'center');break
   case 8:type(64,134,66,878);tag(66,188,550,accent);micro('FIELD SERIES     •     NO. 3',921,931,471,ink,'right');break
   case 9:type(500,84,74,750,ink,'','center');tag(500,974,500,ink,'center');micro('PL. X',43,65,102,accent);break
   case 10:local(513,572,-.32,()=>{for(let d of [5,0])type(d,0,111,890,d?paper:accent,'700','center')});tag(52,950,620);break
   case 11:local(111,621,-.1,()=>{type(0,0,75,813);tag(4,61,560)});local(530,827,-.14,()=>{g.strokeStyle=accent;g.lineWidth=7;g.strokeRect(0,0,365,85);micro('RETURN TO SENDER',23,57,320,accent)});break
   case 12:local(97,214,-.18,()=>{
     for(const [k,ch] of Array.from(title.slice(0,21)).entries()){
      if(ch===' ')continue
      const w=Math.min(106,820/Math.max(6,title.length))
      local(w*k,36*Math.sin(k*.52),.1*Math.sin(k*7.5)+.053*drift,()=>{
       fill(k%3?accent:ink,-3,-91,w+6,107)
       text(ch,2,0,98,w-5,k%3?ink:accent,'800')
      })
     }
    });break
   case 15:
    ;[first,second].forEach((v,k)=>{if(v)local(24+k*30,47+k*720,(k?-.07:.05)+.022*drift,()=>{
     fill(accent,0,0,909,153);text(v.toUpperCase(),22,124,126,854,ink,'800')})});break
   case 13:case 28:{
    const d=1.2+6*z+2*drift
    g.globalAlpha=i===13?.71:.81
    for(let offset of [d,0])text(i===13?up:title,500,offset+(i===13?899:519),i===13?148:47,i===13?851:603,offset?accent:ink,'','center',i===13?5:1)
    tag(500,955,530,ink,'center');break
   }
   case 14:local(32,936,-Math.PI/2,()=>{fill(ink,0,0,521,87);type(18,64,59,481,paper)});break
   case 16:local(494,231,-.16,()=>{for(const offset of [11,0])type(offset,offset,157,846,offset?accent:ink,'','center')});local(815,476,.16,()=>text('99¢',0,0,90,166,ink,'','center'));break
   case 17:fill(accent,0,783,1000,11);type(34,904,92,924,ink,'800');tag(42,961,721);break
   case 18:local(488,599,.05,()=>{g.globalAlpha=.62;type(8,3,202,906,accent,'','center');g.globalAlpha=1;type(0,0,202,910,ink,'','center')});break
   case 19:local(500,560,-.17,()=>{fill(ink,-525,-164,1050,320);text(first,0,12,213,916,paper,'950','center');text(second.toUpperCase(),0,118,98,905,accent,'900','center')});break
   case 20:local(498,554,-.04,()=>{g.globalCompositeOperation='difference';text(up,0,0,109,920,ink,'800','center',4)});tag(65,949,450,accent);break
   case 21:text(up,52,101,75,890,ink,'800');tag(58,953,540);micro('MOD.  022  /  A',944,953,302,ink,'right');break
   case 22:for(const [x,y] of [[86,94],[899,808],[475+38*drift,420]]){fill(ink,x-21,y,42,2);fill(ink,x,y-21,2,42)}
    fill(paper,42,871,565,83);text(up,62,932,49,510);micro('20 μm',933,929,136,accent,'right');fill(accent,784,946,155,4);break
   case 23:text(up,500,312,66,880,ink,'','center',31);tag(490,367,507,ink,'center');break
   case 24:local(84,868,-Math.PI/2,()=>text(up,0,0,65,728));tag(521,952,615,accent,'center');break
   case 25:local(49+38*drift,701+22*rise,0,()=>{fill(ink,8,8,663,169);fill(accent,0,0,663,169);fill(ink,9,9,645,51);micro('C:/'+artist,19,42,500,accent);text(up,24,143,72,606,ink,'700')});break
   case 26:text(up,66,128,76,740);micro('SP  /  '+artist,948,939,623,accent,'right',31);break
   case 27:local(376,500,-Math.PI/2,()=>{g.globalCompositeOperation='difference';text(first.toUpperCase(),0,0,177,924,ink,'800','center');text(second.toUpperCase(),0,194,184,924,ink,'800','center')});break
   case 29:fill(accent,36,38,143,153);text('30',46,150,82,130);text(up,204,152,114,748,ink,'800');tag(39,242,815);fill(ink,38,255,917,5);break
  }
  g.restore()
 }
 g.restore()
}

// Paper and ink use their own noise plates. Nothing is drawn on a closed desk.
import {canvas,filmTile,hash} from '../engine/scene.js'
export function createPrintSurface(){
 function separation(ink){
  const c=canvas(960,540),g=c.getContext('2d'),pixels=g.createImageData(960,540),p=pixels.data
  for(let j=0;j<p.length;j+=4){
   const r=hash(j+(ink?1797:8867))
   p[j]=ink?r&127:(r&1023)<3?220:0
   p[j+1]=ink?(r>>11)&63:0;p[j+2]=80+(r>>>24)*.375;p[j+3]=255
  }
  g.putImageData(pixels,0,0)
  return c
 }
 const stock=separation(false)
 return {art:{stock,press:separation(true),sun:stock},grain:filmTile(4715),botanical:true,clip:new Path2D(),
  actor:()=>-1,region:()=>-1,show(){},thumb(){},photos:{use(){},release(){},revision:0},panelIds:null}
}
