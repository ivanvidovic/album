// Keep the selected render surface alive through arrival, rotation and return.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Local Studio required')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:800,height:1150},hasTouch:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(45000)
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 url.search='?canvas'
 await p.goto(url.href)
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 const switcher=p.locator('#recordsOpen')
 for(const [view,w,h,turn] of [['tall',800,1150,true],['wide',1150,740,false],['both',390,844,false]]){
  await p.setViewportSize({width:w,height:h});await p.click('[data-view='+view+']')
  await p.waitForTimeout(480)
  await p.evaluate(()=>{window.original=Array.from(document.querySelectorAll('#art,#vertical'))})
  await switcher.tap()
  await p.waitForFunction(()=>window.recordsBridge?.moving)
  const state=await p.evaluate(()=>{
   const side=document.querySelector('main>aside')
   return [window.original.includes(window.recordsBridge.surface),getComputedStyle(side).backgroundColor]
  })
  assert(state[0]);assert.notEqual(state[1],'rgba(0, 0, 0, 0)')
  await p.waitForFunction(()=>window.lastPassage?.direction==='in'&&!window.recordsBridge.moving)
  await p.tap('#playerGrip');await p.waitForTimeout(420)
  if(turn){await p.click('#recRotate');await p.waitForTimeout(900)}
  const j=p.frameLocator('#recFrame').locator('#jacket')
  const rect=await j.boundingBox()
  assert(Math.abs(rect.width-rect.height)<1)
  assert(await p.evaluate(()=>window.original.includes(window.recordsBridge.surface)))
  if(view==='both'){
   await p.tap('#recBrowse')
   const child=p.frameLocator('#recFrame')
   await child.locator('#stage[data-mode=browse]:not(.riding)').waitFor()
   assert.equal(await p.locator('#recBrowse').getAttribute('aria-pressed'),'true')
   await p.tap('#playerGrip');await p.waitForTimeout(410);await p.tap('#recPlayer')
   await child.locator('#stage[data-mode=play]:not(.riding)').waitFor()
   assert.equal(await p.locator('#recPlayer').getAttribute('aria-pressed'),'true')
   await p.setViewportSize({width:320,height:h})
   const bounds=await p.locator('#recLeft button,#recordsOpen,#recRight button,#shared36 button').evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect().toJSON()).sort((a,b)=>a.x-b.x))
   assert(bounds.every((r,i)=>r.height===32&&r.width===32&&(!i||bounds[i-1].right<=r.left)))
  }
  if(await p.locator('#playerGrip').isVisible()){await p.tap('#playerGrip');await p.waitForTimeout(420)}
  await switcher.tap();await p.waitForFunction(()=>!window.recordsBridge)
  assert(await p.evaluate(()=>window.original.every(x=>x.isConnected&&x.ownerDocument===document&&x===document.getElementById(x.id))))
  console.log('PASS',view,w,h,turn?'rotate':'')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
