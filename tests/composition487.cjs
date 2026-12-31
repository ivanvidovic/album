// Run against an isolated profile. Screenshots are optional and local.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await browser.newPage({viewport:{width:1420,height:910},deviceScaleFactor:Number(process.env.DPR||1)})
 p.setDefaultTimeout(85000)
 const root='studio.beta2.american-fable.',errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 await p.addInitScript(k=>localStorage.setItem(k+'quality','"low"'),root)
 const wait=t=>p.waitForTimeout(t),shot=async id=>{if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/'+id+'.jpg',quality:93})}
 const ready=()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
 const open=async()=>{
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1]
  await r.waitForFunction(()=>ready&&!shuttle)
  return r
 }
 const origin=async()=>{
  await ready();await wait(500)
  assert.equal(await p.textContent('#position'),'00:00:00')
  assert.equal(await p.locator('#scroll').evaluate(e=>e.scrollLeft),0)
  assert.equal(await p.locator('#play').getAttribute('data-icon'),'play')
 }
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
 await origin()
 for(let i=0;i<3;i++)await p.click('#zoomIn')
 await p.click('#songEnd')
 await p.locator('#scroll').evaluate(e=>{e.scrollLeft=e.scrollWidth})
 await wait(690)
 const desk=()=>p.evaluate(k=>JSON.parse(localStorage[k+'desk:'+JSON.parse(localStorage[k+'track'])]),root)
 const last=await desk()
 console.log('Stored desk',last?.frame,last?.timeline)
 assert(last.frame>5000&&last.timeline.start>.1)
 await p.reload();await origin()
 const fresh=await desk()
 assert(Math.abs(fresh.timeline.zoom-last.timeline.zoom)<.01)
 console.log('PASS parked master and retained zoom',fresh.timeline)
 let r=await open()
 const ev=(f,arg)=>r.evaluate(f,arg)
 await ev(()=>{track.pause();track.currentTime=38.5;fader.value=.73;fader.dispatchEvent(new Event('input'))})
 const level=()=>ev(()=>[+fader.value,parseFloat(fader.style.getPropertyValue('--fill')),s.level,track.muted,host.clock.volume])
 await r.click('#mute')
 assert(await ev(()=>track.muted&&host.clock.volume===0))
 await r.waitForFunction(()=>!faderFrame)
 assert.deepEqual(await level(),[0,0,.73,true,0])
 await shot('silent487')
 await p.keyboard.press('m')
 await r.waitForFunction(()=>!track.muted&&!faderFrame)
 assert.deepEqual(await level(),[.73,73,.73,false,.73])
 const ok=await ev(async()=>{
  let endpoints=[]
  for(let i=0;i<5;i++){
   $('mute').click()
   await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)))
   endpoints.push(Math.abs(parseFloat(fader.style.getPropertyValue('--fill'))-100*fader.value)<1e-4)
  }
  fader.value=.42;fader.dispatchEvent(new Event('input'))
  return endpoints.every(Boolean)
 })
 assert(ok);await wait(360)
 assert.deepEqual(await level(),[.42,42,.42,false,.42])
 console.log('PASS mute, keyboard, rapid reversal, manual level')
 const state=await ev(()=>{
  const saved=rectLocal($('jacket')).join('/')
  for(let i=0;i<8;i++){
   $('designs').children[i].click()
   $('moods').children[i%4].click()
   if(shuttle||formation||s.mode!=='play'||!track.paused||s.layout!==i||rectLocal($('jacket')).join('/')!==saved)throw Error('Layout changed visible player')
  }
  return [s.layout,track.currentTime,JSON.parse(localStorage.getItem(key)).layout]
 })
 assert.deepEqual(state,[7,38.5,7])
 const gridPath=async(size)=>{
  const [width,height]=size
  await p.setViewportSize({width,height});await wait(680)
  await ev(async()=>{await ensureCovers();window.oldPose=[rectLocal($('jacket')),rectLocal($('disc'))];mode('browse');for(const a of shuttle.group){a.pause();a.currentTime=0}})
  const measure=t=>ev(t=>{
   for(const a of shuttle.group)a.currentTime=t*host.gridDuration
   const j=rectLocal($('jacket')),d=rectLocal($('disc')),[j0,d0]=oldPose
   const dx=(d[0]-j[0])/j[2],dy=(d[1]-j[1])/j[2],x=(d0[0]-j0[0])/j0[2],y=(d0[1]-j0[1])/j0[2]
   const opacity=Number(getComputedStyle($('disc')).opacity)
   return {t,travel:(dx*x+dy*y)/(x*x+y*y),skew:Math.abs(dx*y-dy*x),ratio:d[2]/j[2],ref:d0[2]/j0[2],opacity,j,d,j0,d0}
  },t)
  let prev=2,worst=0
  for(const t of [0,.05,.12,.19,.26,.33,.40,.45,.475,.5,.535,.6,.72,.86,.95,1]){
   const z=await measure(t)
   if(!t)for(let i=0;i<3;i++)assert(Math.max(Math.abs(z.j[i]-z.j0[i]),Math.abs(z.d[i]-z.d0[i]))<1,JSON.stringify(z))
   assert(z.skew<.002&&z.travel<=prev+.001&&Math.abs(z.ratio-z.ref)<.003,JSON.stringify(z))
   if(t>=.5)assert(Math.abs(z.travel)<.002,JSON.stringify(z))
   if(t<=.45)assert(z.opacity>.99)
   if(t>=.535)assert(z.opacity===0)
   worst=Math.max(worst,z.skew*z.j[2]);prev=z.travel
   if([0,.19,.33,.45,.5,.6,.72,.86,1].includes(t)&&width===1420)await shot('return'+Math.round(t*100))
  }
  await ev(()=>{for(const a of shuttle.group)a.finish()})
  await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
  await ev(()=>mode('play'));await r.waitForFunction(()=>!shuttle&&s.mode==='play')
  assert.equal(await ev(()=>track.currentTime),38.5)
  console.log('PASS attached disc',size,'maximum cross-axis deviation',worst)
 }
 for(const size of [[1420,910],[390,844],[834,1194],[2160,930]])await gridPath(size)
 await p.setViewportSize({width:1420,height:910});await wait(500)
 await ev(()=>host.gallery($('appearance')))
 const panel=p.locator('#appearance44')
 await panel.waitFor({state:'visible'})
 await panel.getByLabel('Ghost Ranch',{exact:true}).first().click()
 await p.mouse.move(46,450)
 const gallery=async()=>{
  await wait(2100)
  const mode=await p.evaluate(()=>document.documentElement.dataset.theme)
  await shot('samples-'+mode)
  assert(await panel.locator('canvas').count()>40)
  return mode
 }
 const a=await gallery()
 await ev(()=>host.toggleTheme())
 assert.notEqual(await gallery(),a)
 await ev(()=>{host.closeLooks();$('mute').click();$('exit26').click()})
 await p.waitForFunction(()=>!window.recordsBridge)
 assert.equal(await p.textContent('#position'),'00:38:12')
 await p.reload();await origin()
 r=await open()
 assert.deepEqual(await level(),[0,0,.42,true,0])
 assert.equal(await ev(()=>styleB),7)
 await r.click('#mute');await r.waitForFunction(()=>!faderFrame)
 assert.deepEqual(await level(),[.42,42,.42,false,.42])
 assert.deepEqual(errors,[])
 console.log('PASS both galleries, saved settings, retained position between screens, reset on reopen')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
