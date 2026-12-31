// Geometry, playback and reversibility on a real shelf. AVS_SHOTS is optional.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await b.newPage({viewport:{width:1400,height:900}}),errors=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 const wait=t=>p.waitForTimeout(t),snap=async id=>{if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/'+id+'.jpg',quality:91})}
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.click('#recordsOpen');await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=p.frames()[1],ev=x=>r.evaluate(x)
 await r.waitForFunction(()=>ready&&sweep===1)
 await ev(()=>{if(!track.paused)play();window.pos0=host.clock.time})
 await snap('play485')
 await ev(()=>chooseLayout(7))
 assert(await ev(()=>s.mode==='play'&&!shuttle&&!formation&&styleB===7&&host.clock.time===pos0))
 await ev(()=>mode('browse'))
 await r.waitForFunction(()=>s.mode==='browse'&&!shuttle&&styleB===7&&!settings.classList.contains('open'))
 const alignment=async()=>{
 if(await ev(()=>styleB===7)){
  assert(await ev(()=>!$('browseStrip').offsetHeight&&$('browseStrip').inert&&shelf.clientHeight===stage.clientHeight))
  return
 }
 const dims=await ev(()=>['play','load','prev','left','song','selection','album','shelfArtist'].map(k=>{
  const n=$(k),r=n.getBoundingClientRect(),u=getComputedStyle(n)
  return [r.x+r.width/2,r.width,r.height,u.fontWeight,u.fontSize,u.fontFamily]
 }))
 for(let i=0;i<8;i+=2){
  assert(Math.abs(dims[i][0]-dims[i+1][0])<.65,JSON.stringify(dims))
  assert.deepEqual(dims[i].slice(1,3),dims[i+1].slice(1,3))
  if(i>=4)assert.deepEqual(dims[i].slice(3),dims[i+1].slice(3))
 }
 }
 await alignment()
 await snap('grid485')
 const first=r.locator('#shelves button').first()
 await first.hover({position:{x:50,y:90}});await wait(440)
 const lift=()=>ev(()=>{const a=shelf.firstChild,b=a.firstChild;return b.getBoundingClientRect().width/a.getBoundingClientRect().width})
 assert(await lift()>1.04)
 assert(await ev(()=>{const a=captureLift(shelf.firstChild);return a&&a.y< -11&&a.z>1.048&&Math.abs(a.rotation[2])>.04}))
 await snap('tilt485')
 await p.mouse.move(45,845);await wait(620)
 assert(Math.abs(await lift()-1)<.001)
 for(let i=0;i<7;i++){
  for(const k of [i,7]){
   const n=await r.evaluate(k=>{pick(k);return formation?.tracks.length},k)
   assert(n>1,k+' did not animate')
   if(i===1){await wait(330);await snap(k===7?'spread':'gather')}
   await r.waitForFunction(()=>!formation)
   const x=await ev(()=>[styleB,shelf.querySelectorAll('button:not([hidden])').length,!!shelfView().size])
   assert(x[0]===k&&x[1]&&x[2])
   if(k===7)await alignment()
   else{
    const initial=await ev(()=>selection)
    for(const key of ['right','left']){
     await r.locator('#'+key).click()
     await r.waitForFunction(()=>!settling)
     const [at,center,expected,cover]=await ev(()=>{
      const el=shelf.querySelector('button[tabindex="0"]:not([hidden])')
      return [selection,rectLocal(el)[0],stage.clientWidth/2,+el.dataset.index]
     })
     assert(at===(key==='right'?initial+1:initial)&&at===cover&&Math.abs(center-expected)<1,JSON.stringify([k,key,at,initial,center,cover]))
    }
   }
  }
 }
 console.log('PASS seven pairs of real Previous and Next buttons')
 console.log('PASS 14 layout paths and gentle hover')
 await ev(()=>{pick(1);pick(7);pick(2);pick(7)})
 await r.waitForFunction(()=>!formation)
 await first.hover({position:{x:25,y:25}})
 await wait(155)
 await first.click({position:{x:25,y:25}})
 await r.waitForFunction(()=>shuttle)
 await ev(()=>{for(const a of shuttle.group){a.pause();a.currentTime=470}})
 await snap('stack470')
 await ev(()=>{for(const a of shuttle.group)a.currentTime=745})
 await snap('stack745')
 await ev(()=>mode('browse'))
 await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
 await first.click()
 await r.waitForFunction(()=>!shuttle&&s.mode==='play'&&!track.paused)
 const source=await ev(()=>{window.voice=host.clock.source;return host.clock.time})
 await ev(()=>mode('browse'))
 await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
 await first.click()
 await r.waitForFunction(()=>!shuttle&&s.mode==='play')
 assert(await ev(()=>voice===host.clock.source&&host.clock.time>pos0))
 console.log('PASS reversible stack and same voice at',source)
 await ev(()=>{track.pause();mode('browse')})
 await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
 await ev(()=>pick(0));await r.waitForFunction(()=>!formation)
 await snap('rack485')
 for(const [width,height] of [[390,844],[834,1194],[1760,750],[1400,900]]){
  await p.setViewportSize({width,height});await wait(480);await alignment()
  if(width===390)await snap('phone')
 }
 await ev(()=>pick(7));await r.waitForFunction(()=>!formation)
 for(const [width,height] of [[3440,1440],[390,844],[1400,900]]){
  await p.setViewportSize({width,height});await wait(380);await alignment()
  assert(await ev(()=>shelf.scrollWidth<=shelf.clientWidth+1))
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await first.hover();await wait(230);assert(Math.abs(await lift()-1)<.001)
 await r.evaluate(()=>shelf.children[0].focus())
 await p.keyboard.press('ArrowDown')
 assert(await ev(()=>selection===gridCols&&document.activeElement===shelf.children[selection]))
 await p.keyboard.press('ArrowUp')
 assert(await ev(()=>selection===0))
 await p.emulateMedia({reducedMotion:'no-preference'})
 await ev(()=>$('exit26').click());await p.waitForFunction(()=>!window.recordsBridge)
 assert.deepEqual(errors,[])
 console.log('PASS Compact alignment, scroll and direct Studio return')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
