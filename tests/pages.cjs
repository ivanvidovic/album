const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs')
// Offline fixture. The browser cannot contact GitHub or upload the user's project.
// With Playwright installed, use node tests/pages.cjs [demo|records|rehearsal].
// These smoke tests require only the public demo and example materials.
const home='https://studio-fixture.github.io/album/'
const src=path.resolve(__dirname,'..')
const section=process.argv[2]||'demo'
const report=(...a)=>console.log(new Date().toISOString().slice(11,19),...a)
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--mute-audio','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--hide-scrollbars']})
 try{
  const p=await b.newPage({viewport:{width:1344,height:860}})
  p.setDefaultTimeout(140000)
  const errors=[],audio=[];let interrupted,attempts=0;const foreign=[]
  p.on('pageerror',e=>{errors.push(e.message);report('ERROR',e.stack?.slice(0,480))})
  p.on('response',res=>{if(res.status()>=400){errors.push(res.url());report(res.status(),res.url())}})
  p.on('console',m=>{if(m.type()==='error')report(m.type(),m.text().slice(0,265))})
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.route('**/*',route=>{
   const url=route.request().url(),u=new URL(url)
   if(!url.startsWith(home)||route.request().method()!=='GET'){errors.push('unexpected '+url);return route.abort()}
   if(/american-fable|Lowdrag-Narrow|road-test|eye\.webp/.test(u.pathname))foreign.push(u.pathname)
   if(section==='rehearsal'&&u.pathname.includes('/albums/american-fable/art/')&&u.pathname.endsWith('.png')){
    if(!interrupted){interrupted=u.pathname;return route.abort('failed')}
    if(u.pathname===interrupted&&u.searchParams.get('retry')==='1')attempts++
   }
   const file=path.join(src,decodeURIComponent(u.pathname.slice(7).replace(/^preview\//,''))||'index.html')
   if(!file.startsWith(src+'/')||!fs.existsSync(file)){errors.push('missing '+url);return route.fulfill({status:404})}
   if(/\.(mp3|wav)$/.test(file))audio.push(u.pathname)
   return route.fulfill({path:file})
  })
  const boot=async(q='')=>{
   await p.goto(home+q)
   await p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
   report('boot',await status())
  }
  const status=()=>p.evaluate(()=>[document.querySelector('#songTitle').textContent,document.querySelectorAll('#lineTrack button').length,document.querySelector('#audioName').textContent,document.querySelector('#play').getAttribute('aria-label'),document.body.innerText.match(/\d\d:\d\d:\d\d\s*\/\s*\d\d:\d\d:\d\d/)?.[0]])
  const lines=n=>p.waitForFunction(n=>document.querySelectorAll('#lineTrack button').length===n,n)
  await boot(section==='rehearsal'?'?rehearsal&canvas':'?canvas')
  if(section==='rehearsal'){
   await lines(36);assert.deepEqual(audio,[]);assert.ok(interrupted);assert.equal(attempts,1)
  }else{
   await lines(10);assert.deepEqual(audio,['/album/assets/audio/night-bloom.mp3'])
   await p.keyboard.press('Space');await p.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Pause')
   await p.waitForTimeout(700);report('playing',await status());await p.keyboard.press('Space')

  }
  if(section==='demo'){
   const item=p.locator('#lineTrack button').first()
   const before=await item.textContent()
   await item.click()
   await p.keyboard.press('Space')
   await p.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')==='Pause')
   await p.keyboard.press('Space')
   assert.equal(await item.textContent(),before)
   await boot('preview/?canvas')
   assert.ok(await p.evaluate(()=>document.title.includes('Preview')))
   await lines(10);assert.deepEqual(foreign,[])
   report('live + preview start without legacy media')
  }
  if(section==='records'){
   await p.click('#recordsOpen')
   await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
   report('records',await p.evaluate(()=>[recordsBridge.examples.length,recordsBridge.id()]))
   assert.equal(await p.evaluate(()=>recordsBridge.examples.length),30)
   await p.keyboard.press('g')
   const tile=p.locator('.samples83 .sample83')
   await tile.nth(3).waitFor({timeout:8000})
   const style=()=>p.evaluate(()=>{const v=recordsBridge.appearance();return [v.styled,v.p,v.w]})
   const start=await style()
   const a=await tile.nth(1).boundingBox(),b=await tile.nth(2).boundingBox()
   await tile.nth(1).hover();await p.waitForTimeout(270)
   const first=await style();assert.notDeepEqual(first,start)
   await p.mouse.move((a.x+a.width+b.x)/2,a.y+a.height/2)
   await p.waitForTimeout(300);assert.deepEqual(await style(),first)
   await p.evaluate(()=>{const d=document.querySelector('#recFrame').contentDocument
    window.blends=0;new MutationObserver(()=>{if(d.querySelector('#previousInk'))window.blends++}).observe(d.querySelector('#wave'),{childList:true})
   })
   await tile.nth(2).hover()
   await p.waitForTimeout(260);assert.notDeepEqual(await style(),first)
   await p.mouse.move(10,120)
   await p.waitForTimeout(350);assert.deepEqual(await style(),start)
   assert.ok(await p.evaluate(()=>window.blends>=2))
   assert.equal(await p.frameLocator('#recFrame').locator('#previousInk').count(),0)
   await p.keyboard.press('Escape')
   report('swatches hold through gaps, blend, restore, release layer')
   await p.evaluate(async()=>{await recordsBridge.open(recordsBridge.examples[0].id)})
   assert.equal(await p.evaluate(()=>recordsBridge.id()),'edition-0')
   report('edition ok',await status())
   await p.evaluate(async()=>{await recordsBridge.open(recordsBridge.examples[1].id)})
   assert.equal(await p.evaluate(()=>recordsBridge.id()),'edition-1')
   await p.evaluate(async()=>{await recordsBridge.open(recordsBridge.examples[28].id)})
   assert.equal(await p.evaluate(()=>recordsBridge.id()),'edition-28-undertow')
   await p.evaluate(async()=>{await recordsBridge.open('night-bloom')})
   assert.equal(await p.evaluate(()=>recordsBridge.id()),'night-bloom')
  }
  assert.deepEqual(errors,[])
  assert.ok(audio.every(u=>/^\/album\/(preview\/)?(assets\/audio\/night-bloom|albums\/editions\/(\d+|undertow))\.mp3$/.test(u)))
  if(section==='records')for(const id of ['0','1','undertow'])assert.ok(audio.includes('/album/albums/editions/'+id+'.mp3'))
  report('PASS',section)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
