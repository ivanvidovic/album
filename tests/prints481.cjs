const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--disable-gpu']})
 try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('http://127.0.0.1:51842/',r=>r.fulfill({body:'<!doctype html>',contentType:'text/html'}))
 await p.goto('http://127.0.0.1:51842/')
 const tests=await p.evaluate(async()=>{
  const m=await import('/src/interface/threads.js')
  const clock={frames:900,time:19,duration:37.5,peaks:Float32Array.from({length:1200},(_,i)=>.65+.21*Math.cos(i*.133)+.11*Math.sin(i*.15))}
  const state={settings:{lyricMode:true},lines:[{text:'One two three',frame:31,end:326},{text:'four five six',frame:446,end:750}]}
  const c=document.createElement('canvas');c.width=750;c.height=110
  const g=c.getContext('2d',{willReadFrequently:true}),s=m.createBand(),rows=[]
  const hash=x=>g.getImageData(x,0,356,110).data.reduce((n,b)=>Math.imul(n^b,16777619),1)
  for(const w of [1,36])for(const d of [0,1]){
   const i=w===1?m.highDesert().p:m.mainFish[0]
   for(const finish of ['Glaze','Overprint','Classic','Etch'])for(const method of [2,5,7,8,9]){
    const v=m.normalize({...m.look(i),w,finish,method})
    if(w===36)await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('texture timeout')),5500)
     window.addEventListener('pigmentsready',()=>{clearTimeout(timer);resolve()},{once:true});m.warmInks([v],d)
    })
    s.render(g,c.width,c.height,clock,state,v,d,'#aaa',1,-1,null,null,true)
    rows.push({w,d,finish,method,left:hash(0),right:hash(394)})
   }
  }
  return rows
 })
 for(const w of [1,36])for(const d of [0,1]){
  const rows=tests.filter(x=>x.w===w&&x.d===d)
  assert.equal(new Set(rows.map(x=>x.left)).size,4)
  for(const f of new Set(rows.map(x=>x.finish)))assert.equal(new Set(rows.filter(x=>x.finish===f).map(x=>x.right)).size,5)
 }
 assert.deepEqual(errors,[]);console.log('PASS',tests.length,'finish/unplayed combinations for woven and natural in dark and light')
 }finally{await b.close()}
})()
