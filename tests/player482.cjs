const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try {
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(55000)
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
  await p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1]
  await r.waitForFunction(()=>ready&&sweep===1)
  await r.evaluate(()=>{s.auto=false;s.repeat=false;configure()})
  for(const [width,height] of [[1440,900],[2560,1080],[768,1024],[844,390],[390,844],[320,640],[1440,900]]){
   await p.setViewportSize({width,height})
   await r.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
   await p.waitForTimeout(380)
   const geom=await r.evaluate(()=>{
    const box=id=>$(id).getBoundingClientRect(),play=box('play'),wave=box('wave')
    const items=['repeat','mute','volume','prev','play','next','appearance','song','album','lyrics','immerse']
    const overlap=[]
    for(const a of items)for(const b of items)if(a<b){
     const A=box(a),B=box(b)
     if(Math.min(A.right,B.right)-Math.max(A.left,B.left)>.1&&Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)>.1)overlap.push(a+' '+b)
    }
    return {overlap,center:(play.left+play.right)/2-innerWidth/2,gap:box('head').top-3-play.bottom,artist:box("album").width,height:wave.height,bottom:innerHeight-wave.bottom,font:document.fonts.check('630 16px PlayerAlbert')}
   })
   console.log(width,height,JSON.stringify(geom))
   assert.deepEqual(geom.overlap,[])
   assert(Math.abs(geom.center)<.1&&Math.abs(geom.gap-18)<.1&&geom.artist>0&&geom.bottom>0&&geom.font)
   assert(Math.abs(geom.height-Math.max(34,height*.105))<.1)
  }
  if(await r.evaluate(()=>track.paused))await r.click('#play')
  await r.evaluate(()=>{window.savedVoice=host.clock.source})
  const state=await r.evaluate(()=>host.appearance().styled)
  await r.click('#appearance')
  await p.mouse.move(2,2)
  await r.waitForFunction(()=>tide.active&&!$('tideOut').hidden)
  await r.waitForFunction(()=>!tide.active)
  assert(await r.evaluate(styled=>host.appearance().styled!==styled&&$('tideOut').hidden&&!track.paused&&host.clock.source===window.savedVoice&&$('wave').offsetHeight===95,state))
  console.log('PASS theme Tide, continuous voice')
  const advance=async trigger=>{
   const n=await r.evaluate(()=>s.index)
   await trigger()
   await r.waitForFunction(i=>s.index===wrap(i+1)&&tide.active,n)
   await r.waitForFunction(()=>!tide.active&&!busy&&!switching)
   assert(await r.evaluate(()=>!track.paused&&$('tideOut').hidden&&!$('head').style.opacity))
  }
  await advance(()=>r.click('#next'))
  console.log('PASS next')
  await advance(async()=>{
   const j=await r.locator('#jacket').boundingBox()
   await p.mouse.move(j.x+.72*j.width,j.y+.51*j.height)
   await p.mouse.down()
   await p.mouse.move(j.x+.28*j.width,j.y+.51*j.height,{steps:6})
   await p.mouse.up()
  })
  console.log('PASS swipe')
  await advance(()=>r.evaluate(()=>{track.currentTime=track.duration-.45}))
  console.log('PASS automatic advance')
  await r.click('#appearance')
  await r.waitForFunction(()=>tide.active)
  await p.mouse.move(170,1);await p.waitForTimeout(430);await p.click('#recBrowse')
  await r.waitForFunction(()=>s.mode==='browse'&&!shuttle)
  assert(await r.evaluate(()=>!tide.active&&$('tideOut').hidden))
  await p.mouse.move(171,1);await p.waitForTimeout(430);await p.click('#recPlayer')
  await r.waitForFunction(()=>s.mode==='play'&&!shuttle)
  await p.mouse.move(170,1);await p.waitForTimeout(430);await p.click('#recordsOpen')
  await p.waitForFunction(()=>!window.recordsBridge)
  assert.deepEqual(errors,[])
  console.log('PASS exit and re-entry')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
