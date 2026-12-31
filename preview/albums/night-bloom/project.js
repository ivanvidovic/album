// A separate project identity lets a new installation start on the single
// without changing imported records or an artist's edits.
export const bloomId='night-bloom'
export const isBloom=s=>s?.artwork===bloomId
export const bloomURL=new URL('../../assets/audio/night-bloom.mp3',import.meta.url)
export const names=['Anemone','Glass','Ember','Iris','Lumen','Pollen']
export const petals=['Outer fan','Inner fan','Crown','Heart','Spectrum','Dust']
export const bloomLooks=names.map((name,i)=>({name,values:i===5?[2,4,0,2,3,1]:Array(6).fill(i)}))
export const bloomDials=[
 ['corolla','Outer petals',0,140,1,'%'],['calyx','Inner petals',0,150,1,'%'],
 ['pistil','Heart',0,155,1,'%'],['pollen','Pollen',0,150,1,'%'],
 ['spectrum','Spectrum',0,150,1,'%'],['parallax','Depth',0,140,1,'%'],
 ['turns','Rotations',-3,3,1,''],['lockup','Typography',0,100,1,'%']
]
export const bloomDefaults={corolla:100,calyx:100,pistil:100,pollen:85,spectrum:85,parallax:70,turns:1,lockup:100}
const words=[
 ['You left a light on',120,180,0,15,25,30,45],
 ['in a paper cup',180,240,0,8,15,38],
 ['by the kitchen window',240,300,0,8,15,35],
 ['as the city folded up',300,375,0,8,15,30,45],
 ['Night bloom',480,540,0,22],
 ['turn your face to mine',540,600,0,10,19,34,41],
 ['We get one hour',600,660,0,12,23,33],
 ['on borrowed time',660,720,0,15,37],
 ['Night bloom',750,810,0,22],
 ['Turn your face to mine',810,886,0,9,17,32,46]
]
export const bloomCues=()=>[[0,0,'cut'],[120,1,'ink'],[240,2,'brush'],[360,5,'step'],[480,3,'ink'],[600,4,'tear'],[720,1,'brush'],[840,0,'ink']].map(([frame,n,cut],i)=>({
  id:'bloom-look-'+i,frame,values:bloomLooks[n].values.slice(),cut,placement:'center',span:i===3?24:32,seed:871+i*143
 }))
export function seedBloom(s,newPart,formats=[]){
 s.name='Night Bloom'
 s.artist='Soft Relay'
 s.artwork=bloomId
 Object.assign(s.settings,bloomDefaults,{text:s.name,place:'flat',caption:true,lyricMode:true,
  lyricMotion:'hold',lastLyricMotion:'karaoke',fixedWords:true,fixedFade:true,bloomPhrasing:true,
  face:4,size:53,spacing:1,pattern:0,inkSize:100,print:12,fiber:18,independent:false,texture:44,
  flecks:12,grain:13,wiggle:0,gain:93,seconds:8,canvasStart:480})
 s.delivery={profiles:Object.fromEntries(formats.map(id=>[id,{brand:true}]))}
 s.cues=bloomCues()
 s.lines=words.map(([text,frame,end,...offsets],i)=>({id:'bloom-line-'+i,text,frame,end,starts:offsets.map(k=>k/(end-frame))}))
 s.sourceText=s.lines.map(l=>l.text).join('\n')
 s.sections=[['Intro',0,120],['Verse',120,360],['Instrumental',360,480],['Chorus',480,720],['Outro',720,960]].map(([name,a,b],i)=>{
  const part=newPart(s,name,a,b)
  part.id='bloom-section-'+i;part.inherit=true;part.settings.mix=[90,108,85,100,90][i]
  return part
 })
 s.markers=[[120,'Bass in'],[480,'Open chords'],[720,'Reprise'],[840,'Release']].map(([frame,name],i)=>({frame,name,id:'bloom-mark-'+i,kind:'moment'}))
 return s
}
