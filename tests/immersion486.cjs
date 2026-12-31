// Near-full-length immersion check in an isolated local profile. Allow five minutes.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:[...(process.env.GL?['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']:['--disable-gpu']),'--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage({viewport:{width:Number(process.env.W||1440),height:Number(process.env.H||900)},deviceScaleFactor:Number(process.env.DPR||1)}),errors=[]
 p.setDefaultTimeout(110000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))})
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 await p.goto((process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas').replace('?canvas',process.env.GL?'':'?canvas'))
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.click('#recordsOpen')
 await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=p.frames()[1]; await r.waitForFunction(()=>ready&&!shuttle)
 console.log(await r.evaluate(()=>[host.cpu,parent.document.getElementById("renderer").textContent]))
 const session=await r.evaluate(async()=>{
  s.quality=0
  track.pause();host.lyrics=true;host.clock.seek(0);mode('immerse')
  return {frames:host.clock.frames,total:track.duration}
 })
 assert.equal(session.frames,5590)
 await r.waitForFunction(()=>!portalRunning&&s.mode==='immerse')
 await r.evaluate(()=>{
  window.reads=[];window.rasters=new Set()
  const draw=host.draw
  host.draw=function(...args){
   const now=performance.now(),t=host.clock.time
   const result=draw.apply(this,args)
   if(!track.paused){
    reads.push([t,now,performance.now()-now,host.clock.source===voice])
    rasters.add(host.surface.width+'x'+host.surface.height)
   }
   return result
  }
  start();window.voice=host.clock.source
 })
 for(const t of [35,70,106,140,170,204,231.9]){
  await r.waitForFunction(t=>host.clock.time>=t,t)
  const stats=await r.evaluate(t=>{
   const rows=reads.splice(0),on=host.lyrics
   if(t===106)host.lyrics=false
   if(t===204)host.lyrics=true
   if(t>230)track.pause()
   const q=a=>{a.sort((a,b)=>a-b);return [.5,.95,1].map(k=>+a[Math.ceil(a.length*k)-1]?.toFixed(1))}
   return {t,on,frames:rows.length,fps:+((rows.length-1)/(rows.at(-1)[0]-rows[0][0])).toFixed(2),
    cost:q(rows.map(x=>x[2])),gap:q(rows.slice(1).map((x,i)=>x[1]-rows[i][1])),
    audio:rows.every((x,i)=>x[3]&&(!i||x[0]>=rows[i-1][0])),sizes:[...rasters]}
  },t)
  console.log(JSON.stringify(stats))
  assert(stats.audio&&stats.frames>0&&stats.sizes.length===1)
 }
 await r.evaluate(()=>mode('play'));await r.waitForFunction(()=>!portalRunning&&s.mode==='play')
 assert.deepEqual(errors,[])
 console.log('PASS American Fable continuous immersion, lyric switches, audio continuity and return')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
