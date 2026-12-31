// A project can supply real type, a single SVG path, or SVG paths for individual
// glyphs in the same units. No SVG documents or scripts enter the DOM.
const outlines=new WeakMap()
function outline(item){
 if(!outlines.has(item))outlines.set(item,new Path2D(item.d))
 return outlines.get(item)
}
export function brandLine(g,line){
 g.save()
 g.translate(line.x,line.y)
 g.textAlign='left';g.letterSpacing='0px'
 g.fillStyle=line.ink
 if(line.d){
  g.scale(line.scale,line.scale)
  g.fill(outline(line))
 }else if(line.glyphs){
  g.scale(line.scale,line.scale)
  for(const ch of line.text){
   const glyph=line.glyphs[ch]
   if(glyph?.d)g.fill(outline(glyph))
   g.translate((glyph?.advance??line.space)+(line.tracking||0),0)
  }
 }else{
  g.font=line.size+'px '+line.family
  g.textBaseline='alphabetic'
  const letters=Array.from(line.text),m=g.measureText(line.text)
  // Set tracking from the ink bounds. Never stretch the letterforms.
  const gap=(line.width-m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/Math.max(1,letters.length-1)
  g.translate(m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
  if('letterSpacing' in g){
   g.letterSpacing=gap+'px'
   g.fillText(line.text,0,0)
  }else for(const ch of letters){
   g.fillText(ch,0,0)
   g.translate(g.measureText(ch).width+gap,0)
  }
 }
 g.restore()
}
