// Each context is new. Deliberately simulate loss of a recovery record
// only inside the temporary profile. Never connect to an active browser.
const fs=require('node:fs'),path=require('node:path');
const url=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/');
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Run this test on localhost');
if(!url.pathname.endsWith('/'))url.pathname+='/';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu']});
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'studio-test-')),avs=path.join(tmp,'test.avs');
 try{
 const root='studio.beta2.american-fable.',errors=[];
 const boot=async()=>{
 const p=await b.newPage({viewport:{width:1450,height:900},acceptDownloads:true});
 await p.addInitScript(root=>{for(const [k,v] of Object.entries({tourDone:true,quality:'low',view:'wide'}))localStorage.setItem(root+k,JSON.stringify(v))},root);
 p.on('pageerror',e=>{console.log('error',e.message);errors.push(e.message)});
 p.on('console',m=>{if(!m.text().startsWith('Canvas')&&['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,140))});
 await p.goto(url.href+'?canvas&demo');
 await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:55000});p.setDefaultTimeout(9000);return p};
 let p=await boot();
 const click=async s=>p.locator(s).first().click(),library=async()=>{await click('#projectMenu');await p.waitForTimeout(360)};
 const id=()=>p.evaluate(root=>JSON.parse(localStorage[root+'track']),root);
 const state=()=>p.evaluate(root=>JSON.parse(localStorage[root+'song:'+JSON.parse(localStorage[root+'track'])]),root);
 const change=async from=>{await p.waitForFunction(({root,from})=>JSON.parse(localStorage[root+'track'])!==from,{root,from},{timeout:30000});await p.waitForTimeout(380)};
 const fill=async s=>{await p.locator('.projectPrompt input').fill(s);await click('#acceptProject')};
 const mod=async v=>{await click('#outputs');await p.locator('#outputDock [data-axis=Zoom]').first().evaluate((el,v)=>{el.value=v;for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}))},v);await p.waitForTimeout(440)};
 // Auditioning should be possible while editing, without disturbing the song.
 const untouched=await state();
 await click('[data-tab=lyrics]');await click('#lyricList [data-cue] b');
 await click('.timing summary');await click('.lineLoop');
 await p.waitForFunction(()=>document.querySelector('.wordList .hearing'),null,{timeout:4000});
 assert.equal(await p.locator('.lineLoop').getAttribute('aria-pressed'),'true');
 await click('.wordList button');
 await p.waitForFunction(()=>document.querySelector('.wordList .hearing'),null,{timeout:4000});
 assert.equal(await p.locator('.lineLoop').getAttribute('aria-pressed'),'false');
 await click('#sheetClose');assert.deepEqual(await state(),untouched);
 console.log('PASS phrase and word audition');
 // Work on a duplicate. The original project should keep its own framing.
 await library();await click('#duplicateProject');await fill('First copy');await change('night-bloom');
 await mod(123);const first=await id();
 await library();await p.locator('.currentTitle').fill('My version');await p.keyboard.press('Tab');
 await click('.tilePin');await click('#makeTemplate');await fill('Test master');await p.waitForTimeout(690);
 console.log('items',await p.locator('.projectTile').count(),await p.locator('.projectTile img').evaluateAll(a=>a.map(e=>e.naturalWidth)));
 assert.equal(await p.locator('.projectTile').count(),2);assert(await p.locator('.tilePin[aria-pressed=true]').count()===2);
 await click('#duplicateProject');await fill('Fork');await change(first);assert.equal((await state()).name,'Fork');
 const fork=await id();await mod(154);await library();await click('[data-project^=template]');await change(fork);const c=await id();assert((await state()).name.includes('Test master'));
 await click('#outputs');assert.equal(await p.locator('#outputDock [data-axis=Zoom]').first().inputValue(),'123');
 await library();assert.equal(await p.locator('[data-project=starter]').count(),0);await click('#sheetClose');await click('#mapSong');await click('.mapSourceMenu summary');await p.getByText('Night Bloom · 0:40',{exact:true}).click();await change(c);
 const d=await id();console.log('demo',d);await click('#outputs');assert.equal(await p.locator('#outputDock [data-axis=Zoom]').first().inputValue(),'100');
 await library();await click('[data-project="'+first+'"]');await change(d);assert.equal((await state()).name,'My version');
 await library();await click('#showVersions');await p.waitForTimeout(450);
 console.log('history',await p.locator('.revision').count());
 await p.locator('.revision').last().click();await change(first);const v=await id();assert((await state()).name.includes('restored'));
 await p.keyboard.press('Control+Shift+s');
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:28000}),fill('Save As Test')]);
 console.log('save as',dl.suggestedFilename());assert.equal(dl.suggestedFilename(),'Save As Test.avs');await dl.saveAs(avs);
 await change(v);const ss=await state();assert.equal(ss.name,'Save As Test');
 await p.context().close();p=await boot();
 await p.locator('#projectFile').setInputFiles(avs);await change('night-bloom');assert.deepEqual(await state(),ss);
 // Exercise the fallback when both normal autosave records are missing.
 await p.waitForTimeout(1100);
 const owner=await id();
 await p.goto(url.href+'src/engine/audio.js');
 await p.evaluate(async({root,owner})=>{
  const media=(await import(location.href)).memory();
  const list=await media.get(root+'versions:'+owner);
  if(!list?.length)throw Error('Missing snapshots');
  localStorage.setItem(root+'primary27',JSON.stringify(owner));
  localStorage.removeItem(root+'song:'+owner);
  await media.put(root+'recovery:'+owner,null)
 },{root,owner});
 await p.goto(url.href+'?canvas');
 await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:55000});
 assert.equal(await id(),owner);assert.deepEqual(await state(),ss);
 assert.match(await p.locator('#issues').getAttribute('data-tip'),/Recovered/);
 console.log('PASS recovery from a snapshot');
 await click('#theme');await library();
 for(const width of [680,390,325]){await p.setViewportSize({width,height:782});await p.waitForTimeout(220);
 assert(await p.locator('#sheetContent').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'overflow '+width)}
 assert.deepEqual(errors,[]);console.log('PASS templates, pin, demo, fork, history, Save As, reopen, light + narrow');
 }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
