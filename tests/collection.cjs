// Clean, isolated local profile. No project or player state from a personal browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname))throw Error('Local Studio required')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:1270,height:875}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
  p.setDefaultTimeout(50000)
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  url.search='?canvas'
  await p.goto(url.href);await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('#projectMenu')
  const list=p.locator('.listing')
  assert.equal(await list.getAttribute('aria-pressed'),'true')
  await list.click();assert.equal(await list.getAttribute('aria-pressed'),'false')
  await list.click();await p.keyboard.press('Escape')
  await p.click('#outputs');await p.click('[data-board=canvas]')
  const grip=p.locator('.trim28 [data-edge=out]')
  await grip.scrollIntoViewIfNeeded()
  assert.equal((await grip.boundingBox()).height,34)
  const end=Number(await grip.getAttribute('aria-valuenow'))
  await grip.press('ArrowLeft');assert.equal(await grip.getAttribute('aria-valuenow'),String(end-1))
  await grip.press('ArrowRight');assert.equal(await grip.getAttribute('aria-valuenow'),String(end))
  await p.keyboard.press('End')
  const enter=async()=>{
   await p.click('#recordsOpen')
   await p.waitForFunction(()=>window.recordsBridge&&!recordsBridge.loading&&!recordsBridge.moving)
   return p.frames()[1]
  }
  const show=async()=>{await p.mouse.move(156,1);await p.waitForTimeout(450)}
  const browse=async r=>{
   await show()
   await p.click('#recBrowse');await r.waitForFunction(()=>s.mode==='browse'&&!shuttle)
  }
  const leave=async r=>{
   await show()
   await p.click('#recordsOpen');await r.waitForFunction(()=>stage.classList.contains('direct'))
   assert.equal(await r.evaluate(()=>[s.mode,getComputedStyle($('disc')).visibility].join('/')),'browse/hidden')
   await p.waitForFunction(()=>!window.recordsBridge)
  }
  let r=await enter()
  assert(await r.evaluate(()=>host.clock.playing&&host.clock.time<6))
  await browse(r)
  assert.deepEqual(await r.evaluate(()=>[s.count,albums.filter(a=>!a.example).map(a=>a.id)]),[13,['american-fable-take-6b']])
  await show();await p.click('#recPrefs')
  await r.click('aside summary');await r.locator('#mockCount').evaluate(e=>{e.value=30;e.dispatchEvent(new Event('change'))})
  await r.waitForFunction(()=>pool.length===31)
  await r.click('#mockups')
  await r.waitForFunction(()=>s.count===1&&$('shelves').children.length===1)
  await p.evaluate(()=>{window.original=recordsBridge.clock.source})
  await leave(r)
  console.log('PASS single real project, 30 examples, direct Studio return')
  r=await enter()
  assert(await p.evaluate(()=>window.original===recordsBridge.clock.source))
  await browse(r)
  assert.equal(await r.evaluate(()=>s.count),1)
  await r.click('#shelves button',{button:'right'})
  await r.click('#removeRecord')
  assert.equal(await r.evaluate(()=>s.count),0)
  await show();await p.click('#recPrefs');await r.click('aside summary');await r.click('#mockups')
  await r.waitForFunction(()=>s.count===30&&pool.length===30)
  await r.click('#close');await r.click('#load')
  await r.waitForFunction(()=>!shuttle&&!switching&&s.mode==='play'&&albums[s.index].example)
  assert.equal(await r.evaluate(()=>host.id()),'edition-0')
  assert(await r.evaluate(()=>track.duration>43&&track.duration<45&&host.clock.playing))
  await browse(r);await leave(r)
  await p.click('#projectMenu')
  assert(await list.isHidden())
  assert.deepEqual(errors,[])
  console.log('PASS persistent membership, empty shelf, example playback, continuous audio source')
 }finally{await b.close()}
})()
