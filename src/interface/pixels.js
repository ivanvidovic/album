// Preview pixels live outside the project. Preserve the output's aspect ratio,
// including the part of a tall or wide image hidden by the square sleeve.
export function raster(aspect,width,height,density=1,cover=false){
 const w=Math.max(1,width),h=Math.max(1,height)
 const scale=(cover?Math.max:Math.min)(w/aspect,h)*density
 // Bound memory for extreme zoom, ultrawide custom formats and multi-DPI displays.
 const y=Math.min(scale,6144,6144/aspect,Math.sqrt(12582912/aspect))
 return [Math.max(2,Math.ceil(y*aspect)),Math.max(2,Math.ceil(y))]
}
export function previewSize(aspect,rect,quality,level,playing,dpr){
 const dims=raster(aspect,rect.width,rect.height,dpr,true)
 // A change in frame cost must never enlarge pixels in one half of
 // Compare. Use the same aperture for pause, play and slow frames.
 const cap=quality==='full'?Infinity:quality==='medium'?1280:quality==='low'?640:
   Math.min(2560,Math.sqrt(3686400*Math.max(aspect,1/aspect)))
 if(Math.max(...dims)<=cap)return dims
 return raster(aspect,cap,cap,1,false)
}
