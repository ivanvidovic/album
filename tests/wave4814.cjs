// Local-only browser fixture. No project or audio is sent to a server.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const root=path.resolve(process.env.STUDIO_ROOT||path.join(__dirname,'..')),url='https://studio-fixture.github.io/album/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--mute-audio','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1344,height:860}}),errors=[]
  p.setDefaultTimeout(75000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.route('**/*',route=>{
   const req=route.request(),u=req.url()
   if(!u.startsWith(url)||req.method()!=='GET')return route.abort()
   const f=path.resolve(root,decodeURIComponent(new URL(u).pathname.slice(7))||'index.html')
   return f.startsWith(root+'/')?route.fulfill({path:f}):route.abort()
  })
  const idle=()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
  const key='studio.beta2.american-fable.'
  const boot=async()=>{
   await p.goto(url+'?canvas&demo');await idle()
   await p.click('#recordsOpen')
   await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
   await p.evaluate(()=>recordsBridge.pause())
   await p.frameLocator('#recFrame').locator('#bars').waitFor()
  }
  const style=()=>p.evaluate(()=>{const {styled,p,w}=recordsBridge.appearance();return [styled,p,w]})
  const toggle=async on=>{
   await p.keyboard.press('w')
   await p.waitForFunction(on=>recordsBridge.appearance().styled===on,on,{timeout:10000})
  }
  await boot()
  assert.deepEqual(await style(),[false,0,34])
  console.log('PASS Standard on first visit')
  await toggle(true)
  const picked=await style()
  assert.deepEqual(picked,[true,6,0])
  await boot()
  assert.deepEqual(await style(),picked)
  console.log('PASS explicit album artwork survives reopening')
  await toggle(false)
  await boot()
  assert.deepEqual(await style(),[false,0,34])
  await toggle(true)
  assert.deepEqual(await style(),picked)
  // Reproduce a 48.13 factory profile. A deliberate choice has a last-theme record.
  await p.evaluate(k=>localStorage.removeItem(k+'timeline.last.night-bloom'),key)
  await boot()
  assert.deepEqual(await style(),[false,0,34])
  console.log('PASS persisted Standard, last theme recall, unselected 48.13 starter migration')
  await p.keyboard.press('g')
  await p.locator('.samples83 .sample83').nth(2).click()
  await p.keyboard.press('Escape')
  const chosen=await style()
  assert(chosen[0]&&chosen[1]!==6)
  await boot()
  assert.deepEqual(await style(),chosen)
  await p.evaluate(()=>recordsBridge.open(recordsBridge.examples[0].id))
  assert.equal((await style())[0],false)
  await p.evaluate(()=>recordsBridge.open('night-bloom'))
  assert.deepEqual(await style(),chosen)
  console.log('PASS per-record swatch, neutral example and return')
  await p.keyboard.press('g')
  await p.getByRole('button',{name:'All Albums',exact:true}).click()
  await p.keyboard.press('Escape')
  await p.evaluate(()=>recordsBridge.open(recordsBridge.examples[1].id))
  assert.deepEqual(await style(),chosen)
  await toggle(false)
  await boot()
  assert.equal((await style())[0],false)
  console.log('PASS explicit shared theme, then shared Standard')
  // Let the older recording finish last to exercise the project selection race.
  const rapid=await p.evaluate(async()=>{
   const bridge=recordsBridge,[old,last]=bridge.examples.slice(20,22)
   const read=window.fetch
   let release,blocked=false
   const gate=new Promise(r=>release=r)
   window.fetch=async (input,...opts)=>{
    if(String(input).endsWith('/'+old.edition+'.mp3')){blocked=true;await gate}
    return read(input,...opts)
   }
   try{
    const slow=bridge.open(old.id)
    await bridge.open(last.id)
    release();await slow
    return [blocked,bridge.id()===last.id,bridge.clock.frame,bridge.timelineState().edition===last.edition]
   }finally{release();window.fetch=read}
  })
  assert.deepEqual(rapid,[true,true,0,true])
  console.log('PASS delayed project cannot replace a later choice')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
