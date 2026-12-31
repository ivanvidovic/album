// Verify the live compositor and background frames against the export path.
// No project data or real-time timing assumptions required.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage(),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('/README.md',process.env.STUDIO_URL||'http://127.0.0.1:51842/').href)
  const info=await page.evaluate(async()=>{
   const {canvas}=await import('/src/engine/scene.js')
   const {compositor}=await import('/src/engine/compositor.js')
   const {exposure,mapping}=await import('/src/engine/surface.js')
   const {strokeQueue,transfer}=await import('/src/engine/transfer.js')
   const {strength,shapeSeed,tearMix}=await import('/src/engine/techniques.js')
   const {heading}=await import('/src/engine/direction.js')
   const diff=(a,b)=>{let max=0;for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]));return max}
   function fill(w,h,index=0){
    const c=canvas(w,h),g=c.getContext('2d')
    for(let j=0;j<h;j++){
     g.fillStyle='rgb('+(j*19%256)+','+((j*9+42*index)%256)+','+(255-j%256)+')';g.fillRect(0,j,w,1)
    }
    return c
   }
   const native=canvas(227,133),view=canvas(227,133)
   document.body.append(view)
   const stock=fill(57,55),press=fill(58,56),grain=fill(59,57),mask=fill(173,145)
   const settings={texture:65,grain:20,fiber:38,print:20,flecks:35,printFps:12}
   const e=mapping(exposure(17,settings),settings,1,2,6,false)
   const base=fill(view.width,view.height),outputs=[compositor(native),compositor(view)]
   for(const g of outputs)g.warm(base,mask,stock,press,grain)
   function compare(){
    const frame=[native,view].map((c,i)=>{
     const g=outputs[i]
     if(i)g.present(base,stock,press,grain,e,mask)
     else{g.begin(mask);g.changed(base);g.drawImage(base,0,0,c.width,c.height);g.end(stock,press,grain,e,mask)}
     const gl=c.getContext('webgl2'),d=new Uint8Array(c.width*c.height*4)
     gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,d)
     if(gl.getError()||!d.some((v,k)=>k%4===0&&v>45))throw Error('Bad render')
     return d
    })
    return diff(...frame)
   }
   const delta=[compare()]
   base.width=204;base.height=128;base.getContext('2d').drawImage(fill(204,128),0,0)
   for(const [i,c] of [native,view].entries()){
    c.width=204;c.height=128;outputs[i].resize(base,[stock,press,grain],[stock,press,grain])
   }
   delta.push(compare())
   const pixels=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data
   const images=[0,1].map(i=>{
    const v=fill(122,104,i)
    return {v,pixels:new Uint32Array(pixels(v).buffer),a:new Uint8Array(122*104).fill(255),xy:[450,406]}
   })
   const scene={art:{stock:fill(512,512)},plate:(i,k)=>images[k]}
   const wait=()=>new Promise(ok=>setTimeout(ok,12))
   for(const cut of ['tear','ink','brush']){
    const q={cut,frame:80,span:12,seed:9,values:[1,0]},before={frame:0,values:[0,0]}
    const effect=transfer(scene),progress=5/12
    const wanted=effect(before.values,q.values,cut,shapeSeed(q),progress,1,null,null,heading(q),true,strength(q),tearMix(q))
    const queue=strokeQueue(scene)
    let actual
    try{
     queue.read([before,q],{mask:0,idx:0},72,240)
     for(let i=0;i<180&&!actual;i++){
      await wait()
      actual=queue.read([before,q],{mask:1,idx:1,progress},84,240)
     }
     if(!actual)throw Error(cut+' worker timed out')
     delta.push(diff(pixels(actual[0]),pixels(wanted[0])))
    }finally{queue.release()}
   }
   const {cloudSampler}=await import('/src/engine/sky.js')
   const source={w:132,h:90,stride:132+1020}
   source.life=Uint16Array.from({length:source.h*source.stride},(_,i)=>(17*i)%4096)
   source.rgb=Uint8Array.from({length:source.life.length*4},(_,i)=>31*i%256)
   const sample=cloudSampler(source)
   const worker=new Worker('/src/engine/sky-worker.js',{type:'module'})
   try{
    worker.postMessage({source})
    for(const step of [1,2,3]){
     const w=112,h=28,params=[.27,825.28,13,400,1,step]
     const image=await new Promise((resolve,reject)=>{
      worker.onmessage=e=>resolve(e.data.image)
      worker.onerror=reject;worker.postMessage({w,h,params,id:1,frame:31})
     })
     const expected=new Uint8ClampedArray(w*h*4)
     sample(expected,{width:w,height:h},...params)
     delta.push(diff(image.data,expected))
    }
   }finally{worker.terminate()}
   return {device:outputs[1].device,delta}
  })
  console.log(info)
  assert.deepEqual(info.delta,[0,0,0,0,0,0,0,0]);assert.deepEqual(errors,[])
  console.log('PASS WebGL live vs offscreen before and after resize, Tear, Ink, Brush and three sky sampling densities')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
