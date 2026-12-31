const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[]
 const root='studio.beta2.american-fable.',L=q=>p.locator(q),key=k=>p.keyboard.press(k)
 p.setDefaultTimeout(58000);p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 const read=()=>p.evaluate(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]),root)
 try{
 await p.addInitScript(k=>localStorage.setItem(k+'quality','"low"'),root)
 await p.goto(process.env.STUDIO_URL||'http://127.0.0.1:51842/?canvas');await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 const base=await read()
 await p.click('#tab-motion');await L('#events').hover();await key('Control+a')
 const slider=L('#durationPanel > .dial input[type=range]').first()
 await slider.fill(await slider.getAttribute('max'));await slider.dispatchEvent('change')
 const result=await read()
 const spans=result.cues.slice(1).map(x=>x.span)
 assert(new Set(spans).size>2);assert.equal(await slider.getAttribute('data-full'),'1')
 assert.deepEqual(result.cues.map(x=>x.frame),base.cues.map(x=>x.frame))
 assert.deepEqual(await p.evaluate(async cues=>{
  const {boundary}=await import('/src/engine/boundary.js')
  return cues.map((q,i)=>boundary(cues,i,5590).span).slice(1)
 },result.cues),spans)
 console.log('PASS individual maximum durations',spans)
 const box=await slider.boundingBox()
 await p.mouse.move(box.x+box.width-6,box.y+6);await p.mouse.down()
 await p.mouse.move(box.x+55,box.y+6,{steps:5});await key('Escape');await p.mouse.up()
 assert.deepEqual((await read()).cues,result.cues)
 await p.click('#undo');assert.deepEqual((await read()).cues,base.cues)
 await p.click('#redo');assert.deepEqual((await read()).cues,result.cues)
 console.log('PASS cancel, undo and redo')
 assert.equal(await L('#timelineLooks').count(),0)
 await p.click('#recordsOpen')
 await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 const player=p.frames()[1]
 if(!await player.evaluate(()=>track.paused))await player.click('#play')
 await player.click('#appearance',{button:'right'})
 await p.waitForTimeout(240)
 const panel=L('#appearance44')
 const click=t=>panel.getByLabel(t,{exact:true}).first().click()
 const sizes=async()=>panel.evaluate(el=>{
  const b=el.getBoundingClientRect()
  return [b.x,b.y,b.width,b.height,...new Set(Array.from(el.querySelectorAll('.sample83 canvas'),x=>Math.round(x.getBoundingClientRect().width)+'x'+Math.round(x.getBoundingClientRect().height)))]
 })
 await panel.locator('.sample83').first().click();const v=(await read()).timelineAppearance
 assert.equal(v.p,6);assert.equal(v.finish,'Glaze');assert.equal(v.method,8)
 await panel.locator('[aria-label^="Finish"]').hover();await click('Etch')
 await panel.locator('[aria-label^="Unplayed"]').hover();await panel.locator('.tray83').getByText('Carbon',{exact:true}).click();await click('Save Favorite')
 for(const [width,height] of [[1440,900],[1150,735],[810,690]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(330)
  const boxes=[]
  for(const title of ['Colors','Weaves','Favorites']){
   await click(title);boxes.push(await sizes())
  }
  console.log('tab dimensions',width,boxes)
  assert.deepEqual(boxes[1],boxes[0]);assert.deepEqual(boxes[2],boxes[0]);assert.equal(boxes[0].length,5)
 }
 await key('Escape')
 await p.mouse.move(125,1);await p.click('#recordsOpen')
 await p.waitForFunction(()=>!window.recordsBridge)
 await p.reload();await p.waitForFunction(()=>document.querySelector('#busy').hidden)
 const saved=(await read()).timelineAppearance
 assert.equal(saved.finish,'Etch');assert.equal(saved.method,9)
 assert.deepEqual(errors,[])
 console.log('PASS stable picker, defaults, favorites and reload')
 }finally{await b.close()}
})()
