const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--mute-audio','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:950}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  const u=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/');u.search='?canvas&demo'
  await p.goto(u.href);await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:120000})
  p.setDefaultTimeout(12000)
  await p.click('#projectMenu')
  await p.locator('.collectionTitle button').nth(1).click()
  await p.waitForFunction(()=>document.querySelectorAll('.projectWall .openTile').length===31)
  assert.match(await p.locator('.projectWall .openTile').first().innerText(),/Night Bloom/)
  await p.click('#sheetClose')
  await p.locator('#lineTrack button').first().click()
  await p.keyboard.press('Space')
  await p.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Pause')
  await p.keyboard.press('Space')
  assert.equal(await p.locator('#lineTrack button').count(),10)
  console.log('PASS 31 examples, Space on a selected lyric')
  await p.locator('#events .event').nth(1).click()
  await p.click('#timingShortcut')
  await p.waitForSelector('#sheetContent.arrange')
  await p.click('#sheetClose')
  await p.click('#tab-surface')
  assert.equal(await p.locator('.materialSamples button canvas').count(),4)
  await p.locator('.materialSamples button').last().click()
  assert.equal(await p.evaluate(()=>document.activeElement.id),'materialDials-grain')
  await p.click('#tab-type')
  await p.locator('#typeSource button').first().click()
  await p.locator('#lyricMotion button').filter({hasText:'Marquee'}).click()
  await p.fill('#line','Test the same line in every font')
  assert.equal(await p.textContent('#specimen'),'Test the same line in every font')
  await p.locator('#line').blur()
  for(const [width,height] of [[1440,950],[1280,800],[1100,768],[1024,700],[1920,1080]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(240)
   const result=await p.evaluate(()=>{
    const rect=x=>x.getBoundingClientRect(),get=s=>document.querySelector(s)
    const rails=[...document.querySelectorAll('#sizeDials input,#motionDetail input')].filter(e=>e.clientWidth).map(e=>[rect(e).left,rect(e).right])
    const collisions=[...document.querySelectorAll('#type .chainDial')].filter(e=>e.clientWidth&&e.querySelector('button.revert')&&rect(e.querySelector('button.revert')).right>rect(e.querySelector('button.linkControl')).left).length
    const hit=[...document.querySelectorAll('.transport button')].filter(e=>e.clientWidth&&!e.disabled).filter(e=>{const r=rect(e);return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(e=>e.id)
    return {rails,collisions,hit,overlap:rect(get('#specimen')).bottom-rect(get('#faces')).top}
   })
   console.log(width,JSON.stringify(result))
   assert.equal(result.rails.length,5)
   for(const [x,y] of result.rails){assert(Math.abs(x-result.rails[0][0])<1&&Math.abs(y-result.rails[0][1])<1&&y-x>60)}
   assert.equal(result.collisions,0);assert(result.overlap<=0);assert.deepEqual(result.hit,[])
  }
  assert.deepEqual(errors,[])
  console.log('PASS Timing Link, material samples, type preview and aligned rails')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
