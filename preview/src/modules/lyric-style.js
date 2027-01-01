// Explicit initialization only. Migrating an older project must not restyle it.
export const initialLyrics=Object.freeze({
 caption:true,lyricMode:true,lyricMotion:'hold',fixedWords:true,highlightMode:2,fillMethod:4,
 keyInk:0xe2dabd,accentInk:0xe2dabd,keySide:1,keyAlpha:100,typeOpacity:100,hitAmount:100,
 keyWidth:0,typeFill:-1
})
// A zero width in Fill uses the renderer's optical stroke, relative to the face size.
export function lyricBoundary(style,guide,layered){
 if(!layered||!guide?.radius||!style.lyricMode)return 'cut'
 if(style.lyricMotion==='scroll')return 'cut'
 return style.place==='arc'?'radial':'cut'
}
export function maskWords(g,guide){
 g.beginPath();g.rect(-16384,-16384,32768,32768)
 g.moveTo(guide.x+guide.radius,guide.y)
 g.arc(guide.x,guide.y,guide.radius,0,Math.PI*2)
 g.clip('evenodd')
}
