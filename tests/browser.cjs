const assert=require('node:assert/strict');
async function check(p,url){
 const root='studio.beta2.american-fable.',errors=[];p.on('pageerror',e=>errors.push(e.message));
 const el=s=>p.locator(s).first(),click=s=>el(s).click(),wait=(n=510)=>p.waitForTimeout(n),key=k=>p.keyboard.press(k);
 await p.addInitScript(root=>{for(let [k,v]of Object.entries({tourDone:true,quality:'low',view:'both'}))if(!localStorage[root+k])localStorage.setItem(root+k,JSON.stringify(v))},root);
 const ready=async()=>{await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:80000});await wait()};
 await p.goto(url+'?canvas&rehearsal');await ready();await key('ArrowRight');
 const coords=()=>p.evaluate(()=>{
  const get=id=>document.getElementById(id),stage=get('stage').getBoundingClientRect();
  const a=['frame','portrait'].map(id=>get(id).getBoundingClientRect()).filter(r=>r.width>0);
  const first=a[0],last=a.at(-1);
  return {x:(first.left+last.right-stage.left-stage.right)*.5,y:(first.top+last.bottom-stage.top-stage.bottom)*.5,scale:get('viewScale').textContent,active:get('screens').dataset.focus,full:get('stage').classList.contains('immersive'),count:a.length}
 });
 const center=async label=>{await wait(690);let c=await coords();console.log(label,JSON.stringify(c));assert.equal(c.full,false);assert.equal(c.scale,'100%');assert(Math.abs(c.x)<.75&&Math.abs(c.y)<.75,label)};
 const pan=async()=>{const a=await el('#stage').boundingBox();await p.mouse.move(a.x+a.width*.5,a.y+a.height*.55);await p.mouse.down({button:'middle'});await p.mouse.move(a.x+a.width*.38,a.y+a.height*.59,{steps:4});await p.mouse.up({button:'middle'});assert(Math.abs((await coords()).x)>5)};
 const queue=async()=>p.locator('#outputDock [data-queue][aria-checked=true]').evaluateAll(els=>els.map(e=>e.dataset.queue));
 const foc=async()=>[await el('#screens').getAttribute('data-focus'),await el('#outputDock [data-board][aria-pressed=true]').getAttribute('data-board'),await el('.outSpec b').innerText()];
 const slider=k=>el('#outputDock [data-axis='+k+']');
 const point=async(s,x,y)=>{const b=await el(s).boundingBox();return [b.x+b.width*x,b.y+b.height*y]};
 const pos=async(s,x)=>el(s).evaluate((e,x)=>{if(x!=null)e.scrollTop=x;return e.scrollTop},x);
 const inspectLayers=async mode=>{
  for(const [sel,id,spots] of [
   ['#portrait','canvas',[[.63,.69,'El Camino'],[.5,.752,'Road markings'],[.16,.16,'Sky']]],
   ['#frame','youtube',[[.57,.827,'El Camino'],[.5,.951,'Road markings'],[.326,.16,'Sky']]]
  ]){
   for(const [x,y,label] of spots){
    await p.mouse.click(...await point(sel,x,y));
    const where=mode+' '+id+' '+label;
    assert(await el('#palette').isVisible(),where+' palette');
    assert.equal(await el('#paletteTitle').innerText(),label,where);
    assert.equal(await el('#palette').getAttribute('data-output'),id,where);
    assert.equal(await el('#'+mode).getAttribute('aria-pressed'),'true',where);
    assert(await el('#localRows input[type=range]').isVisible(),where+' controls');
    await click('#dismiss')
   }
  }
  console.log('PASS single-click car, road, sky in '+mode+' on both boards')
 };
 try{
 assert(await el('aside #workspaces').isVisible());assert.equal(await p.locator('header #workspaces').count(),0);
 await inspectLayers('compose');
 await click('#outputs');await click('[data-queue=canvas]');assert.deepEqual(await queue(),['canvas']);
 await inspectLayers('outputs');assert.deepEqual(await queue(),['canvas']);
 assert.deepEqual(await foc(),['wide','youtube','YouTube']);
 await p.mouse.click(...await point('#portrait',.15,.83));assert.deepEqual(await foc(),['tall','canvas','Spotify Canvas']);assert(!await el('#palette').isVisible());
 await slider('Zoom').evaluate(el=>{el.value=131;for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}))});
 await click('[data-board=youtube]');assert.equal(await slider('Zoom').inputValue(),'100');assert.deepEqual(await queue(),['canvas']);
 await click('[data-board=canvas]');assert.equal(await slider('Zoom').inputValue(),'131');
 await pan();await click('#viewScale');await center('pair, portrait active');
 await p.setViewportSize({width:1440,height:920});await center('after resize');
 await click('#sideToggle');await center('after hide');await click('#sideToggle');await center('after show');
 await p.reload();await ready();await center('after reload');assert.deepEqual(await queue(),['canvas']);
 // Native 100% can put the paper outside the visible stage. Fit before clicking.
 await click('#backFit');await wait(750);await key('Home');await wait();await p.mouse.click(...await point('#frame',.13,.82));assert.deepEqual(await foc(),['wide','youtube','YouTube']);assert(!await el('#palette').isVisible());
 await pan();await key('Numpad0');await center('Numpad 0');
 await key('Home');await wait();await pan();await p.mouse.dblclick(...await point('#stage',.58,.097));await center('pasteboard');
 await key('Home');await wait();await p.mouse.dblclick(...await point('#frame',.16,.63));await center('empty paper');
 await key('Home');await wait();await click('[data-view=wide]');await wait();await pan();await click('#viewScale');await center('single YouTube');
 await click('[data-view=tall]');await wait();await pan();await click('#viewScale');await center('single Canvas');
 await key('Home');await wait();await key('f');await wait();assert((await coords()).full);await key('Escape');await wait();assert(!(await coords()).full);
 await click('[data-view=both]');await wait();await click('#compose');await p.setViewportSize({width:1280,height:674});await wait();
 await click('[data-tab=motion]');const before=await pos('.rack',138);assert(before>20);
 const top=await el('#workspaces').boundingBox();await click('#outputs');const out=await pos('#outputDock',53);assert(out>10);
 await click('#compose');assert.equal(await pos('.rack'),before);await click('#outputs');assert.equal(await pos('#outputDock'),out);
 assert.deepEqual(await el('#workspaces').boundingBox(),top);
 await click('[data-queue=apple34]');assert.deepEqual(await queue(),['canvas','apple34','apple11']);assert.equal(await el('#exportCount').innerText(),'3');
 console.log('PASS sidebar + independent framing, Apple pairing, active/queue, scroll memory');
 for(const width of [1520,1366,1024,784,619,390,325]){
  await p.setViewportSize({width,height:768});await wait(155);await click('#theme');
  if(width<780){await pos('main',530);const t=await el('.inspectorHead').boundingBox();const m=await el('main').boundingBox();assert(Math.abs(m.y-t.y)<1,'sticky '+width)}
  const bad=await p.evaluate(()=>['.bar','#outputDock','aside','#workspaces','#stage #viewportTools'].filter(s=>{const n=document.querySelector(s);return n.scrollWidth>n.clientWidth+1}));
  assert.deepEqual(bad,[],width+' overflow')
 }
 assert.deepEqual(errors,[]);console.log('PASS responsive, light and dark, both, single, fullscreen');
 }catch(e){await p.screenshot({path:require('node:path').join(require('node:os').tmpdir(),'studio-layout-fail.png')});throw e}
}
async function run(){
 const {chromium}=require('playwright');
 const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/');
 if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Run the smoke test on localhost');
 if(!url.pathname.endsWith('/'))url.pathname+='/';
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']});
 try{
  const p=await browser.newPage({viewport:{width:1520,height:980},acceptDownloads:true});
  await check(p,url.href)
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
