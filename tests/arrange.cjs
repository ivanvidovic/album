// Use an isolated browser profile on a local Studio server. No private media required.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=new URL(process.env.STUDIO_URL||'http://127.0.0.1:51842/');
if(!['127.0.0.1','localhost','[::1]'].includes(base.hostname))throw Error('Run this test on localhost');
const run=async (fn,wide=1536)=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--disable-gpu','--disable-dev-shm-usage']});
try{
 const p=await b.newPage({viewport:{width:wide,height:918},acceptDownloads:true}),root='studio.beta2.american-fable.',errors=[];
 p.on('pageerror',e=>{console.log('ERR',e.stack?.slice(0,500));errors.push(e.message)});
 p.on('console',m=>{if(['warning','error'].includes(m.type())&&!/Canvas|initializer|onnxruntime/.test(m.text()))console.log(m.text().slice(0,260))});
 await p.addInitScript(root=>{for(let [k,v] of Object.entries({tourDone:true,quality:'low',view:'wide'}))localStorage.setItem(root+k,JSON.stringify(v))},root);
 p.setDefaultTimeout(13500);
 const el=s=>p.locator(s).first(),click=async s=>el(s).click(),key=k=>p.keyboard.press(k),sleep=n=>p.waitForTimeout(n),ready=async()=>{await p.waitForFunction(()=>document.querySelector('#busy').hidden,null,{timeout:80000});await sleep(380)};
 const snap=async name=>{if(process.env.STUDIO_TEST_SHOTS)await p.screenshot({path:require('path').join(process.env.STUDIO_TEST_SHOTS,name+'.png')}).catch(()=>{})};
 const state=()=>p.evaluate(root=>JSON.parse(localStorage[root+'song:'+JSON.parse(localStorage[root+'track'])]),root);
 const point=async(s,x=.5,y=.5)=>{const b=await el(s).boundingBox();return[b.x+x*b.width,b.y+y*b.height]};
 const drag=async(a,z,mod,shot)=>{if(mod)await p.keyboard.down(mod);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps:12});await sleep(100);if(shot)await snap(shot);await p.mouse.up();if(mod)await p.keyboard.up(mod);await sleep(200)};
 await p.goto(base.href+'?canvas&demo');await ready();
 try{await fn({p,root,el,click,key,sleep,ready,snap,state,point,drag,assert});assert.deepEqual(errors,[])}
 catch(e){await snap('error');throw e}
}finally{await b.close()}
}

