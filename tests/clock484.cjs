// Inspect only timing and gain-node activity in a local, isolated browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:810}}),errors=[]
  p.setDefaultTimeout(60000)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  const wait=t=>p.waitForTimeout(t)
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1]
  await r.waitForFunction(()=>ready&&!shuttle)
  await r.evaluate(()=>{
   host.lyrics=true;host.clock.seek(530);if(track.paused)start()
   window.runs=[];window.count=0
   const update=host.updateType
   host.updateType=t=>{if(update.call(host,t))runs.push(t)}
   const draw=host.draw
   host.draw=function(...a){count++;return draw.apply(this,a)}
   window.source=host.clock.source
  })
  const check=async label=>{
   await wait(480)
   await r.evaluate(()=>{runs.length=0;count=0})
   await wait(2600)
   const result=await r.evaluate(()=>({sameVoice:source===host.clock.source,samples:runs.length,frames:count,
    order:runs.every((v,i)=>i===0||v>=runs[i-1])}))
   console.log(label,result)
   assert(result.sameVoice&&result.order&&result.frames>0)
   return result
  }
  const a=await check('Player')
  await r.click('#immerse');await r.waitForFunction(()=>!portalRunning&&s.mode==='immerse')
  const c=await check('Immersive')
  assert(a.samples+c.samples>0)
  await r.evaluate(()=>host.lyrics=false)
  await r.click('#cinema');await r.waitForFunction(()=>!portalRunning&&s.mode==='play')
  assert.equal((await check('Lyrics hidden')).samples,0)
  await r.click('#play')
  await r.evaluate(()=>{
   window.grains=0;window.fwd=0;window.rev=0
   const start=parent.AudioBufferSourceNode.prototype.start
   parent.AudioBufferSourceNode.prototype.start=function(...args){
    if(drag?.k==='wave'){
     if(args.length===3)grains++
     else if(this.buffer===host.clock.data)fwd++
     else rev++
    }
    return start.apply(this,args)
   }
  })
  const w=await r.locator('#wave').boundingBox()
  const move=async x=>p.mouse.move(w.x+x*w.width,w.y+w.height*.5,{steps:14})
  await move(.26);await p.mouse.down();await move(.64);await wait(150);await move(.37);await wait(160)
  const silent=await r.evaluate(()=>[grains,fwd,rev,!!sample,stylus?.gain.gain.value||0])
  console.log('grain count, forward, reverse, holding grain, stylus level',silent)
  assert(silent.slice(0,3).every(n=>n>0)&&!silent[3]&&silent[4]<.005)
  await p.mouse.up();await wait(220)
  assert(await r.evaluate(()=>!sample&&!stylus&&!drag&&track.paused&&Math.abs(track.currentTime/track.duration-.37)<.001))
  await r.click('#mute');assert(await r.evaluate(()=>track.muted));await move(.27)
  await p.mouse.down();await move(.55);await p.mouse.up()
  assert.deepEqual(await r.evaluate(()=>[grains,fwd,rev]),silent.slice(0,3))
  assert.deepEqual(errors,[]);console.log('PASS subframe playback, layer suspension and hybrid scrub')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
