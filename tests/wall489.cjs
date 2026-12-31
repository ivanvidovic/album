// Check boundary poses and stacking, including duplicate and offscreen sleeves.
// Use a private profile and the supplied launcher's localhost origin.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
function routes({at=0,scroll=null,mid=false}={}){
 const check=(x,msg)=>{if(!x)throw Error(msg)}
 const visible=()=>[...shelf.children].flatMap(b=>{
  if(b.hidden)return []
  const [x,y,w]=rectLocal(b),op=+getComputedStyle(b).opacity
  if(op<.001||x+w/2<=0||x-w/2>=stage.clientWidth||y+w/2<=0||y-w/2>=stage.clientHeight)return []
  return [[+b.dataset.index,x,y,w,op]]
 }).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 let worst=0
 const compare=(from,to,what)=>{
  check(from.length===to.length,what+' count '+from.length+' / '+to.length+' '+JSON.stringify([from,to]).slice(0,220))
  for(let j=0;j<from.length;j++){
   const [k,x,y,w,op]=from[j],[l,X,Y,W,O]=to[j],err=Math.max(Math.abs(x-X),Math.abs(y-Y),Math.abs(w-W))
   check(k===l&&err<.12&&Math.abs(op-O)<.005,what+' offset '+JSON.stringify([from[j],to[j]]))
   worst=Math.max(worst,err)
  }
 }
 const pose=t=>{for(const a of formation.tracks){a.pause();a.currentTime=t*host.gridDuration}}
 const move=(k,partial=false)=>{
  const label=names[styleB]+' to '+names[k]
  const old=visible()
  chooseLayout(k);check(!!formation,label+' no formation')
  const tiles=formation.tracks.filter(a=>a.effect.target.parentNode===shelf)
  const levels=tiles.map(a=>+a.effect.getKeyframes()[0].zIndex)
  check(new Set(levels).size===tiles.length,label+' depth tie')
  const front=tiles[levels.indexOf(Math.max(...levels))].effect.target
  check(+front.dataset.index===at,label+' wrong selection')
  pose(0);compare(old,visible(),label+' start')
  for(const t of [.12,.33,.55,.80]){
   pose(t)
   const depth=tiles.map(a=>+getComputedStyle(a.effect.target).zIndex)
   check(depth.every((x,i)=>x===levels[i]),label+' layer swap at '+t)
   if(partial&&t===.33)return
  }
  pose(1);const end=visible()
  finishFormation()
  compare(end,visible(),label+' end')
  check(!shelf.querySelector('[style*="visibility: hidden"]')&&selection===at&&styleB===k,label+' wrong landing')
 }
 selection=at;offset=0;arrange(true)
 if(scroll!==null){shelf.scrollTop=scroll;gridY=shelf.scrollTop;arrange(false)}
 if(mid){move(2,true);move(5,true);move(7,true);move(3,true);move(7)}
 else for(let i=0;i<7;i++){move(i);move(7)}
 return [stage.clientWidth,stage.clientHeight,s.count,at,worst]
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:760}}),errors=[]
  p.setDefaultTimeout(120000)
  p.on('pageerror',error=>errors.push(error.message))
  await p.addInitScript(()=>localStorage.setItem('studio.beta2.american-fable.quality','"low"'))
  const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/')
  url.search='?canvas'
  await p.goto(url.href)
  await p.waitForFunction(()=>document.querySelector('#busy')?.hidden)
  const proof=await p.evaluate(async()=>{
   const {print}=await import('/src/modules/editions.js')
   const {defaultsFor}=await import('/src/modules/editions.js')
   return [6,9,20].map(i=>{
    const draw=t=>print(i,240,defaultsFor(i),t).toDataURL()
    const start=draw(0)
    return [start.length>2200,start!==draw(.19),start===draw(0)]
   })
  })
  assert(proof.flat().every(Boolean))
  await p.click('#tab-motion')
  const flower=await p.locator('#bloomPanel').isVisible()
  if(!flower)await p.click('#skyOpen')
  const slider=p.locator(flower?'#bloomDials-corolla':'#pick-skyOffset')
  await slider.click()
  const clean=el=>{
   el.focus({preventScroll:true})
   const c=getComputedStyle(el)
   return !c.filter.includes('drop-shadow')&&c.textDecorationLine==='none'
  }
  assert(await slider.evaluate(clean))
  await p.keyboard.press('Escape')
  await p.click('#tab-lyrics')
  assert(await p.locator('#lyricList .songRow').first().evaluate(clean))
  await p.keyboard.press('Tab')
  assert(await p.evaluate(()=>document.documentElement.hasAttribute('data-tab-nav')))
  console.log('PASS independent motion prints and Studio focus')
  await p.click('#recordsOpen');await p.waitForFunction(()=>window.recordsBridge?.surface&&!recordsBridge.moving)
  const r=p.frames()[1],ev=(...args)=>r.evaluate(...args)
  await r.waitForFunction(()=>ready&&sweep===1&&!shuttle)
  await ev(()=>{if(!track.paused)play();chooseLayout(7);mode('browse')})
  await r.waitForFunction(()=>s.mode==='browse'&&!shuttle&&shelf.children.length)
  await p.mouse.move(10,88)
  for(const [width,height,n] of [[1280,760,30],[1920,708,30],[834,1112,30],[390,844,30],[1271,799,12],[1311,810,3]]){
   await p.setViewportSize({width,height})
   await r.waitForFunction(([w,h])=>stage.clientWidth===w&&stage.clientHeight===h,[width,height])
   if(await ev(()=>s.count)!==n+1){
    await ev(n=>{const el=$('mockCount');el.value=n;el.dispatchEvent(new Event('change'))},n)
    await r.waitForFunction(n=>pool.length===n+1&&shelf.children.length,n)
   }
   for(const args of [{at:0},{at:n},{at:n,mid:true}])console.log('PASS routes',await ev(routes,args))
   if(width===1280){
    console.log('PASS scrolled',await ev(routes,{at:0,scroll:800}))
    await ev(()=>{rotate(1);chooseLayout(3);chooseLayout(5)})
    await r.waitForFunction(()=>!shuttle&&!formation&&!layoutFrame&&styleB===5)
    await ev(()=>chooseLayout(7));await r.waitForFunction(()=>!formation&&styleB===7)
    for(let j=0;j<4;j++){
     console.log('PASS rotation',await ev(routes,{at:11}))
     if(j<3){await ev(()=>rotate(1));await r.waitForFunction(()=>!stage.classList.contains('turn'))}
    }
   }
  }
  await p.emulateMedia({reducedMotion:'reduce'})
  await r.waitForFunction(()=>reduced.matches)
  assert(await ev(()=>[1,7,4,7].every(i=>{chooseLayout(i);return !formation&&styleB===i})))
  assert.deepEqual(errors,[])
  console.log('PASS reduced motion and no browser errors')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
