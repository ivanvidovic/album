// Encode excerpts from Night Bloom on the bundled desktop server. Only the temporary test directory is written.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const run=require('node:child_process').execFileSync
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'avs-export46-'))
 try{
  const p=await browser.newPage()
  const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
  assert.equal(url.hostname,'127.0.0.1');url.search='?demo&canvas';await p.goto(url.href)
  await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:60000})
  for(const id of ['youtube','canvas']){
   const next=p.waitForEvent('download',{timeout:120000})
   await p.evaluate(async id=>{
    const {createBloom}=await import('/albums/night-bloom/scene.js')
    const {renderFilm,detect,download}=await import('/src/modules/export.js')
    const {resolved,job}=await import('/src/modules/outputs.js')
    const {Transport}=await import('/src/engine/audio.js')
    const {analyze}=await import('/src/modules/analysis.js')
    const clock=new Transport(24),scene=createBloom()
    const data=await clock.decode(await(await fetch('/assets/audio/night-bloom.mp3')).blob())
    clock.load(data);clock.features=await analyze(data.data)
    const s=JSON.parse(localStorage['studio.beta2.american-fable.song:night-bloom'])
    Object.assign(s.delivery.profiles[id],{full:false,count:id==='canvas'?72:24,start:480})
    const args=job(s,id,clock.frames,'Test')
    const url=await renderFilm({...args,engine:'cpu',local:await detect(),cpu:true},resolved(s,id,clock.frames),clock,scene,()=>{},()=>false)
    download(url,args.name)
   },id)
   const file=path.join(temp,id+'.mp4')
   await (await next).saveAs(file)
   const streams=JSON.parse(run('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
   assert.deepEqual(streams.map(s=>s.codec_type),id==='youtube'?['video','audio']:['video'])
   assert.equal(+streams[0].nb_frames,id==='youtube'?24:72)
   assert.equal(streams[0].width,id==='youtube'?1920:594)
   if(id==='youtube'){
    const samples=run('ffmpeg',['-loglevel','error','-i',file,'-vn','-f','s16le','-'])
    assert(samples.some(n=>n>30))
   }
   console.log('PASS',id,streams.map(s=>s.codec_name),streams[0].nb_frames)
  }
 }finally{await browser.close();fs.rmSync(temp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
