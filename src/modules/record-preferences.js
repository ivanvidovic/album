// IDs are persisted, including zero (Rail, Gatefold and Classic). Resolve each
// setting independently so an upgrade never replaces an entire good profile.
const choice=(id,last,fallback)=>Number.isInteger(id)&&id>=0&&id<=last?id:fallback
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{}

export function recordPreferences(raw){
 const p=object(raw)
 // Some older builds stored only the motion (variant) or only the selected tile (effect).
 const effect=choice(p.effect,3,choice(p.variant,3,3))
 const repeat=choice(p.repeatMode,2,choice(p.repeat,2,p.repeat===true?2:0))
 return {
  ...p, layout:choice(p.layout,7,7),effect,variant:effect,
  byLayout:object(p.byLayout),repeat,repeatMode:repeat,
  angle:choice(p.angle,3,0),quality:choice(p.quality,2,0),idle:choice(p.idle,6,0),
  level:Number.isFinite(p.level)?Math.max(0,Math.min(1,p.level)):1,
  auto:p.auto!==false,mockups:p.mockups!==false,
  mockCount:Number.isFinite(p.mockCount)?Math.max(3,Math.min(30,Math.round(p.mockCount))):12
 }
}
