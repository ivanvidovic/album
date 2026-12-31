const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
try{
 const p=await browser.newPage()
 await p.route('http://127.0.0.1:51842/',route=>route.fulfill({body:'<!doctype html><title>Wave quality</title>',contentType:'text/html'}))
 await p.goto('http://127.0.0.1:51842/')
 const result=await p.evaluate(async()=>{
  const m=await import('./src/interface/threads.js')
  const settled=[],rows=[],W=1327,H=80,canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H}).getContext('2d',{willReadFrequently:true})
  const clock={frames:900,time:0,duration:37.5,peaks:Float32Array.from({length:1603},(_,i)=>.6+.36*Math.cos(i*.2))}
  const st={settings:{lyricMode:true},lines:[{text:'One two three',frame:31,end:326},{text:'four five six',frame:446,end:750}]}
  for(const v of [m.init,m.look(9),{...m.highDesert(),w:30,p:m.mainFish[0]},{...m.highDesert(),w:36,p:m.mainFish[0]}]){
   const g=canvas(),full=canvas(),s=m.createBand()
   const draw=()=>s.render(g,W,H,clock,st,v,1,'#eeeeee')
   clock.time=0;draw()
   if(v.w===36){await new Promise(resolve=>setTimeout(resolve,650));s.reset();draw()}
   for(let i=0;i<101;i++){clock.time=i*.136;draw()}
   m.createBand().render(full,W,H,clock,st,v,1,'#eeeeee')
   const a=full.getImageData(0,0,W,H).data,b=g.getImageData(0,0,W,H).data
   let err=0,ng=0
   for(let j=0;j<a.length;j+=4){err+=Math.abs(a[j+3]-b[j+3]);for(let k=0;k<3;k++)err+=Math.abs(a[j+k]*a[j+3]-b[j+k]*b[j+3])/255;if(a[j+3])ng++}
   rows.push([v.w,ng,+((err/a.length).toFixed(4))])
   // Run a drag, reverse and release. Advance only the isolated test clock.
   let now=performance.now()
   Object.defineProperty(performance,'now',{configurable:true,value:()=>now})
   try{
    for(const [i,x] of [.4,.51,.58,.49,.37,.45,.45].entries()){
     now+=17;clock.time=clock.duration*x
     s.touch(x,i===0?1:i===6?2:0);draw()
    }
    for(let i=0;i<76;i++){now+=75;draw()}
    m.createBand().render(full,W,H,clock,st,v,1,'#eeeeee')
    const reference=full.getImageData(0,0,W,H).data,actual=g.getImageData(0,0,W,H).data
    let diff=0
    for(let k=0;k<actual.length;k+=4){
     diff+=Math.abs(actual[k+3]-reference[k+3])
     for(let j=0;j<3;j++)diff+=Math.abs(actual[k+j]*actual[k+3]-reference[k+j]*reference[k+3])/255
    }
    settled.push([v.w,+((diff/actual.length).toFixed(4)),s.busy()])
   }finally{delete performance.now}
  }
  const a=canvas(),v={...m.init,p:7,w:1}
  a.canvas.height=320; m.printPattern(a,v,.35,.7)
  const x=a.getImageData(0,0,380,280).data
  return {rows,settled,wovenPixels:x.filter((t,i)=>i%4===3&&t).length}
 })
 console.log(JSON.stringify(result))
 assert(result.rows.every(r=>r[1]>1000&&r[2]<1))
 assert(result.settled.every(r=>r[1]<1&&!r[2]))
 assert(result.wovenPixels>80000)
}finally{await browser.close()}
})()
