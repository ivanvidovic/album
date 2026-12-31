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
  const inspect=()=>p.evaluate(()=>{
   const pads=[...document.querySelectorAll('#pads .pad')].map(e=>e.querySelector('.bottom').innerText.trim())
   return {pads,names:[...document.querySelectorAll('#events .event')].map(e=>e.lastElementChild.textContent),images:[...document.querySelectorAll('#events .event canvas')].map(e=>e.toDataURL()),at:document.querySelector('#position').textContent}
  })
  const load=async(which,n)=>{
   await p.click('#mapSong');await p.click('.mapSourceMenu summary');await p.locator('.mapSources button').nth(which).click()
   await p.waitForFunction(n=>document.querySelectorAll('#lineTrack button').length===n,n);await idle()
   return inspect()
  }
  await p.goto(url+'?canvas');await idle()
  const bloom=await inspect()
  assert.equal(bloom.names[0],'Anemone')
  assert.equal(bloom.names.at(-1),'Anemone')
  if(process.env.AVS){
   await p.setInputFiles('#projectFile',process.env.AVS)
   await p.waitForFunction(()=>document.querySelectorAll('#lineTrack button').length===45)
   await idle()
   const first=await inspect()
   console.log('Before and after',bloom.names,first.names,'unchanged pixels at',first.images.flatMap((data,i)=>data===bloom.images[i]?[i]:[]))
   assert.deepEqual(first.names,['Cover','Cliffs','Poppies','Motel','Poppies','Butterfly','Poppies','Cover'])
   assert.equal(first.at,'00:00:00')
   assert(first.images.every((v,i)=>v!==bloom.images[i]))
   assert.equal(first.images[0],first.images.at(-1))
   await p.click('#mapSong')
   assert.match(await p.locator('.partList .mapLook').first().textContent(),/Cover/)
   assert.match(await p.locator('.partList .mapLook').last().textContent(),/Cover/)
   await p.click('#sheetClose')
   const again=await load(2,10)
   assert.deepEqual(again,bloom)
   assert.deepEqual(await load(0,45),first)
   await p.reload();await idle()
   assert.deepEqual(await inspect(),first)
   console.log('PASS every thumbnail, name, Song Map and frame zero in both directions and reload')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
