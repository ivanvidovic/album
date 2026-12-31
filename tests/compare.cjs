const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Local Studio required')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 try{
  const p=await browser.newPage({viewport:{width:1300,height:810}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(40000)
  url.search='?canvas'
  await p.goto(url.href)
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('[data-view=both]');await p.click('#outputs')
  for(const id of ['youtube','canvas']){
   if(id==='canvas')await p.click('#theme')
   await p.click('[data-board='+id+']')
   await p.click('#viewScale');await p.waitForTimeout(700)
   const b=p.locator('#recordsOpen'),start=await b.boundingBox()
   await b.click()
   const sample=await p.evaluate(id=>new Promise(resolve=>{
    function tick(){
     if(window.lastPassage?.direction==='in'&&!window.recordsBridge?.moving)return resolve(null)
     const other=document.getElementById(id==='youtube'?'portrait':'frame')
     const a=other.getAnimations().find(a=>a.effect.getKeyframes()[0].translate)
     if(a&&a.currentTime/a.effect.getTiming().duration>=.69){
      const r=other.getBoundingClientRect(),side=document.querySelector('main>aside').getBoundingClientRect(),tray=document.querySelector('#deck').getBoundingClientRect()
      resolve({bottom:side.bottom-innerHeight,gap:id==='youtube'?r.left-innerWidth:-r.right,side:side.left-innerWidth,tray:tray.top-innerHeight,backdrop:getComputedStyle(document.body).backgroundColor})
     }else if(!document.querySelector('#recFrame'))resolve(null)
     else requestAnimationFrame(tick)
    }tick()
   }),id)
   console.log(id,sample)
   assert(sample&&sample.bottom>=-1&&sample.gap>=0&&sample.side>=0&&sample.tray>=0)
   assert.notEqual(sample.backdrop,'rgba(0, 0, 0, 0)')
   await p.waitForFunction(()=>window.recordsBridge&&!window.recordsBridge.moving&&window.lastPassage?.direction==='in')
   await p.mouse.move(170,1)
   await p.waitForFunction(()=>!document.body.classList.contains('hidePlayerBar')&&!document.querySelector('body>.bar').getAnimations().length)
   assert.deepEqual(await b.boundingBox(),start)
   await b.click();await p.waitForFunction(()=>!window.recordsBridge)
   assert.deepEqual(await b.boundingBox(),start)
   assert.equal(await p.locator('#screens').getAttribute('data-focus'),id==='youtube'?'wide':'tall')
   assert.equal(await p.locator('#movingCover,#recFrame,.carrying34').count(),0)
  }
  assert.deepEqual(errors,[])
  console.log('PASS both zoomed Compare exits, opaque background, shared toggle and round trip')
 }finally{await browser.close()}
})()
