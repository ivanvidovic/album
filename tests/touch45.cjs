const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
 const p=await browser.newPage({viewport:{width:1200,height:780},hasTouch:true})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:51842/?canvas')
 await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 await p.tap('#recordsOpen');await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const r=p.frames()[1]
 await r.waitForFunction(()=>ready)
 const session=await p.context().newCDPSession(p)
 const hold=async loc=>{
  const z=await loc.boundingBox()
  assert(z)
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2}]})
  await p.waitForTimeout(580)
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 for(const [width,height] of [[390,844],[360,690],[768,512]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300)
  if(process.env.REVIEW)await p.screenshot({path:'/tmp/check45-phone'+width+'.png'})
  const a=r.locator('#appearance')
  await hold(a)
  await p.waitForSelector('#appearance44',{timeout:3000})
  const menu=p.locator('#appearance44')
  if(process.env.REVIEW)await p.screenshot({path:'/tmp/check45-small'+width+'.png'})
  const z=await menu.boundingBox()
  assert(z.x>=0&&z.y>=0&&z.x+z.width<=width&&z.y+z.height<=height)
  assert(await menu.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await menu.getByRole('button',{name:'Close',exact:true}).tap()
  assert.equal(await a.getAttribute('aria-pressed'),'false')
  await a.tap()
  await p.waitForSelector('.lookName')
  await p.tap('.lookName')
  await p.waitForSelector('#appearance44')
  await p.keyboard.press('Escape')
  await a.tap()
  assert.equal(await a.getAttribute('aria-pressed'),'false')
  console.log('PASS tap, hold, anchored settings, cancel and toggle',width,height)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
