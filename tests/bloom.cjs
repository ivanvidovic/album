// Exercise the actual browser app offline with all remote requests blocked.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const src=path.resolve(__dirname,'..'),home='https://studio-fixture.github.io/album/'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--mute-audio','--disable-dev-shm-usage']})
 try{
 const p=await browser.newPage({viewport:{width:1280,height:840}}),bad=[]
 p.setDefaultTimeout(90000)
 p.on('pageerror',e=>bad.push(e.message))
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,180))})
 await p.route('**/*',r=>{
  const req=r.request(),u=new URL(req.url()),f=path.join(src,u.pathname.slice(7)||'index.html')
  if(!req.url().startsWith(home)||req.method()!=='GET'||!f.startsWith(src+'/')||/american-fable|Lowdrag-Narrow|eye\.webp|road-test/i.test(f.slice(src.length))||!fs.existsSync(f)){
   bad.push(u.pathname);return r.abort()
  }
  return r.fulfill({path:f})
 })
 await p.goto(home+'?canvas')
 const ready=()=>p.waitForFunction(()=>document.querySelector('#busy')?.hidden&&document.querySelectorAll('#lineTrack button').length===10)
 await ready()
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('studio.beta2.american-fable.song:night-bloom')))
 const s=await state()
 assert.equal(s.name,'Night Bloom');assert.equal(s.cues.length,8);assert.equal(s.markers.length,4)
 assert.ok(s.sections.some(p=>p.type==='Chorus'&&p.from===480))
 const wait=p.waitForEvent('download');await p.click('#collect');const file=await wait
 const copy=await file.path()
 if(process.env.BLOOM_AVS)await file.saveAs(process.env.BLOOM_AVS)
 console.log('Saved',file.suggestedFilename(),fs.statSync(copy).size)
 const result=await p.evaluate(async s=>{
  const {resolved,ids}=await import('./src/modules/outputs.js')
  const {output}=await import('./src/modules/renderer.js')
  const {createBloom}=await import('./albums/night-bloom/scene.js')
  const {analyze}=await import('./src/modules/analysis.js')
  const data=await new OfflineAudioContext(2,1,44100).decodeAudioData(await(await fetch('./assets/audio/night-bloom.mp3')).arrayBuffer())
  const features=await analyze(data),clock={features,frames:960,elapsedFrame:0},scene=createBloom()
  if(Math.round(24*data.duration)!==960)throw Error('Soundtrack length')
  const done=[]
  for(const id of ids){
   const v=resolved(s,id,960),b=v.settings.board,c=document.createElement('canvas')
   c.width=Math.round(b.width/4);c.height=Math.round(b.height/4)
   const r=output(c,scene,b.tall,true)
   function paint(f,offset=null){
    r.draw(f,v,clock,null,offset)
    const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    let lo=255,hi=0,h=42
    for(let i=0;i<bytes.length;i+=4){lo=Math.min(lo,bytes[i]);hi=Math.max(hi,bytes[i]);h=Math.imul(h^bytes[i],16777619)}
    if(hi-lo<85)throw Error(id+' blank')
    return h
   }
   try{
    const f=b.loop?b.start:537,h=paint(f)
    if(h===paint(f+49))throw Error(id+' still')
    if(h!==paint(f))throw Error(id+' seek mismatch')
    if(b.loop&&h!==paint(f+b.count))throw Error(id+' loop closure')
    if(id==='youtube'){
     if(new Set([0,144,268,389,505,625].map(f=>paint(f))).size!==6)throw Error('Looks')
     for(const k of ['texture','gain','corolla','lockup','brand','caption']){
      const prev=v.settings[k];v.settings[k]=typeof prev==='boolean'?false:0
      if(h===paint(f))throw Error(k+' inactive')
      v.settings[k]=prev
     }
    }
    done.push(id)
   }finally{r.release()}
  }
  return done
 },s)
 assert.equal(result.length,12);console.log('Motion, deterministic seeks, output controls and loop closure',result.join(', '))
 await p.click('#theme')
 await p.click('#art');const dial=p.locator('#bloomDials input[type=range]').first()
 await dial.focus();await p.keyboard.press('Home');await dial.blur()
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('studio.beta2.american-fable.song:night-bloom')).settings.corolla===0)
 await p.reload();await ready();assert.equal((await state()).settings.corolla,0)
 await p.setInputFiles('#projectFile',{name:'Night-Bloom.avs',mimeType:'application/zip',buffer:fs.readFileSync(copy)})
 const id=await p.waitForFunction(()=>{const id=JSON.parse(localStorage.getItem('studio.beta2.american-fable.pagesProject'));return id?.startsWith('project-')&&id})
 const project=await id.jsonValue()
 await p.reload();await ready()
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('studio.beta2.american-fable.pagesProject'))),project)
 assert.equal((await state()).settings.corolla,0)
 assert.deepEqual(bad,[])
 console.log('PASS portable project, independent edits, restore and isolation')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
