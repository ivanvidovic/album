// Exercise actual Skin sheets on a known envelope, independently of the project.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 try{
  const p=await b.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/pixel-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0;background:#141414"></body>'}))
  await p.goto(new URL('/pixel-check',process.env.STUDIO_URL||'http://127.0.0.1:51842/').href)
  const result=await p.evaluate(async()=>{
   const {normalize,look,mainFish,createBand,matchesInk,warmInks,highDesert,init}=await import('/src/interface/threads.js')
   const clock={peaks:new Float32Array(6000).fill(.82),frames:1440,duration:60,time:30}
   const song={settings:{},lines:[]},rows=[]
   const W=824,H=86
   function measure(v,d,r){
    const c=document.createElement('canvas')
    c.width=W*r;c.height=Math.round(H*r);c.style.display='block';c.style.width=W+'px'
    const g=c.getContext('2d',{willReadFrequently:true})
    g.setTransform(r,0,0,c.height/H,0,0)
    createBand().render(g,W,H,clock,song,v,d,'#eee',1,-1,null,null,true)
    const {data}=g.getImageData(0,0,c.width,c.height)
    let top=c.height,bottom=-1,paint=0
    const colors=new Set()
    for(let i=3;i<data.length;i+=4)if(data[i]>32){
     const y=Math.floor(i/(c.width*4));top=Math.min(y,top);bottom=Math.max(y,bottom)
     paint++
     if(data[i]>128)colors.add((data[i-3]<<16)|(data[i-2]<<8)|data[i-1])
    }
    if(r===1&&d===1)document.body.append(c)
    return {height:(bottom-top+1)/r,density:paint/(c.width*c.height),colors:colors.size}
   }
   for(const d of [1,0]){
    const a=measure(init,d,1),b=measure(highDesert(),d,1)
    rows.push([a,b])
    for(const id of mainFish){
     const v=normalize({...look(id),w:36})
     await new Promise((resolve,reject)=>{
      const t=setTimeout(()=>reject(Error('Ink timeout '+id)),30000)
      function f(e){if(matchesInk(v,d,e.detail)){clearTimeout(t);window.removeEventListener('pigmentsready',f);resolve()}}
      window.addEventListener('pigmentsready',f)
      warmInks([v],d)
     })
     rows.push([1,1.25,2].map(r=>measure(v,d,r)))
    }
   }
   return rows
  })
  console.log('standard + weave',result[0],'first skin',result[1])
  for(const [i,row] of result.entries()){
   for(const sample of row){
    assert(sample.height>=60&&sample.height<=72,JSON.stringify({i,sample}))
    assert(sample.density>.35)
    if(i%13)assert(sample.colors>30)
   }
  }
  if(process.env.AVS_SHOTS)await p.screenshot({path:process.env.AVS_SHOTS+'/series.png',fullPage:true})
  assert.deepEqual(errors,[]);console.log('PASS all 12 Skin colors at 1x, 1.25x and 2x in both themes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
