// Local-only browser fixture. No project or audio is sent to a server.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const root=path.resolve(process.env.STUDIO_ROOT||path.join(__dirname,'..')),url='https://studio-fixture.github.io/album/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--mute-audio','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1344,height:860}}),errors=[]
  p.setDefaultTimeout(140000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.route('**/*',route=>{
   const req=route.request(),u=req.url()
   if(!u.startsWith(url)||req.method()!=='GET')return route.abort()
   const f=path.resolve(root,decodeURIComponent(new URL(u).pathname.slice(7))||'index.html')
   return f.startsWith(root+'/')?route.fulfill({path:f}):route.abort()
  })
  const idle=()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
  await p.goto(url+'?canvas&demo');await idle()
  await p.click('#tab-motion')
  await p.locator('#events .event .cueMode').nth(1).click()
  await p.keyboard.press('Escape')
  const stamp=()=>p.textContent('#position'),start=await stamp()
  const tile=p.locator('#cutType [data-value="ink"]')
  await tile.hover()
  await p.waitForFunction(()=>document.querySelector('#cutType [data-value=ink] svg').style.clipPath)
  for(const cut of ['ink','ink','tear']){
   await p.click('#cutType [data-value='+cut+']')
   assert.equal(await stamp(),start)
   assert(await p.isHidden('#previewExit'))
   assert.equal(await p.locator('#cutType').getAttribute('data-value'),cut)
  }
  await p.click('#listenCut');await p.waitForSelector('#previewExit')
  await p.click('#previewExit');assert.equal(await stamp(),start)
  await p.click('#play')
  await p.click('#cutType [data-value=step]')
  assert.equal(await p.getAttribute('#play','aria-label'),'Pause')
  assert(await p.isHidden('#previewExit'))
  await p.click('#play')
  console.log('PASS Studio silent selection, reselection, playing and explicit audition')
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=await (await p.waitForSelector('#recFrame')).contentFrame()
  await r.waitForFunction(()=>ready&&!shuttle&&!busy)
  await r.evaluate(()=>{if(track.paused)play();$('prefs').click();window.original=host.clock.source})
  const test=async()=>{
   const result=await r.evaluate(()=>{
    const initial=[s.mode,s.index,selection,track.paused,offset,host.id()]
    for(const id of ['swaps','moods']){
     for(const [i,b] of Array.from($(id).children).entries()){
      b.click();b.click()
      const stored=JSON.parse(localStorage[key])
      if(id==='swaps'?(stored.variant!==i||stored.effect!==i):stored.byLayout[s.layout]!==+b.dataset.pack)throw Error('Preference did not persist')
      if(b.getAttribute('aria-pressed')!=='true'||busy||shuttle||formation||host.moving||$('jacket').querySelector('.echo'))throw Error('Unexpected transfer')
     }
    }
    return [initial,[s.mode,s.index,selection,track.paused,offset,host.id()],original===host.clock.source]
   })
   assert.deepEqual(result[0],result[1]);assert(result[2])
  }
  await test()
  await r.evaluate(()=>{if(!track.paused)play();window.original=host.clock.source})
  const at=await r.evaluate(()=>track.currentTime)
  await test()
  for(const bank of ['swaps','moods']){
   for(let i=0;i<4;i++){
    const sel='#'+bank+' button:nth-child('+(i+1)+')'
    const el=r.locator(sel)
    const resting=await el.locator('svg').innerHTML()
    await el.hover()
    await r.waitForFunction(([s,old])=>document.querySelector(s+' svg').innerHTML!==old,[sel,resting],{timeout:4000})
    await p.mouse.move(40,140)
    await r.waitForFunction(([s,old])=>document.querySelector(s+' svg').innerHTML===old,[sel,resting],{timeout:2000})
    assert.equal(await el.locator('svg').innerHTML(),resting)
   }
  }
  assert.equal(await r.evaluate(()=>track.currentTime),at)
  const icon=r.locator('#moods button').last()
  await icon.hover();await p.waitForTimeout(940)
  await r.waitForFunction(()=>!document.querySelector('#moods button:last-child path').hasAttribute('stroke-opacity'),null,{timeout:1800})
  assert.equal(await icon.locator('path').getAttribute('stroke-opacity'),null)
  console.log('PASS eight miniature previews, interrupted return, paused playhead and saved preferences')
  for(const [width,height] of [[1440,900],[1280,720],[1024,660],[820,610],[590,430],[390,844],[320,568],[844,390],[540,480],[1920,1080]]){
   await p.setViewportSize({width,height})
   await r.waitForFunction(([w,h])=>stage.clientWidth===w&&stage.clientHeight===h,[width,height])
   await r.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   const checks=await r.evaluate(()=>{
    const b=settings.getBoundingClientRect()
    const buttons=[...settings.querySelectorAll('button:not([hidden]),input:not([hidden]),label')]
    return [b.left>=0&&b.right<=innerWidth+1&&b.top>=0&&b.bottom<=innerHeight+1,settings.scrollHeight<=settings.clientHeight+1,settings.scrollWidth<=settings.clientWidth+1,
      buttons.every(el=>{const q=el.getBoundingClientRect();return q.top>=b.top&&q.bottom<=b.bottom+1&&q.left>=b.left&&q.right<=b.right+1&&q.height>0&&el.scrollWidth<=el.clientWidth+1})]
   })
   assert(checks.every(Boolean),[width,height,...checks].join(' '))
   if(process.env.AVS_SHOTS&&[1440,820,320].includes(width))await r.locator('aside').screenshot({path:process.env.AVS_SHOTS+'/panel-'+width+'.png'})
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await r.evaluate(()=>$('theme').click())
  const quiet=r.locator('#swaps button').first()
  const still=await quiet.innerHTML();await quiet.hover();await p.waitForTimeout(200)
  assert.equal(await quiet.innerHTML(),still)
  console.log('PASS fit at 10 sizes, reduced motion')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await r.evaluate(()=>{hide();mode('browse')})
  await r.waitForFunction(()=>s.mode==='browse'&&!shuttle&&!busy&&!formation)
  await r.evaluate(()=>{$('prefs').click();window.original=host.clock.source})
  await test()
  await r.evaluate(()=>{$('designs').children[0].click()})
  await r.waitForFunction(()=>styleB===0&&!formation&&!shuttle&&!settling)
  await test()
  await r.evaluate(()=>{hide();mode('play')})
  await r.waitForFunction(()=>s.mode==='play'&&!shuttle&&!busy)
  for(let i=0;i<4;i++){
   const before=await r.evaluate(i=>{$('swaps').children[i].click();const was=host.id();change(s.index+1,false);return was},i)
   await r.waitForFunction(was=>!busy&&!switching&&was!==host.id()&&!$('jacket').querySelector('.echo')&&pull===0,before)
  }
  console.log('PASS Grid and Rail stationary on preset selection, four real track changes')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
