const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.25}),errors=[]
 p.setDefaultTimeout(60000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 const wait=ms=>p.waitForTimeout(ms)
 const measure=()=>p.evaluate(()=>{
  const el=id=>document.getElementById(id),rect=id=>el(id).getBoundingClientRect()
  const a=rect('frame'),b=rect('portrait'),r=rect('screens')
  const first=a.width?a:b,last=b.width?b:a
  return [el('viewScale').textContent,first.height,first.top,last.height,(first.left+last.right-r.left-r.right)/2,(first.top+first.bottom-r.top-r.bottom)/2,a.width&&b.width?b.left-a.right:0,first.left-r.left,r.right-last.right,r.height-first.height]
 })
 const queue=()=>p.locator('[data-queue][aria-checked=true]').evaluateAll(nodes=>nodes.map(n=>n.dataset.queue))
 await p.click('#outputs')
 const selected=await queue()
 const pick=async id=>{await p.click('.artboards [data-board='+id+']');await wait(330)}
 for(const mode of ['both','tall']){
  await p.click('#formats [data-view='+mode+']')
  let h=null
  for(const id of ['canvas','apple11','apple34','reels','feed','shorts','story','square','tiktok','youtube','stage','custom','canvas']){
   await pick(id)
   const [m,x,y,z,dx,dy,gap,...safe]=await measure()
   console.log(mode,id,m,x,y,dx,dy,gap)
   assert.equal(m,'100%');assert(Math.abs(dx)<.1&&Math.abs(dy)<.1&&Math.abs(x-z)<.1&&Math.min(...safe)>-.1)
   if(mode==='both')assert(Math.abs(gap-14)<.1)
   if(id!=='stage'&&(id!=='custom'||mode!=='both')){
    if(h===null)h=x
    assert(Math.abs(h-x)<.25)
   }
   if(id==='apple11'){
    if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/'+mode+'Apple.jpg',quality:94})
    await p.click('#viewScale',{modifiers:['Alt']});await wait(750)
    const native=await p.evaluate(()=>document.getElementById('portrait').getBoundingClientRect().width*devicePixelRatio)
    assert(Math.abs(native-3840)<1.2)
    await pick(id);assert.equal((await measure())[0],'100%')
    await p.click('#viewPlus');await wait(510);assert.notEqual((await measure())[0],'100%')
    await p.click('#viewScale');await wait(580);assert.equal((await measure())[0],'100%')
   }
  }
  assert.deepEqual(await queue(),selected)
 }
 await p.click('#formats [data-view=both]')
 await p.setViewportSize({width:1190,height:786})
 await p.evaluate(()=>{for(const k of ['reels','apple11','stage','canvas','apple34','square'])document.querySelector('.artboards [data-board='+k+']').click()})
 await wait(430)
 const m=await measure();console.log('rapid',m)
 assert(m[0]==='100%'&&Math.abs(m[4])<.1&&Math.abs(m[5])<.1)
 assert.deepEqual(errors,[])
 console.log('PASS centered output previews and native inspection')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
