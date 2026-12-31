const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
if(!process.env.AVS_ARCHIVES)throw Error('Set AVS_ARCHIVES to the directory containing b47 and b48')
;(async()=>{
let prior;const errors=[]
const address='http://127.0.0.1:51842/index.html?canvas',root='studio.beta2.american-fable.',master='american-fable-take-6b'
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']}),p=await b.newPage({viewport:{width:1400,height:910}})
p.setDefaultTimeout(78000)
try {
 p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>console.log('fail',r.url()))
 await p.addInitScript(k=>localStorage.setItem(k+'quality','"low"'),root)
 const read=()=>p.evaluate(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]),root)
 for (const v of ['b47','b48','b481','b481']){
 await p.unrouteAll()
 if(v!=='b481')await p.route(/\.(js|css|html)(\?|$)/,async r=>{
 const f=path.join(process.env.AVS_ARCHIVES,v,new URL(r.request().url()).pathname)
 if(fs.existsSync(f))return r.fulfill({path:f})
 return r.continue()
 })
 await p.goto(address)
 await p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
 let data=await read();assert.equal(await p.locator('.version').first().textContent(),v==='b481'?'v'+require('../package.json').version:'v0.2.0-beta.'+({b47:'47',b48:'48'})[v])
 console.log('map',await p.locator('.version').first().textContent(),data.sections.map(x=>x.name).join(', '),data.cues[3].id)
 if(v==='b48')prior=data
 if(v==='b47'){
 await p.evaluate(k=>{
 const a=JSON.parse(localStorage[k+'recent'])
 a.push({name:'02–High Scalers',frames:5184,id:'project-02',source:'02-High Scalers.wav'},{name:'American Fable · Demo',frames:1056,id:'project-03'},{name:'American Fable',frames:5040,id:'project-04'})
 localStorage.setItem(k+'recent',JSON.stringify(a))
 },root)
 await p.click('#tab-motion');await p.locator('#events .event .cueMode').nth(1).click();await p.keyboard.press('Escape')
 const duration=p.locator('#durationPanel > .dial input[type=range]').first()
 await duration.fill('42');await duration.dispatchEvent('change')
 await p.waitForTimeout(1100)
 await p.evaluate(k=>{const id=k+"song:"+JSON.parse(localStorage[k+"track"]),s=JSON.parse(localStorage[id]);s.lines[2].end-=1;localStorage[id]=JSON.stringify(s)},root)
 }else{
 await p.click('#projectMenu')
 console.log('cards',await p.locator('[data-project]').evaluateAll(a=>a.map(t=>t.dataset.project)))
 if(v==='b481'){assert.equal(data.sections.length,8);assert.equal(data.cues.length,8);assert.equal(await p.locator('[data-project]').count(),1);assert.equal(data.lines[2].end,prior.lines[2].end)}
 if(v==='b481'){
  assert.equal(data.cues[1].span,43)
  await p.locator('.collectionTitle').getByText('Trash',{exact:true}).click()
  assert.equal(await p.locator('[data-project]').count(),3)
 }
 await p.click('#sheetClose')
 if(v==='b48'){
  await p.click('#tab-motion');await p.locator('#events .event .cueMode').nth(1).click();await p.keyboard.press('Escape')
  const duration=p.locator('#durationPanel > .dial input[type=range]').first()
  await duration.fill('43');await duration.dispatchEvent('change')
  await p.waitForTimeout(1600);prior=await read()
  assert.equal(prior.cues[1].span,43);assert.equal(prior.cues.length,9)
 }
 }
 }
 await p.click('#undo',{timeout:9000})
 assert.equal((await read()).cues.length,8);assert.equal((await read()).sections.length,8)
 await p.click('#redo',{timeout:9000})
 assert.deepEqual((await read()).cues,prior.cues.filter(x=>x.id!=='take6b-cut-3'))
 assert.deepEqual(errors,[])
 console.log('PASS upgrade, user edit, recovery, trash, undo/redo and repeated launch')
}finally{await b.close()}
})()
