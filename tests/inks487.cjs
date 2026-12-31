// Exercise every preset in both themes and verify the separate print path.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 try{
  const p=await b.newPage()
  await p.goto(new URL('/README.md',process.env.STUDIO_URL||'http://127.0.0.1:51842/').href)
  const result=await p.evaluate(async()=>{
   const {palette,catalog,polar,look,normalize,albumLook,init,swatch,createBand,albumPalette,customID}=await import('/src/interface/threads.js')
   const song={settings:{},lines:[]},clock={time:18,duration:40,frames:960,peaks:new Float32Array(2000).fill(.82)}
   albumPalette(song)
   const tile=document.createElement('canvas');tile.width=200;tile.height=120
   const ctx=tile.getContext('2d',{willReadFrequently:true})
   const proof=(v,d,preview)=>{
    swatch({ctx,preview,w:195,h:117,width:200,height:120},v,d)
    const data=ctx.getImageData(0,0,200,120).data
    let sum=0
    for(let i=0;i<data.length;i+=4)sum+=data[i]*.24+data[i+1]*.63+data[i+2]*.13
    return sum/24000
   }
   let count=0,graph=0
   const metrics=[]
   for(const d of [0,1]){
    let old=0,bright=0,checked=0
    for(const kind of [init,albumLook()]){
     if(JSON.stringify(palette(kind,d))!==JSON.stringify(palette(kind,d,true)))throw Error('Standard or Artwork changed')
    }
    for(let id=0;id<customID;id++){
     const v=normalize({...look(id),w:catalog[id].fish!=null?23:catalog[id].w})
     const paper=proof(v,d,false),thumb=proof(v,d,true)
     if(!thumb||thumb>=254)throw Error('Empty proof '+id)
     if(id>6){old+=paper;bright+=thumb;checked++}
     for(const finish of ['Glaze','Overprint','Etch','Classic'])for(const method of [8,2,5,7,9]){
      const cfg={...v,finish,method},pair=palette(cfg,d)
      if(!pair[0].every(x=>/^#[0-9a-f]{6}$/.test(x))||!pair[24].every(x=>/^#[0-9a-f]{6}$/.test(x)))throw Error('Invalid color '+id)
      if(palette(cfg,d)!==pair||pair===palette(cfg,1-d))throw Error('Cache cross-contamination')
      if(method===9&&pair[0].some(x=>polar(x)[1]>.015))throw Error('Carbon lost neutrality')
      count++
      if(id===7||id===10||id===6||id===42||id===2){
       ctx.clearRect(0,0,200,120)
       createBand().render(ctx,200,120,clock,song,cfg,d,'#ddd',1,-1,null,null,true)
       const pixels=ctx.getImageData(0,0,200,120).data
       let ink=0
       for(let i=3;i<pixels.length;i+=4)ink+=pixels[i]>32
       if(ink<3900)throw Error('Missing graph '+id)
       graph++
      }
     }
    }
    metrics.push({dark:d,original:old/checked,preview:bright/checked})
   }
   return {metrics,count,graph}
  })
  console.log(result)
  assert(result.metrics.every(m=>m.preview>m.original))
  console.log('PASS all finish and unplayed pairs, thumbnails and representative graphs')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