run(async({p,el,click,key,sleep,ready,snap,state,point,drag,assert})=>{

 const change=async()=>await sleep(340);
 const check=async tag=>{let s=await state();console.log(tag,s.cues.map(q=>q.frame+(q.gap?'_':q.pin?'!':q.auto?'*':q.link?'@':'')),s.sections.map(v=>v.from),s.markers.length);return s};
 const right=async s=>p.mouse.click(...await point(s,.42),{button:'right'});
 const act=async name=>p.locator('#sheetContent .actions button').filter({hasText:name}).first().click();
 const cue=i=>'#events [data-i="'+i+'"]';
 const initial=await state();
 const undo=async()=>{await key('Control+z');await change()};
 await drag(await point('.pad[data-index="4"]'),await point(cue(1)));
 assert.equal((await state()).cues[1].values[0],4);
 await drag(await point(cue(1),.42),await point(cue(4),.65));
 assert.equal((await state()).cues[4].values[0],4);await key('Delete');await change();
 assert((await state()).cues[4].gap);
 await drag(await point('.pad[data-index="2"]'),await point(cue(4),.3));
 assert((await state()).cues.some(q=>q.frame>=480&&q.frame<600&&q.values[0]===2));
 for(let i=0;i<4;i++)await undo();
 assert.deepEqual((await state()).cues,initial.cues);
 const edgeA=await point(cue(2)+' .trim.right');
 await drag(edgeA,[edgeA[0]-28,edgeA[1]],'Control');
 assert((await state()).cues[3].gap);await undo();
 await click(cue(1));await p.keyboard.down('Shift');await click(cue(3));await p.keyboard.up('Shift');await key('p');await change();
 assert.equal((await state()).cues.filter(c=>c.pin).length,3);await undo();
 await p.mouse.click(...await point('#wave',.46));await key('Control+k');await change();assert.equal((await state()).cues.length,initial.cues.length+1);await undo();
 console.log('PASS drag from bin, reorder, delete, insert, trim, range pin and split');
 await click('[data-tab=lyrics]');
 let before=await state(),raw=await el('#sheet').inputValue();
 assert(raw.includes('[Verse]'));
 await el('#sheet').evaluate((e,s)=>{e.value=s;e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'a'}))},raw.replace('[Verse]','[Verse | Slow, Cover]').replace('Night bloom','Night neon'));
 await click('#applySheet');await change();
 let after=await check('sheet');assert.deepEqual(after.sections[1].tags,['Slow','Cover']);assert(after.lines[4].text.includes('neon'));
 assert.deepEqual(before.lines.map(v=>v.frame),after.lines.map(v=>v.frame));
 await click('#lyricList [data-cue="4"] i[data-word="1"]');await change();
 assert(!await el('#sheetDialog').isVisible());assert(await el('#lyricList [data-cue="4"]').evaluate(e=>e.classList.contains('current')));
 assert(await el('#lyricList .songRow span i').evaluate(e=>getComputedStyle(e).display==='inline'&&e.getBoundingClientRect().width>5));
 await snap('lyrics');
 await click('#lyricList [data-cue="4"] b');await el('#sheetContent input[type=text]').fill('A quiet hour');await act('Confirm');
 await change();assert((await el('#sheet').inputValue()).includes('A quiet hour'));
 await right('#parts [data-index="1"]');await snap('section');await act('Save');
 let edge=await point('#parts [data-index="1"] .cueEdge.right');await drag(edge,[edge[0]+33,edge[1]],'Alt');let s=await check('edge');assert(s.sections[2].from>initial.sections[2].from);assert.equal(s.sections[1].to,s.sections[2].from);
 await p.mouse.click(...await point('#wave',.51));await key('m');await change();s=await check('mark');assert.equal(s.markers.length,initial.markers.length+1);
 await right('#moments [data-index="0"]');await snap('marker');await key('Escape');
 await click('[data-tab=looks]');await click(cue(1));await key('p');await click(cue(2));await key('Delete');await change();
 s=await check('gap');assert(s.cues[2].gap);assert(s.cues[1].pin);
 await click('#auto');await snap('auto');
 assert.equal(await el('[data-option=Edit] .choices').getAttribute('data-value'),'fill');await act('Generate');await change();
 let made=await check('fill');assert(made.cues[2].auto);assert.deepEqual(made.cues[1],s.cues[1]);assert.deepEqual(made.cues[3],s.cues[3]);
 await click('#lookGroups [data-value=generated]');assert(await el('#otherPads .pad').isVisible());
 await click('#saveLook');await act('Save');await change();assert.equal((await state()).savedLooks.length,1);await snap('custom');
 await right(cue(4));await p.locator('#quickMenu button').filter({hasText:'Timing Link'}).first().click();
 await click('#sheetContent [data-value="word"]');await snap('link');await click('#sheetContent [data-value="time"]');await el('#sheetContent input[type=number]').fill('20.5');await act('Link');await change();
 s=await check('linked');assert(s.cues[4].link);assert.equal(s.cues[4].frame,492);
 await key('Control+z');await change();s=await check('undo');assert(!s.cues[4].link);
 await key('Control+Shift+z');await change();s=await check('redo');assert(s.cues[4].link);
 await click('#saveLook');await key('Escape');await p.reload();await ready();let load=await check('reload');
 for(const k of ['lines','sections','savedLooks','markers','cues'])assert.deepEqual(load[k],s[k]);
 console.log('PASS editing, timing and restore');
}).catch(e=>{console.error(e);process.exitCode=1})
