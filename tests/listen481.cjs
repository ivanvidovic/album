const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 const p=await b.newPage({viewport:{width:1280,height:780}}),errors=[]
 p.setDefaultTimeout(65000)
 p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.message)})
 try{
 await p.addInitScript(()=>{
  localStorage.setItem('studio.beta2.american-fable.quality','"auto"')
  const start=AudioBufferSourceNode.prototype.start
  window.stats481={changes:0,other:0,thumbnails:0,suspends:0}
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.duration>230){
    window.audio481=this;stats481.changes++
    this.context.onstatechange=()=>{if(this.context.state!=='running')stats481.suspends++}
   }else stats481.other++
   return start.apply(this,args)
  }
  const clear=CanvasRenderingContext2D.prototype.clearRect
  CanvasRenderingContext2D.prototype.clearRect=function(...args){
   if(window.audio481&&this.canvas.closest?.('#bank'))stats481.thumbnails++
   return clear.apply(this,args)
  }
 })
 await p.goto('http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 if(await p.locator('#loop').getAttribute('aria-pressed')==='true')await p.click('#loop')
 await p.click('#play')
 await p.waitForFunction(()=>window.audio481)
 const start=Date.now()
 for(const tab of ['looks','motion','surface','type','lyrics','looks']){
  const el=p.locator('#tab-'+tab)
  if(await el.count())await el.click()
  await p.waitForTimeout(3500)
  const data=await p.evaluate(()=>[audio481.context.currentTime,audio481.context.state,audio481.playbackRate.value,document.querySelector('#position').textContent])
  console.log(tab,data);assert.equal(data[1],'running');assert.equal(data[2],1)
 }
 await p.click('#tourOpen')
 await p.getByText('Performance',{exact:true}).first().click()
 await p.locator('.monitor481').waitFor()
 await p.waitForTimeout(1300)
 const meter=await p.locator('.monitor481').innerText()
 console.log(meter);assert(meter.includes('running'))
 await p.click('#sheetClose')
 await p.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-label')?.startsWith('Play')||document.querySelector('#position').textContent.startsWith('03:52:21'),null,{timeout:250000})
 const result=await p.evaluate(()=>({...stats481,t:audio481.context.currentTime,pos:document.querySelector('#position').textContent,sampleRate:audio481.context.sampleRate}))
 console.log('finished',(Date.now()-start)/1000,result)
 assert(result.t>=232&&result.changes===1&&!result.suspends&&!result.thumbnails&&result.pos.startsWith('03:52'))
 assert.deepEqual(errors,[]);console.log('PASS uninterrupted transport and static thumbnails')
 }finally{await b.close()}
})()
