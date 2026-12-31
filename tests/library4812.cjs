// Isolated browser profile and local files only. No user projects or network.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const home='https://studio-fixture.github.io/album/',src=path.resolve(__dirname,'..')
const root='studio.beta2.american-fable.',rec='studio-records-02'
async function inspect(){
 const $=s=>document.querySelector(s)
 const rect=el=>{
  const {x,y,width,height}=el.getBoundingClientRect()
  return [x,y,width,height]
 }
 const wall=$('.projectWall'),dialog=$('#sheetDialog'),bar=$('.browserTools')
 const tabs=$('.collectionTitle').children
 const check=(ok,message)=>{if(!ok)throw Error(message+' at '+innerWidth+' × '+innerHeight)}
 const sample=()=>['#sheetDialog','#sheetTitle','#sheetClose','.projectTools','.collectionTitle',
  '.projectStage','.projectMedia','.libraryHint','#importMedia'].map(s=>rect($(s))).flat()
 const initial=JSON.stringify(sample())
 const input=JSON.stringify([...bar.children].map(rect))
 const stable=()=>{
  check(JSON.stringify(sample())===initial,'Frame changed')
  check(dialog.scrollHeight<=dialog.clientHeight+1&&dialog.scrollWidth<=dialog.clientWidth+1,'Modal overflow')
  check(wall.clientHeight>56,'Missing results')
  if(!bar.hidden)check(JSON.stringify([...bar.children].map(rect))===input,'Controls shifted')
 }
 const tab=n=>{tabs[n].click();stable()}
 const set=(el,i)=>{el.selectedIndex=i;el.dispatchEvent(new Event('change'));stable()}
 for(const i of [1,2,0])tab(i)
 check(![...document.querySelectorAll('.departing')].some(el=>!el.inert),'Active outgoing tiles')
 for(const i of (innerWidth===1440||innerWidth===390?[0,2,3,1]:[1])){
  set(bar.children[3],i)
  for(const j of [1,2,0])tab(j)
 }
 bar.firstChild.value='missing-project-test';bar.firstChild.dispatchEvent(new Event('input'))
 check(!wall.querySelector('.projectTile'),'Empty search');stable()
 bar.firstChild.value='';bar.firstChild.dispatchEvent(new Event('input'))
 bar.lastChild.click();$('.batchActions button')?.click();stable()
 bar.lastChild.click();stable()
 for(const selector of ['#saveAs','#duplicateProject','#makeTemplate']){
  $(selector).click();stable()
  $('.projectPrompt button:last-child').click();stable()
 }
 $('#showVersions').click();stable();$('#showVersions').click();stable()
 $('#importMedia').click();stable();$('#importMedia').click();stable()
 return [rect(dialog),rect(wall)]
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--mute-audio','--disable-dev-shm-usage']})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[]
  p.setDefaultTimeout(130000)
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
  await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   const f=path.join(src,decodeURIComponent(u.pathname.slice(7)).replace(/^preview\//,'')||'index.html')
   return u.href.startsWith(home)&&f.startsWith(src+'/')&&r.request().method()==='GET'?r.fulfill({path:f}):r.abort()
  })
  const ready=async()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
  const library=async()=>{await p.click('#projectMenu');await p.waitForSelector('.projects .projectWall')}
  const tab=i=>p.locator('.collectionTitle button').nth(i).evaluate(b=>b.click())
  await p.addInitScript(root=>{if(!localStorage[root+'quality'])localStorage[root+'quality']='"low"'},root)
  await p.goto(home+'?canvas');await ready();await library()
  await tab(1)
  await p.waitForFunction(()=>document.querySelector('.projectWall canvas')?.width>1)
  await tab(2)
  assert.equal(await p.locator('.projectWall:not(.departing) .projectTile').count(),0)
  await tab(0)
  await p.waitForFunction(()=>!document.querySelector('.departing'))
  console.log('PASS live examples, empty trash, dissolve cleanup')
  await p.click('#sheetClose')
  await p.evaluate(root=>{
   const key=root+'recent'
   const extras=Array.from({length:140},(_,i)=>({id:'qa-'+i,name:'Long project name '.repeat(8)+i,trashed:i%2===0,artist:'Long artist name '.repeat(6)}))
   localStorage[key]=JSON.stringify(JSON.parse(localStorage[key]).concat(extras))
  },root)
  await p.emulateMedia({reducedMotion:'reduce'})
  await library()
  for(const [width,height] of [[1440,900],[1280,720],[1024,640],[834,1112],[690,740],[590,610],[390,844],[320,620],[820,388],[540,480]]){
   await p.setViewportSize({width,height})
   console.log('PASS bounds',width,height,await p.evaluate(inspect))
  }
  assert.equal(await p.locator('.departing').count(),0)
  await p.setViewportSize({width:1440,height:900})
  await p.selectOption('select[aria-label=View]','3')
  await p.selectOption('select[aria-label="Sort Projects"]','1')
  for(const i of [0,1,2]){
   await tab(i);await p.evaluate(i=>{document.querySelector('.projectWall').scrollTop=190+i*126},i)
  }
  for(const i of [0,1,2,0]){
   await tab(i);assert.equal(await p.locator('.projectWall').evaluate(w=>w.scrollTop),190+i*126)
  }
  await p.click('#sheetClose');await p.click('#theme')
  await p.click('#tourOpen')
  const help=p.locator('#help36')
  const size=await help.boundingBox()
  await help.locator('input').fill('zzzzz');assert.deepEqual(await help.boundingBox(),size)
  await p.keyboard.press('Escape')
  console.log('PASS reduced motion, filters, view sizes, selections, prompts, per-tab scroll, guide search')
  async function records(){
   await p.click('#recordsOpen')
   await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
   const frame=p.frames().find(f=>f!==p.mainFrame())
   await frame.waitForFunction(()=>ready&&!shuttle&&!busy)
   return frame
  }
  let r=await records()
  assert.deepEqual(await r.evaluate(()=>[styleB,styleP,s.variant]),[7,3,3])
  const test=await r.evaluate(()=>{
   if(!track.paused)play()
   $('prefs').click()
   const size=()=>[settings.offsetLeft,settings.offsetTop,settings.offsetWidth,settings.offsetHeight,settings.scrollHeight]
   const a=size();if(settings.querySelector('summary'))throw Error('Advanced should be inline');const b=size()
   $('mockups').click();const c=size();$('mockups').click()
   $('designs').children[0].click();$('moods').children[2].click()
   $('auto').click();$('idle').value=4;$('idle').dispatchEvent(new Event('input'))
   $('quality').click();$('repeat').click();$('debug').click()
   $('swaps').children[0].click();$('close').click()
   return [a,b,c]
  })
  console.log('Records bounds',test)
  for(const frame of test)assert.deepEqual(frame.slice(0,4),test[0].slice(0,4))
  await p.reload();await ready()
  await library()
  assert.equal(await p.inputValue('select[aria-label=View]'),'3')
  assert.equal(await p.inputValue('select[aria-label="Sort Projects"]'),'1')
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'light')
  for(const i of [0,1,2]){
   await tab(i);assert.equal(await p.locator('.projectWall').evaluate(w=>w.scrollTop),190+i*126)
  }
  await p.click('#sheetClose')
  r=await records()
  assert.deepEqual(await r.evaluate(()=>[styleB,styleP,s.variant,s.auto,s.idle,s.quality,s.repeat,s.pick,$('debug').checked]),[0,0,0,false,4,1,1,3,true])
  console.log('PASS fresh Grid + Slide, reloaded Rail + Gatefold, per-layout motion, Records and library settings')
  // The transport periodically writes its moving clock. Freeze that value so
  // we can compare every byte of the live profile after a visit to Preview.
  await r.evaluate(()=>{if(!track.paused)play();save()})
  const live=await p.evaluate(k=>localStorage[k],rec)
  await p.goto(home+'preview/?canvas');await ready();r=await records()
  assert.deepEqual(await r.evaluate(()=>[styleB,styleP,s.variant,s.repeat,s.auto]),[7,3,3,0,true])
  assert.equal(await p.evaluate(k=>localStorage[k],rec),live)
  assert.deepEqual(errors,[])
  console.log('PASS preview isolation, no page errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
