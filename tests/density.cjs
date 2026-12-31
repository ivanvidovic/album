// Exercise all formats in a fresh, isolated context. Optional high DPI and WebGL.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Local Studio required')
;(async()=>{
 const gl=!!process.env.GL_TEST,dpr=Number(process.env.TEST_DPR||1)
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:gl?[]:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1120,height:720},deviceScaleFactor:dpr,reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)})
 p.setDefaultTimeout(60000)
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 if(!gl)url.search='?canvas'
 await p.goto(url.href)
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.click('[data-view=both]');await p.click('#outputs')
 const ids=process.env.FORMATS?.split(',')||await p.locator('#outputDock [data-board]').evaluateAll(nodes=>nodes.map(n=>n.dataset.board))
 assert(ids.length)
 console.log(await p.locator('#renderer').textContent(),dpr,ids)
 const toggle=p.locator('#recordsOpen')
 const here=await toggle.boundingBox()
 assert(Math.abs(here.y+here.height/2-(await p.locator('.bar').boundingBox()).height/2)<1)
 for(const id of ids){
  await p.click('[data-board='+id+']')
  const initial=await p.evaluate(id=>{
   const hero=window.originCanvas=document.getElementById(id==='youtube'?'art':'vertical')
   return [hero.width,hero.height]
  },id)
  await toggle.click()
  await p.waitForFunction(()=>window.recordsBridge&&!window.recordsBridge.moving&&window.lastPassage?.direction==='in')
  const info=await p.evaluate(()=>{
   const c=window.recordsBridge.surface
   const j=c.parentElement
   return [c===window.originCanvas,c.width,c.height,j.clientWidth,devicePixelRatio,performance.memory?.usedJSHeapSize]
  })
  console.log(id,initial,info)
  assert(info[0])
  assert(Math.min(info[1],info[2])>=info[3]*info[4])
  assert.deepEqual(await toggle.boundingBox(),here)
  await toggle.click();await p.waitForFunction(()=>!window.recordsBridge)
  assert(await p.evaluate(()=>window.originCanvas.isConnected&&window.originCanvas.ownerDocument===document))
  assert.equal(await p.locator('#recFrame').count(),0)
 }
 assert.deepEqual(errors,[])
 console.log('PASS live surface, density, switch position and return for',ids.length,'formats')
 }finally{await b.close()}
})()
