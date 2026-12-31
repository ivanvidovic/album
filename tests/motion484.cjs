const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
try{
 const p=await b.newPage()
 await p.route('**/motion-check',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
 await p.goto(new URL('/motion-check',process.env.STUDIO_URL||'http://127.0.0.1:51842/').href)
 const results=await p.evaluate(async()=>{
  const {createTide}=await import('/src/interface/tide.js')
  const {createBand,look,mainFish,normalize,init,highDesert,matchesInk,warmInks}=await import('/src/interface/threads.js')
  const song={settings:{},lines:[]},clock={peaks:new Float32Array(6000).fill(.84),frames:1440,duration:60,time:0}
  const W=780,H=92,canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H})
  const ink=canvas(),g=ink.getContext('2d',{willReadFrequently:true}),head=document.createElement('i')
  const render=(band,style,reveal=1)=>band.render(g,W,H,clock,song,style,1,'#eee',reveal,-1,null,null,true,clock.time)
  const band=createBand()
  render(band,init)
  const still=ink.toDataURL()
  band.touch(.1,1);band.touch(.6);render(band,init)
  const staticBars=still===ink.toDataURL()&&!band.busy()
  const runs=[]
  for(const [a,b] of [[false,false],[true,false],[false,true],[true,true]]){
   const layer=canvas(),flow=createTide(layer,head)
   flow.begin(flow.capture(clock,song,a?highDesert():init),0,false,b)
   const step=t=>flow.step(t,ink,W,H,1,'#eee',0,0)
   step(0)
   if(!a&&!b){
    const motion=step(450)
    for(let j=0;j<300;j++){
     const v=motion.bar(j,300,.7)
     if(v.y!==.5||v.dx||v.tip||v.mid)throw Error('Unexpected neutral spring')
    }
   }
   step(599);const before=flow.active
   step(600);const middle=flow.active
   if(middle)step(2199)
   const late=flow.active
   if(late)step(2200)
   runs.push([before,middle,late,flow.active])
  }
  const compare=[]
  for(const id of mainFish){
   const v=normalize({...look(id),w:36})
   await new Promise((resolve,reject)=>{
    const t=setTimeout(()=>reject(Error('Pigment timeout')),20000)
    function f(e){if(matchesInk(v,1,e.detail)){clearTimeout(t);window.removeEventListener('pigmentsready',f);resolve()}}
    window.addEventListener('pigmentsready',f);warmInks([v],1)
   })
   for(const at of [0,60]){
    clock.time=at
    const draw=dx=>{
     render(createBand(),v,{bar:()=>({dx,tip:dx,mid:dx,rx:dx,ry:0,y:1,r:1,factor:1})})
     return g.getImageData(0,0,W,H).data
    }
    const a=draw(0),b=draw(17)
    let diff=0,n=0
    for(let y=1;y<H-1;y++)for(let x=35;x<W-40;x++){
     const i=(x+y*W)*4
     if(a[i+3]<128)continue
     for(let k=0;k<3;k++){diff+=Math.abs(a[i+k]-b[i+68+k]);n++}
    }
    compare.push(diff/n)
   }
  }
  return {runs,staticBars,samples:compare.length,maxMean:Math.max(...compare)}
 })
 console.log(results)
 assert(results.staticBars&&results.maxMean<1&&results.samples===24)
 assert.deepEqual(results.runs[0],[true,false,false,false])
 for(const test of results.runs.slice(1))assert.deepEqual(test,[true,true,true,false])
 console.log('PASS neutral scrub, Tide routing, translated pigment registration')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
