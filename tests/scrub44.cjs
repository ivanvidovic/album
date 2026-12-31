const {chromium}=require('playwright'), assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await browser.newPage({viewport:{width:1250,height:790}}),errors=[]
  p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message)})
  p.setDefaultTimeout(30000)
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  await p.goto('http://127.0.0.1:51842/?canvas&demo')
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1]
  await r.waitForFunction(()=>ready&&sweep===1&&!track.paused)
  const panel=p.locator('#appearance44'), grid=panel.locator('.aGrid')
  await r.click('#appearance',{button:'right'})
  const fish=panel.getByRole('button',{name:'Brown Trout',exact:true}).last()
  await fish.click()
  const id=await fish.evaluate(b=>b.look.p)
  await grid.first().locator('button').first().hover()
  await r.waitForFunction(id=>host.appearance().p!==id,id)
  await panel.locator('.top48').hover()
  await r.waitForFunction(id=>host.appearance().p===id,id)
  await panel.getByText('Accent',{exact:true}).click()
  await p.keyboard.press('Escape')
  await r.waitForFunction(()=>host.timelineState().timelineAppearance?.method===5)
  const pixels=()=>r.evaluate(()=>{
   const c=$('bars'),g=c.getContext('2d'),buf=g.getImageData(0,0,c.width,c.height).data
   let colored=0,filled=0
   for(let i=0;i<buf.length;i+=4)if(buf[i+3]>80){filled++;if(Math.abs(buf[i]-buf[i+1])>20||Math.abs(buf[i]-buf[i+2])>20)colored++}
   return [filled,colored]
  })
  const box=await r.locator('#wave').boundingBox()
  const move=x=>p.mouse.move(box.x+x*box.width,box.y+.54*box.height)
  const scrub=async run=>{
   await move(.29);await p.mouse.down()
   for(const at of [.31,.39,.54,.79,.68,.55,.41,.32,.28,-.01,1.01,.67,.48]){
    await move(at)
    const x=Math.max(0,Math.min(1,at))
    await r.waitForFunction(x=>Math.abs(parseFloat($('head').style.left)/100-x)<.002,x)
    assert(await r.evaluate(x=>Math.abs(track.currentTime-track.duration*x)<.05&&track.paused,x))
   }
   await p.mouse.up()
   assert.deepEqual(await r.evaluate(()=>[!track.paused,!!drag,!!sample]),[run,false,false])
   const start=await r.evaluate(()=>track.currentTime)
   await p.waitForTimeout(300)
   const delta=await r.evaluate(()=>track.currentTime)-start
   assert(run?delta>.1:delta===0)
   const [count,color]=await pixels()
   console.log('PASS',run?'running':'paused',count,color)
   assert(count>5000&&color>1000)
  }
  await scrub(true)
  await r.click('#play');await scrub(false)
  await r.click('#appearance',{button:'right'})
  await panel.getByText('Weaves',{exact:true}).click();await panel.getByRole('button',{name:'Sun Ladder',exact:true}).click()
  await p.keyboard.press('Escape')
  await r.click('#play');await scrub(true)
  await r.click('#appearance',{button:'right'})
  await panel.getByRole('button',{name:'High Desert',exact:true}).last().click()
  await p.keyboard.press('Escape')
  await scrub(true)
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>!window.recordsBridge)
  await p.click('#timelineLooks',{button:'right'})
  await panel.getByText('Tonal',{exact:true}).click()
  await p.keyboard.press('Escape')
  const z=await p.locator('#wave').boundingBox()
  await p.mouse.move(z.x+z.width*.2,z.y+z.height*.5);await p.mouse.down()
  await p.mouse.move(z.x+z.width*.75,z.y+z.height*.5,{steps:10});await p.mouse.up()
  assert(await p.evaluate(()=>parseFloat(document.querySelector('#playhead').style.transform.split('(')[1])>document.querySelector('#wave').clientWidth*.69))
  assert.deepEqual(errors,[])
  console.log('PASS Studio seek, menu focus and preview rollback')
 }finally{await browser.close()}
})()
