// Compare the drawn pixels at 100% against the real preview sizes. Use GL=1
// to include the WebGL path. Use a temporary profile and an isolated server.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const gl=!!process.env.GL
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[...(gl?['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']:['--disable-gpu']),'--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage({viewport:{width:2048,height:1088}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.setDefaultTimeout(90000)
 await p.addInitScript(()=>{
  localStorage.setItem('studio.beta2.american-fable.quality','"auto"')
  window.work={sky:0,stroke:0,reads:0,voice:0}
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...a){
   if(this.buffer?.duration>230){work.voice++;window.source487=this}
   return start.apply(this,a)
  }
  const read=CanvasRenderingContext2D.prototype.getImageData
  CanvasRenderingContext2D.prototype.getImageData=function(...a){
   if(a[2]*a[3]>500000&&window.source487)work.reads++
   return read.apply(this,a)
  }
  window.Worker=class extends Worker{
   constructor(url,options){
    super(url,options)
    const m=String(url).match(/(sky|stroke)-worker/)
    if(m)this.addEventListener('message',()=>work[m[1]]++)
   }
  }
 })
 const u=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/');u.search=gl?'':'?canvas'
 const snap=async label=>{
  if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/'+(gl?'gl':'cpu')+'-compare-'+label+'.png'})
 }
 const wait=t=>p.waitForTimeout(t)
 await p.goto(u.href)
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.click('#formats [data-view=both]')
 await p.click('#outputs')
 await p.click('.artboards [data-board=canvas]')
 await wait(1500)
 const start=await p.evaluate(()=>{
  window.dims487=()=>['art','vertical'].map(id=>{
   const c=document.getElementById(id),r=c.getBoundingClientRect()
   return [c.width,c.height,Math.round(r.width),Math.round(r.height)]
  })
  window.steps487=[]
  return [document.querySelector('#renderer').textContent,dims487()]
 })
 console.log('Parked',JSON.stringify(start))
 await snap('before')
 await p.click('#play')
 await p.waitForFunction(()=>!!window.source487)
 await p.evaluate(()=>{
  function check(t){
   steps487.push([t,JSON.stringify(dims487()),source487.context.currentTime])
   window.ticker=requestAnimationFrame(check)
  }
  window.ticker=requestAnimationFrame(check)
 })
 await wait(4300);await snap('running')
 await wait(1700)
 const probe=await p.evaluate(()=>{
  cancelAnimationFrame(ticker)
  const a=steps487
  return {work,dims:[...new Set(a.map(r=>r[1]))],frames:a.length,seconds:a.at(-1)[2]-a[0][2],clock:document.querySelector('#position').innerText}
 })
 console.log('Playing',probe)
 await p.click('#play');await wait(1250)
 assert(probe.frames>=5&&probe.seconds>4&&probe.work.voice===1)
 assert.equal(probe.dims.length,1)
 assert.equal(probe.dims[0],JSON.stringify(start[1]))
 assert.deepEqual(await p.evaluate(()=>dims487()),start[1])
 assert(start[1].every(([w,h,x,y])=>w>=x&&h>=y&&x>300&&y>300))
 assert(probe.work.sky>0)
 const stable=await p.evaluate(()=>work.sky);await wait(550)
 assert.equal(await p.evaluate(()=>work.sky),stable)
 assert.equal(await p.innerText('#viewScale'),'100%')
 assert.deepEqual(errors,[])
 console.log('PASS fixed Compare surfaces, one source, prepared sky and idle worker')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
