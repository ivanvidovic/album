// Check the color clock and the actual square pixels of the live canvas.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Local Studio required')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:1160,height:740}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(60000)
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  url.search='?canvas'
  await p.goto(url.href)
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('#outputs');await p.click('button[data-view=both]')
  async function enter(id){
   await p.click('[data-board='+id+']')
   await p.click('#recordsOpen')
   await p.waitForFunction(()=>window.recordsBridge?.moving)
   const result=await p.evaluate(async()=>{
    const frame=document.querySelector('#recFrame'),doc=frame.contentDocument,stage=doc.querySelector('main')
    let count=0
    const read=el=>el.ownerDocument.defaultView.getComputedStyle(el).getPropertyValue('--night').trim()
    function same(){
     const v=read(document.documentElement)
     if(v!==read(stage)||v!==read(document.querySelector('.bar')))throw Error('Unsynchronized color')
     count++
    }
    while(window.recordsBridge.moving){same();await new Promise(requestAnimationFrame)}
    if(!window.recordsBridge.clock.playing)throw Error('Records should be running')
    // Compare the same instant, independent of host animation speed.
    window.recordsBridge.pause()
    window.recordsBridge.clock.seek(0)
    window.recordsBridge.draw(null,0,0,true)
    const c=window.recordsBridge.surface,d=Math.min(c.width,c.height),out=document.createElement('canvas')
    out.width=out.height=96
    const ctx=out.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(c,(c.width-d)/2,(c.height-d)/2,d,d,0,0,96,96)
    const pixels=Array.from(ctx.getImageData(0,0,96,96).data)
    const toggle=()=>document.querySelector('#theme').click()
    toggle()
    await new Promise(requestAnimationFrame);same()
    toggle()
    while(document.documentElement.classList.contains('toning')){same();await new Promise(requestAnimationFrame)}
    same()
    return {pixels,count}
   })
   console.log(id,result.count,'synchronized samples')
   await p.mouse.move(170,1);await p.waitForTimeout(430);await p.click('#recordsOpen');await p.waitForFunction(()=>!window.recordsBridge)
   return result.pixels
  }
  const first=await enter('canvas'),second=await enter('youtube')
  const delta=first.reduce((a,x,i)=>a+Math.abs(x-second[i]),0)/first.length
  console.log('Mean pixel difference',delta)
  assert(delta<5)
  assert(new Set(first).size>100)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
