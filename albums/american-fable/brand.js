import {brandLine} from '../../src/modules/brand.js'
const line=(text,x,y,width)=>({text,x,y,width,size:50,family:'LowdragNarrow',ink:'#444345'})
export const artist=[line('DUSTIN',56,51,186),line('KENSRUE',56,97,233)]
export const title=[line('AMERICAN',1599,947,266),line('FABLE',1714,993,152)]
// Preserve the original file. Reconstruct bare stock once from adjacent
// unprinted paper. The live ink is added before the print treatment.
export function barePaper(image){
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height
 const g=c.getContext('2d')
 g.drawImage(image,0,0)
 // Keep the supplied monogram as its own tiny cut-out.
 c.seal=document.createElement('canvas');c.seal.width=c.seal.height=68
 c.seal.getContext('2d').drawImage(image,1804,44,68,68,0,0,68,68)
 for(const [x,y,w,h,dy] of [[44,40,260,106,134],[1585,932,294,108,-138],[1792,32,95,92,120]]){
  const clean=g.getImageData(x,y+dy,w,h),base=g.getImageData(x,y,w,h)
  for(let i=0;i<w*h;i++){
   const u=i%w,v=Math.floor(i/w),k=Math.min(1,u/8,(w-u)/8,v/8,(h-v)/8)
   for(let j=4*i;j<4*i+3;j++)base.data[j]+=k*(clean.data[j]-base.data[j])
  }
  g.putImageData(base,x,y)
 }
 return c
}
export function imprintBrand(g,area,seal,mix=0,cinema=false){
 // Match the original master. Re-anchor the two imprints for local crops.
 const k=Math.min(area.width/1920,area.height/1080,cinema?(area.width-1040)/672:Infinity)
 const size=1+(k-1)*mix
 if(seal)g.drawImage(seal,1804*size+mix*(area.x+area.width-1920*k),44*size+mix*area.y,68*size,68*size)
 for(const group of [artist,title]){
  const end=group===title
  const x=area.x+(end?area.width-1920*k:0),y=area.y+(end?area.height-1080*k:0)
  g.save();g.translate(mix*x,mix*y)
  g.scale(1+(k-1)*mix,1+(k-1)*mix)
  for(const row of group)brandLine(g,row)
  g.restore()
 }
}
