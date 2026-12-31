const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 page.setDefaultTimeout(50000)
 await page.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
 await page.goto('http://127.0.0.1:51842/?canvas')
 await page.waitForFunction(()=>document.querySelector('#busy').hidden)
 const a=await page.evaluate(async()=>{
  const {output}=await import('/src/modules/renderer.js')
  const {createScene,loadArtwork}=await import('/albums/american-fable/scene.js')
  const {resolved}=await import('/src/modules/outputs.js')
  const scene=createScene(await loadArtwork())
  const s=JSON.parse(localStorage['studio.beta2.american-fable.song:american-fable-take-6b'])
  const clock={frames:5590,range:null},cfg=resolved(s,'canvas',5590)
  const c=document.createElement('canvas')
  c.width=216;c.height=384
  const board=output(c,scene,true,true)
  function draw(override){board.draw(1500,cfg,clock,override,17);return c.toDataURL()}
  const one=draw(null),two=draw(s.cues[4].values)
  cfg.coverFrame=2900
  const other=draw(null)
  cfg.coverFrame=0
  const back=draw(null)
  board.release()
  return [one.length,one===two,one!==other,one===back]
 })
 console.log('Cover frames',a)
 assert(a[0]>1000);assert.deepEqual(a.slice(1),[true,true,true])
 const covers=await page.evaluate(async()=>{
  const {print,defaultsFor}=await import('/src/modules/editions.js')
  const c=document.createElement('canvas');c.width=1120;c.height=280
  for(const [k,i] of [17,19,28,24].entries()){
   const s=defaultsFor(i),first=print(i,280,s,0)
   if(first.toDataURL()===print(i,280,s,.31).toDataURL())throw Error('Static print '+i)
   if(first.toDataURL()!==print(i,280,s,1).toDataURL())throw Error('Loop jump '+i)
   c.getContext('2d').drawImage(first,k*280,0)
  }
  return c.toDataURL()
 })
 if(process.env.REVIEW)require('fs').writeFileSync('/tmp/48-covers.png',Buffer.from(covers.split(',')[1],'base64'))
 console.log('PASS four new covers and Canvas source isolation')
 await page.click('#recordsOpen');await page.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=page.frames()[1]
 await r.waitForFunction(()=>ready&&sweep===1)
 const disc=r.locator('#disc'),box=await disc.boundingBox()
 const move=(x,y,n=1)=>page.mouse.move(box.x+x*box.width,box.y+y*box.height,{steps:n})
 await move(.84,.4);await page.mouse.down();await move(.86,.7,5)
 assert(await r.evaluate(()=>drag?.k==='disc'&&!document.querySelector('#scratch48')))
 await page.mouse.up()
 await r.waitForFunction(()=>!coast&&!sample&&!track.paused)
 await page.keyboard.press('i');await r.waitForFunction(()=>travelTime===1)
 await page.keyboard.press('Escape');await r.waitForFunction(()=>travelTime===0&&s.mode==='play')
 console.log('PASS clean rotation, coast, resumption and Escape')
 await page.click('#recordsOpen');await page.waitForFunction(()=>!window.recordsBridge)
 await page.click('#play')
 await page.waitForTimeout(220)
 if(process.env.REVIEW)await page.screenshot({path:'/tmp/48-return.png'})
 assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
