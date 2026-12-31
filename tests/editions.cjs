// Use a clean context. Exercise the regular project, player and file paths.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'edition-'))
 try{
  const p=await b.newPage({viewport:{width:1320,height:860}}),errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.setDefaultTimeout(60000)
  const root='studio.beta2.american-fable.'
  await p.addInitScript(k=>{localStorage.setItem(k+'quality','"low"');localStorage.setItem('studio.theme','light')},root)
  await p.goto('http://127.0.0.1:51842/index.html?canvas')
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  const data=()=>p.evaluate(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]),root)
  const menu=async action=>{
   await p.click('[data-board=youtube]',{button:'right'})
   await p.getByText(action,{exact:true}).click()
  }
  await p.click('#projectMenu')
  await p.locator('.collectionTitle').getByText('Examples').click()
  assert.equal(await p.locator('[data-project^=edition-]').count(),30)
  await p.click('[data-project=edition-0]')
  await p.waitForSelector('#editionTools[data-edition="0"]')
  await p.locator('[data-edition-key=plateX]').press('ArrowRight')
  assert.equal((await data()).settings.plateX,1)
  await p.keyboard.press('Tab')
  await p.click('#outputs')
  await p.keyboard.press('End')
  await menu('Set Current Frame as Cover')
  const frame=(await data()).coverFrame
  assert(frame>0)
  const save=async(name,action)=>{
   const job=p.waitForEvent('download')
   await action()
   const f=path.join(temp,name)
   await (await job).saveAs(f)
   return f
  }
  const png=fs.readFileSync(await save('cover.png',()=>menu('Export Cover PNG')))
  assert.equal(png.readUInt32BE(16),2048);assert.equal(png.readUInt32BE(20),2048)
  const portable=await save('copy.avs',()=>p.click('#collect'))
  assert(fs.statSync(portable).size>500000)
  await menu('Reset Cover Frame')
  assert.equal((await data()).coverFrame,undefined)
  console.log('PASS editable example, saved still, 2048 square PNG and reset')
  await p.click('#recordsOpen');await p.waitForFunction(()=>window.recordsBridge&&!recordsBridge.loading&&!recordsBridge.moving)
  const r=p.frames()[1]
  assert(await r.evaluate(()=>host.lyrics&&host.hasLyrics))
  await r.click('#lyrics')
  assert(await r.evaluate(()=>!host.lyrics))
  await r.click('#lyrics')
  assert(await r.evaluate(()=>host.lyrics&&host.hasLyrics))
  await p.click('#recPrefs');await r.click('#stockGrain');await p.click('#recPrefs')
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.grain),'Architectural')
  await r.click('#next')
  await r.waitForFunction(()=>!busy&&!switching&&host.id()==='edition-1')
  assert(await r.locator('#lyrics').isDisabled())
  assert(await r.evaluate(()=>host.clock.playing&&track.duration>42&&track.duration<44))
  await p.click('#recBrowse')
  await r.waitForFunction(()=>!shuttle&&s.mode==='browse')
  const mismatch=await r.evaluate(()=>{
   const art=pool[s.index],proof=albums[s.index].proof(100),c=proof.getContext('2d')
   const pixels=c.getImageData(0,0,100,100).data
   c.imageSmoothingQuality='high';c.drawImage(art,0,0,100,100)
   const live=c.getImageData(0,0,100,100).data
   return pixels.reduce((s,v,i)=>s+Math.abs(v-live[i]),0)/live.length
  })
  console.log('Live to proof mean absolute difference',mismatch)
  assert(mismatch<24)
  await p.click('#recordsOpen')
  await p.waitForFunction(()=>!window.recordsBridge)
  assert.equal((await data()).edition,1)
  await p.setInputFiles('#projectFile',portable)
  await p.waitForFunction(()=>document.querySelector('#editionTools').dataset.edition==='0')
  const s=await data()
  assert.equal(s.coverFrame,frame)
  assert.equal(s.settings.plateX,1)
  assert.equal(s.lines.length,4)
  assert.deepEqual(errors,[])
  console.log('PASS song change, instrumental, lyrics, grain, direct return and portable reopen')
 }finally{await b.close();fs.rmSync(temp,{recursive:true,force:true})}
})()
