// Inspect real pointer gestures in a temporary browser profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 const wait=t=>p.waitForTimeout(t),L=s=>p.locator(s)
 const shot=async name=>{if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/'+name+'.png'})}
 p.setDefaultTimeout(28000)
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
 await wait(370);await shot('opening')
 await p.click('#tab-motion');await p.click('#skyOpen')
 const track=L('#pick-skyOffset'),box=await track.boundingBox()
 const [x,y,w]=await track.evaluate(r=>{
  const a=r.getBoundingClientRect(),k=parseFloat(getComputedStyle(r).getPropertyValue('--handle'))
  return [a.left+k/2,a.top+a.height/2,a.width-k]
 })
 const go=(fraction)=>p.mouse.move(x+w*fraction,y)
 const n=async()=>+(await track.inputValue())
 console.log('Offset',box,await n())
 await go(.505);await p.mouse.down()
 assert.equal(await n(),50)
 assert(await track.evaluate(r=>r.parentElement.classList.contains('atStop')))
 await p.mouse.up()
 await p.keyboard.down('Shift');await go(.5);await p.mouse.down()
 await p.mouse.move(x+w*.5+10,y);await p.mouse.up();await p.keyboard.up('Shift')
 assert.equal(await n(),50.2)
 await track.hover();await p.mouse.wheel(0,-100);await wait(480)
 assert((await n())>50.2)
 const output=L('#pick-skyOffset + output')
 await output.click();await L('.exactValue').fill('43.2');await p.keyboard.press('Enter')
 assert.equal(await n(),43.2)
 await track.evaluate(r=>{
  window.moves=[];window.changes=0
  r.addEventListener('change',()=>changes++)
  document.addEventListener('pointermove',()=>{
   if(!r.classList.contains('adjusting'))return
   moves.push([r.value,r.nextElementSibling.textContent,parseFloat(r.style.getPropertyValue('--inertia'))||0])
  },true)
 })
 await go(.432);await p.mouse.down();await go(.83);await go(.29);await p.mouse.up()
 const data=await p.evaluate(()=>[moves,changes]);console.log('in motion',data)
 assert(data[0].every(([v,label,d])=>label===v+'%'&&Math.abs(d)<=4))
 assert(data[0].some(a=>Math.abs(a[2])>.5));assert.equal(data[1],1)
 const final=await n();await wait(190)
 assert.equal(await n(),final);assert.equal(await track.evaluate(r=>r.style.getPropertyValue('--inertia')),'')
 await track.dblclick();assert.equal(await n(),0)
 const finger=await p.context().newCDPSession(p)
 for(const [type,u] of [['touchStart',0],['touchMove',.63],['touchEnd',null]]){
  await finger.send('Input.dispatchTouchEvent',{type,touchPoints:u===null?[]:[{x:x+w*u,y}]})
 }
 await wait(130);assert(await n()>5)
 await p.click('#dismiss')
 console.log('PASS detent, fine drag, wheel, entry, feedback, reset and touch')
 await p.click('#recordsOpen')
 await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=p.frames()[1],ev=fn=>r.evaluate(fn)
 await r.waitForFunction(()=>ready&&!shuttle&&sweep===1)
 await ev(()=>{if(!track.paused)play();chooseLayout(7)})
 await p.mouse.move(50,1);await wait(450)
 const toggle=L('#recPlayer')
 const face=()=>p.evaluate(()=>{
  const face=document.querySelector('#recLeft .viewFace'),plate=face.getBoundingClientRect(),a=document.querySelector('#recLeft [aria-pressed=true]').getBoundingClientRect()
  return [plate.left-a.left,plate.width-a.width,getComputedStyle(face,':before').translate]
 })
 const press=async()=>{await toggle.click({timeout:4000});await wait(65)}
 console.log('plate before',await face())
 await toggle.hover();await wait(200);await shot('switch')
 await press()
 // On a cold visit the first cover proofs can still be in flight.
 await r.waitForFunction(()=>shuttle&&!shuttle.destination)
 assert(await ev(()=>shuttle.currentTime<shuttle.effect.getTiming().duration))
 await press();assert(await ev(()=>!shuttle?s.mode==='play':shuttle.destination))
 await r.waitForFunction(()=>!shuttle&&s.mode==='play');await wait(270)
 console.log('plate after reversal',await face())
 await press()
 await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
 const landed=await face();console.log('Landing',landed)
 assert(Math.abs(landed[0])<.55&&Math.abs(landed[1])<.55)
 await shot('landed')
 console.log('PASS both directions from Player button, early reversal, resting alignment',landed)
 for(const i of [0,1,2,3,4,5,6]){
  for(const id of [i,7]){
   const info=await r.evaluate(id=>{
    pick(id)
    const tracks=formation.tracks.filter(a=>a.effect.target.parentNode===shelf)
    const levels=tracks.map(a=>[...new Set(a.effect.getKeyframes().map(f=>f.zIndex))])
    const depths=tracks.map(a=>+a.effect.getKeyframes()[0].zIndex)
    const hero=tracks[depths.indexOf(Math.max(...depths))].effect.target
    for(const a of formation.tracks){a.pause();a.currentTime=722}
    return {one:levels.every(z=>z.length===1),unique:new Set(depths).size===tracks.length,front:hero.dataset.index,selection}
   },id)
   assert(info.one&&info.unique,JSON.stringify(info));assert.equal(+info.front,info.selection)
   if(id===0)await shot('layers')
   await ev(()=>{for(const a of formation.tracks)a.finish()})
   await r.waitForFunction(()=>!formation)
  }
 }
 console.log('PASS fixed, unique stack levels and selected front cover in all 14 arrangements')
 await p.mouse.move(50,1);await wait(420);await p.click('#recBrowse')
 await r.waitForFunction(()=>!shuttle&&s.mode==='play')
 await ev(()=>{while(s.repeat!==2)$('repeat').click()})
 assert(await r.locator('#repeat path').evaluate(el=>el.getAttribute('d')===icons.repeatOne))
 await p.mouse.move(65,1);await wait(320);await shot('repeat')
 await p.click('#recRotate')
 await wait(680);assert.equal(await ev(()=>s.angle),1)
 await ev(()=>rotate(-1));await wait(680)
 await ev(()=>host.gallery($('appearance')))
 const panel=L('#appearance44'),click=async label=>panel.getByLabel(label,{exact:true}).first().click()
 await click('All Albums');await click('Colors');await click('Sockeye')
 await p.mouse.move(70,550)
 assert.equal(await ev(()=>host.appearance().w),36)
 await click('Weaves')
 assert.equal(await panel.locator('.sample83').first().getAttribute('aria-label'),'Original Skin')
 await click('Canyon Steps');await click('Colors')
 const count=()=>panel.locator('[data-group=Salmonids] canvas').evaluateAll(cs=>cs.filter(c=>c.look.w===36).length)
 assert.equal(await count(),12)
 await click('Brook Trout');await p.mouse.move(70,530)
 assert.equal(await ev(()=>host.appearance().w),9)
 assert.equal(await panel.locator('.sample83[aria-pressed=true]').count(),1)
 await wait(750);await shot('fish')
 await click('Collections')
 assert(await panel.getByLabel('Salmonids').locator('canvas').evaluateAll(cs=>cs.length===4&&cs.every(c=>c.look.w===36)))
 await click('Salmonids');await click('Weaves');await wait(420);await shot('weaves')
 await click('Original Skin');await click('Colors');await click('Steelhead')
 await p.mouse.move(70,530);assert.equal(await ev(()=>host.appearance().w),36)
 await p.keyboard.press('Escape')
 console.log('PASS rotate, repeat, original specimens, intentional weave and first skin tile')
 await p.mouse.move(42,1);await wait(480)
 await p.emulateMedia({reducedMotion:'reduce'})
 const pauseBefore=await ev(()=>track.paused)
 await toggle.focus()
 for(const key of ['Space','Enter']){
  await toggle.press(key)
  const inGrid=key==='Space'
  await r.waitForFunction(inGrid?()=>s.mode==='browse'&&!shuttle:()=>s.mode==='play'&&!shuttle)
  assert.equal(await ev(()=>track.paused),pauseBefore)
  const [dx,dw]=await face();assert(Math.abs(dx)<.55&&Math.abs(dw)<.55)
 }
 for(const [width,height] of [[820,1060],[390,844],[1950,830]]){
  await p.setViewportSize({width,height});await wait(380)
  await p.mouse.move(20,2);await wait(320)
  const [dx,dw]=await face()
  assert(Math.abs(dx)<.55&&Math.abs(dw)<.55)
 }
 console.log('PASS keyboard toggle, reduced motion and resized plate')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
