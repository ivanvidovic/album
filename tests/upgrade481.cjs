// Optional AVS_ARCHIVES should contain b47 and b48 release directories.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 const p=await b.newPage({viewport:{width:1390,height:865}}),errors=[]
 p.setDefaultTimeout(75000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const root='studio.beta2.american-fable.'
 const read=()=>p.evaluate(k=>JSON.parse(localStorage[k+'song:'+JSON.parse(localStorage[k+'track'])]),root)
 const id=()=>p.evaluate(k=>localStorage[k+'track'],root)
 const wait=()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
 try{
 await p.addInitScript(k=>localStorage.setItem(k+'quality','"low"'),root)
 await p.goto('http://127.0.0.1:51842/?canvas');await wait()
 const initial=await read()
 await p.click('#projectMenu');await p.locator('.collectionTitle').getByText('Examples').click()
 assert.equal(await p.locator('[data-project^=edition-]').count(),30)
 assert.equal(await p.locator('[data-project=edition-28]').count(),0)
 await p.click('[data-project=edition-28-undertow]')
 await p.waitForSelector('#editionTools[data-edition="28"]')
 const s=await read()
 assert.equal(s.name,'Undertow');assert.equal(s.settings.design,17)
 await p.click('#play');await p.waitForTimeout(1900);await p.click('#play')
 console.log('PASS replacement edition',s.name,s.artist)
 if(process.env.AVS_ARCHIVES)for(const v of ['b47','b48','b482','b483','b484','b485','b486','b487'].filter(v=>require('node:fs').existsSync(path.resolve(process.env.AVS_ARCHIVES,v,'American-Fable.avs')))){
  const old=await id()
  await p.setInputFiles('#projectFile',path.resolve(process.env.AVS_ARCHIVES,v,'American-Fable.avs'))
  await p.waitForFunction(([k,previous])=>document.querySelector('#busy')?.hidden&&localStorage[k+'track']!==previous,[root,old])
  const x=await read()
  assert.equal(x.sections.length,8);assert.equal(x.cues.length,8)
  assert.deepEqual(x.cues.map(q=>q.frame),initial.cues.map(q=>q.frame))
  assert.deepEqual(x.lines,initial.lines)
  assert(!x.sourceText.includes('[Instrumental]'))
  console.log('PASS portable project upgrade',v)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
