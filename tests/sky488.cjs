// Compare the rendered sky to the exact source plate in a fresh local page.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 try{
  const p=await b.newPage()
  await p.goto(new URL('/README.md',process.env.STUDIO_URL||'http://127.0.0.1:51842/').href)
  const stats=await p.evaluate(async()=>{
   const {cloudPress,wrapSky}=await import('/src/engine/sky.js')
   const im=new Image()
   im.src='/albums/american-fable/art/panorama.png';await im.decode()
   const strip=wrapSky(im),sky=cloudPress(im,strip)
   const c=document.createElement('canvas');c.width=1018;c.height=422
   const g=c.getContext('2d',{willReadFrequently:true});g.translate(-452,-36)
   const sample=(frame,frames,rate=5,offset=0,evolution=100,seed=0,level=1,ahead=0)=>{
    sky(g,frame/frames,frames/24,rate,false,{skyOffset:offset,skySeed:seed,evolution},level,ahead)
    return g.getImageData(0,0,1018,422).data
   }
   const diff=(a,b)=>{
    let max=0,sum=0
    for(let i=0;i<a.length;i++){
     const v=Math.abs(a[i]-b[i]);max=Math.max(max,v);sum+=v
    }
    return [max,sum/a.length]
   }
   const photo=sample(0,5590,0),entry=sample(0,5590)
   const start=diff(photo,entry),cycles=[]
   for(const frames of [5590,192,72])for(const wind of [5,-5,0]){
    const last=sample(frames-1,frames,wind),first=sample(0,frames,wind)
    const end=diff(sample(frames,frames,wind),first)[0]
    const seam=diff(last,first)[1],following=diff(first,sample(1,frames,wind))[1]
    cycles.push({frames,wind,end,seam,following})
   }
   let repeat=0,worker=0
   for(const [offset,seed,wind,evol] of [[0,0,-5,0],[41.8,1,5,160],[100,4,5,35]]){
    for(const level of [1,2,3]){
     const draw=(f,a=0)=>sample(f,5590,wind,offset,evol,seed,level,a)
     const reference=draw(2124);draw(2123,5590)
     await new Promise(resolve=>setTimeout(resolve,100))
     worker=Math.max(worker,diff(reference,draw(2124,5590))[0])
     for(const f of [0,386,1863,2794,2795,3013,3950,4979,5589]){
      const a=draw(f);draw(f+17)
      repeat=Math.max(repeat,diff(draw(f),a)[0])
     }
    }
   }
   return {start,cycles,worker,repeat}
  })
  console.log(JSON.stringify(stats))
  assert.equal(stats.start[0],0);assert.equal(stats.worker,0);assert.equal(stats.repeat,0)
  for(const row of stats.cycles){
   assert.equal(row.end,0)
   assert(Math.abs(row.seam-row.following)<.25)
  }
  console.log('PASS full photographic opening, master and short loops, three levels, seeds, seeks and worker')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
