// Complete the isolated Night Bloom practice flow without network access.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const src=path.resolve(__dirname,'..'),home='https://studio-fixture.github.io/album/'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--mute-audio','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']})
 const p=await browser.newPage({viewport:{width:1366,height:870}}),bad=[]
 try{
 p.setDefaultTimeout(65000)
 p.on('pageerror',e=>{bad.push(e.message);console.log(e.stack?.slice(0,310))})
 await p.route('**/*',r=>{
  const req=r.request(),u=new URL(req.url()),f=path.join(src,u.pathname.slice(7)||'index.html')
  if(!req.url().startsWith(home)||req.method()!=='GET'||!f.startsWith(src+'/')||/american-fable|Lowdrag-Narrow|eye\.webp/i.test(f.slice(src.length))||!fs.existsSync(f)){
   bad.push(u.pathname);return r.abort()
  }
  return r.fulfill({path:f})
 })
 await p.addInitScript(()=>{localStorage.setItem('studio.beta2.american-fable.track','"demo"');localStorage.setItem('studio.beta2.american-fable.song:night-bloom','{"name":"unmodified"}')})
 await p.goto(home+'?practice=quick&canvas')
 const log=async()=>console.log(await p.locator('#tour b').textContent(),await p.locator('#tour small').textContent())
 const ready=async i=>{await p.waitForFunction(i=>document.querySelector('#tour small')?.textContent.includes('   '+i+' / '),i,{timeout:i===1?120000:42000});await log()}
 const tap=async sel=>p.locator(sel).first().click()
 const dial=async sel=>{const e=p.locator(sel+' input[type=range]').first();await e.focus();await p.keyboard.press('ArrowLeft');await e.blur()}
 await ready(1);await p.locator('.pad').nth(2).click()
 await ready(2)
 const dest=await p.locator('#events').boundingBox()
 await p.locator('.pad').nth(3).dragTo(p.locator('#events'),{targetPosition:{x:Math.floor(dest.width*.34),y:Math.floor(dest.height/2)}})
 await ready(3);await dial('#bloomDials')
 await ready(4);await dial('#masterDial')
 await ready(5);await tap('#bank [data-signal="1"]')
 await ready(6);await tap('#bank [data-signal="0"]')
 await ready(7);await tap('#mapSong')
 await ready(8);await p.locator('.partList button').filter({hasText:'Chorus'}).first().click();await tap('.mapLine')
 await ready(9);await tap('#bloomPhrase')
 await ready(10);await tap('#bloomPhrase')
 await ready(11);await tap('#outputs');await tap('[data-board=apple11]')
 await ready(12);await tap('#recordsOpen')
 await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
 await p.mouse.move(50,1);await p.waitForTimeout(650);await tap('#recordsOpen')
 await ready(13);const save=p.waitForEvent('download');await tap('#collect');await save
 await ready(14);await tap('#projectMenu');await p.waitForFunction(()=>document.querySelector('#tour b')?.textContent==='End of guide')
 const track=await p.evaluate(()=>[localStorage.getItem('studio.beta2.american-fable.track'),localStorage.getItem('studio.beta2.american-fable.song:night-bloom')])
 assert.deepEqual(track,['"demo"','{"name":"unmodified"}']);assert.deepEqual(bad,[]);console.log('PASS')
 }catch(e){console.log(e.message.slice(0,820),bad.slice(0,3));process.exitCode=1}
 finally{await browser.close()}
})()
