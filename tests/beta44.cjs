const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1360,height:888}}),errors=[]
  p.on('pageerror',e=>{if(errors.length<4)console.log(e.stack.slice(0,560));errors.push(e.message)})
  p.setDefaultTimeout(30000)
  const root='studio.beta2.american-fable.'
  await p.addInitScript(k=>{localStorage.setItem(k+'quality','"low"')},root)
  await p.goto('http://127.0.0.1:51842/index.html?canvas')
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  const data=()=>p.evaluate(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]),root)
  const shot=async n=>{if(process.env.REVIEW)await p.screenshot({path:'/tmp/review44-'+n+'.jpg'})}
  const click=async s=>p.click(s)
  await click('#guideMenu')
  assert(await p.locator('#guideOptions input').first().isChecked())
  await p.waitForSelector('.guideOverlay .focus44')
  await shot('guides');await click('#guideMenu');await click('#guides')
  console.log('PASS Precision')
  await click('#projectMenu');await p.locator('.collectionTitle').getByText('Examples').click()
  await p.selectOption('[aria-label=View]','3')
  await click('.browserTools button')
  const from=await p.locator('.openTile').first().boundingBox(),to=await p.locator('.openTile').nth(1).boundingBox()
  await p.mouse.move(from.x+58,from.y+16);await p.mouse.down();await p.mouse.move(to.x+65,to.y+18,{steps:8});await p.mouse.up()
  await shot('library');assert.equal(await p.locator('.picked28').count(),2)
  await p.locator('.batchActions').getByText('Duplicate').click()
  await p.waitForFunction(()=>document.querySelectorAll('[data-project^="project-"]').length===2)
  const copy=await p.locator('[data-project^=project-]').first().getAttribute('data-project')
  await click('.trash44');assert.equal(await p.locator('[data-project^=project-]').count(),1)
  await p.locator('.collectionTitle').getByText('Trash').click();await click('.openTile')
  await p.locator('.batchActions').getByText('Restore').click()
  await p.locator('.collectionTitle').getByText('Projects').click();await click('[data-project="'+copy+'"]')
  await p.waitForFunction(k=>document.querySelector('#busy').hidden&&JSON.parse(localStorage[k+'track'])?.startsWith('project-'),root)
  console.log('PASS brush, batch duplicate, trash, restore and open')
  await click('#projectMenu');await p.locator('.collectionTitle').getByText('Examples').click()
  await click('[data-project=edition-5]');await p.waitForSelector('#editionTools[data-edition="5"]')
  const get=async()=>p.getAttribute('#quickLyrics','aria-pressed')
  assert.equal(await get(),'true');await click('#quickLyrics');assert.equal(await get(),'false');await click('#quickLyrics')
  await p.click('#timelineLooks',{button:'right'})
  const panel=p.locator('#appearance44')
  await panel.getByRole('button',{name:'Brown Trout',exact:true}).last().click()
  await p.waitForTimeout(550);await shot('natural')
  await panel.getByRole('button',{name:'Favorite',exact:true}).click()
  await panel.getByText('Favorites',{exact:true}).click();assert.equal(await panel.locator('.aGrid button').count(),1)
  await p.keyboard.press('Escape');await click('#tab-looks')
  await p.getByText('Print Timeline Pattern',{exact:true}).click()
  await p.waitForFunction(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]).settings.sleevePattern?.w===36,root)
  await shot('cover')
  assert.equal((await data()).timelineAppearance.w,36)
  await click('#recordsOpen')
  await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1]
  await r.waitForFunction(()=>sweep===1)
  const drag=async(selector)=>{
   const z=await r.locator(selector).boundingBox(),y=z.y+z.height*.5
   await p.mouse.move(z.x+z.width*.34,y);await p.mouse.down()
   await p.mouse.move(z.x+z.width*.55,y,{steps:8});await p.mouse.up()
  }
  await drag('#wave')
  assert(await r.evaluate(()=>host.band.busy()))
  await shot('player')
  await r.click('#appearance',{button:'right'})
  await panel.getByText('Weaves',{exact:true}).click()
  await panel.getByRole('button',{name:'Twill',exact:true}).click()
  await shot('woven')
  await panel.getByText('Colors',{exact:true}).click()
  await panel.getByRole('button',{name:'High Desert',exact:true}).last().click()
  await p.keyboard.press('Escape')
  await drag('#wave')
  await click('#theme');await p.waitForTimeout(550);await shot('light')
  console.log('PASS natural and woven, favorites, consistent motion and light mode')
  await p.keyboard.press(']');await p.waitForTimeout(450)
  assert(await r.evaluate(()=>getComputedStyle($('jacket')).outlineStyle==='none'))
  const center=()=>r.evaluate(()=>{const a=$('disc').getBoundingClientRect();return [a.x+a.width/2,a.y+a.height/2]})
  const origin=await center()
  await p.keyboard.press('i');await r.waitForFunction(()=>travelTime>.16&&travelTime<.92)
  assert.deepEqual(await center(),origin)
  await r.waitForFunction(()=>travelTime===1)
  await p.keyboard.press('Escape');await r.waitForFunction(()=>travelTime===0)
  await click('#recordsOpen');await p.waitForFunction(()=>!window.recordsBridge)
  assert.equal((await data()).timelineAppearance.s,0);assert.equal((await data()).timelineAppearance.w,5)
  console.log('PASS focus, stationary record, shared appearance')
  const count=await p.evaluate(async()=>{
   const m=await import('./src/interface/threads.js')
   const g=document.createElement('canvas').getContext('2d')
   g.canvas.width=600;g.canvas.height=100
   const peaks=Float32Array.from({length:700},(_,i)=>.51+Math.cos(i*.043)*.36)
   const clock={time:2,duration:4,peaks,frames:96}
   const state={settings:{lyricMode:true},lines:[{text:'pattern test',frame:20,end:70}]}
   const band=m.createBand()
   let total=0
   for(const d of [0,1])for(let j=0;j<m.catalog.length+m.weaves.length;j++){
    const v=j<m.catalog.length?m.look(j):{...m.init,p:7,w:j-m.catalog.length}
    if(v.w===36)v.p=m.mainFish[1]
    band.render(g,600,100,clock,state,m.normalize(v),d,'#a1a1a1')
    total++
   }
   return total
  })
  console.log('PASS',count,'palette and weave renders')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
