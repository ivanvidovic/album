const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1.25}),errors=[]
 p.setDefaultTimeout(65000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 try{
 await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.click('#recordsOpen')
 await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=p.frames()[1]
 await r.waitForFunction(()=>ready&&sweep===1)
 if(!await r.evaluate(()=>track.paused))await r.click('#play')
 const panel=p.locator('#appearance44'),button=r.locator('#appearance')
 const measure=()=>panel.evaluate(e=>{
   const {bottom,right,left,top}=e.getBoundingClientRect()
   const off=[...e.querySelectorAll('.tools83 button')].some(x=>x.getBoundingClientRect().right>right+.3)
   if(off||left<0||top<0||bottom>innerHeight||right>innerWidth)throw Error('Overflow '+JSON.stringify({left,right,top,bottom,off}))
   return [right,bottom]
 })
 for(const [width,height] of [[1440,900],[2560,1080],[768,1024],[844,390],[390,844],[320,640]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(600)
  await p.mouse.move(10,240);await button.hover()
  await panel.waitFor({timeout:4500});await p.waitForTimeout(250)
  const a=await measure()
  await panel.getByLabel('Open Gallery').click();await p.waitForTimeout(250)
  assert.deepEqual(await measure(),a)
  await panel.getByLabel('Weaves',{exact:true}).click()
  assert.deepEqual(await measure(),a)
  await panel.getByLabel('Collections',{exact:true}).click()
  assert.deepEqual(await measure(),a)
  await p.keyboard.press('Escape');await button.click({button:'right'});await p.waitForTimeout(240)
  assert.deepEqual(await measure(),a)
  if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/anchor'+width+'.jpg'})
  await p.keyboard.press('Escape')
  console.log('anchor',width,height,a)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
