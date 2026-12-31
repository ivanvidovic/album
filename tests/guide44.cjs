const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']})
 try{
  const p=await b.newPage({viewport:{width:1300,height:820}}),errors=[]
  p.setDefaultTimeout(65000)
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,350))})
  await p.goto('http://127.0.0.1:51842/?canvas')
  await p.waitForFunction(()=>document.querySelector('#busy').hidden)
  await p.click('#outputs')
  await p.click('[data-board=youtube]')
  await p.click('#guides')
  const val=async(axis,v,bypass=false)=>p.evaluate(([axis,v,altKey])=>{
   const s=document.querySelector('#outputDock [data-axis="'+axis+'"]')
   if(s.disabled)throw Error(axis+' disabled')
   s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,altKey}))
   s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}))
   const result=Number(s.value)
   s.dispatchEvent(new Event('change',{bubbles:true}))
   s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))
   return result
  },[axis,v,bypass])
  assert.equal(await val('Zoom',150),150)
  assert.equal(await val('X',13),12)
  assert.equal(await val('Y',-13),-12)
  assert.equal(await val('X',13,true),13)
  console.log('PASS YouTube focus and Alt release')
  await p.click('#guideMenu')
  await p.locator('#guideOptions input').first().uncheck()
  await p.click('#guideMenu')
  assert.equal(await val('Y',-13),-13)
  await p.click('#guideMenu')
  await p.locator('#guideOptions input').first().check()
  await p.click('#guideMenu')
  for(const x of ['canvas','apple34','apple11','shorts','reels','story','feed','tiktok','stage','square','custom']){
   await p.click('[data-board='+x+']')
   await p.waitForTimeout(110)
   const ok=await p.evaluate(()=>[...document.querySelectorAll('.guideOverlay')].every(svg=>{
    const box=svg.querySelector('rect.activeSafe')
    return box&&box.width.baseVal.value>0&&box.height.baseVal.value>0&&!svg.innerHTML.includes('NaN')
   }))
   assert(ok,x)
  }
  assert.deepEqual(errors,[])
  console.log('PASS both overlays for all formats, independent snapping')
 }finally{await b.close()}
})()
