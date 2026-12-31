import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {album} from '../albums/american-fable/project.js';
import {catalog,applyPlan,inspectState} from '../src/modules/creative.js';
import {makeVisualRegistry,createArtSession} from '../src/modules/extensions.js';
import {prepare,resolved,validate,job,coverId} from '../src/modules/outputs.js';
import {panelChanges,poseAt} from '../src/engine/scene.js';
import {exposure} from '../src/engine/surface.js';
import {driftAt} from '../src/engine/registration.js';
import {zipSync,unzipSync,strToU8,strFromU8} from '../lib/zip.js';
const root=fileURLToPath(new URL('../',import.meta.url)),frames=1056;
const demo=()=>{const s={settings:structuredClone(album.settings),cues:Array.from({length:8},(_,i)=>({...album.initial()[0],frame:i*120,values:album.looks[i%5].values.slice(),cut:i?'step':'cut'})),lines:[],sections:[]};prepare(s,frames);return s};
const plan=(...ops)=>({version:1,album:album.id,ops});
const example=JSON.parse(readFileSync(join(root,'tools/example.json')));
const edit=(s,...ops)=>applyPlan(s,plan(...ops),{frames});
test('schemas stay in sync with the live catalogs',()=>{
 execFileSync(process.execPath,[join(root,'tools/schemas.mjs'),'--check']);
 assert.equal(Object.keys(catalog().transitions).length,12);
 assert.equal(catalog().formats.length,12)
});
test('the same seed reproduces cues, respects pins and leaves source objects intact',()=>{
 const s=demo();s.cues[2].pin=true;const old=structuredClone(s);
 const a=applyPlan(s,example,{frames}),b=applyPlan(s,example,{frames});
 assert.deepEqual(a,b);assert.deepEqual(s,old);assert(a.report.changed);
 assert.deepEqual(a.state.cues.find(v=>v.frame===240),old.cues[2]);
 assert(a.report.changedFrames.every(f=>f>=120&&f<480));
 assert.equal(a.state.delivery.profiles.canvas.frame.Zoom,110);
 assert.equal(a.state.delivery.profiles.youtube.frame.Zoom,100);
 assert.deepEqual(a.state.delivery.queue,['youtube','canvas'])
});
test('all-or-nothing edits, fixed opening cue and strict parameters',()=>{
 const s=demo();s.cues[3].pin=true;const old=structuredClone(s);
 for(const op of [
  {op:'look',frame:360,name:'Cover'},{op:'settings',values:{grain:120}},{op:'settings',values:{alias:1}},
  {op:'transition',frame:0,cut:'ink'},{op:'transition',frame:121,cut:'tear'},
  {op:'transition',frame:120,cut:'peel'},{op:'look',frame:frames,name:'Cover'},
  {op:'look',frame:11,values:[8,0,0,0,0,0]},{op:'frame',id:'canvas',scale:90},
  {op:'transition',frame:120,cut:'ink',angle:35},{op:'settings',values:JSON.parse('{"__proto__":5}')},
  {op:'generate',from:20,to:200,seed:-1},{op:'visual',id:9999},{op:'queue',ids:['unknown']}
 ])assert.throws(()=>edit(s,{op:'settings',values:{grain:15}},op),/Operation 2/);
 assert.deepEqual(old,s)
});
test('strokes, strips and scraps are reproducible and independently tuned',()=>{
 const {state:s}=edit(demo(),{op:'transition',frame:120,cut:'roller',angle:30,spread:15,strength:75},
  {op:'look',frame:150,name:'Poppies',cut:'tear',tearMix:85,strength:17,pin:true});
 assert.equal(s.cues[1].stroke.angle,30);assert(Math.abs(s.cues[1].stroke.offset)<=15);
 assert.deepEqual(s.cues[2].tuning,{tear:17,tearMix:85});assert(s.cues[2].pin);
 assert.equal(inspectState(s,frames).cues[2].changes,63)
});
test('panel identities, loop clocks, alternate queue pairing and per-format state',()=>{
 const s=demo(),a=s.cues[0].values,b=s.cues[1].values;
 assert.equal(panelChanges(a,b,album.panelIds),42);
 assert.deepEqual(poseAt(s.cues,151,album.order,frames,album.panelIds),b);
 assert.deepEqual(exposure(0,s.settings,24,191),exposure(191,s.settings,24,191));
 assert.notDeepEqual(exposure(0,s.settings).film,exposure(1,s.settings).film);
 assert.deepEqual(exposure(1,s.settings).dots,exposure(2,s.settings).dots);
 assert.deepEqual(driftAt(0,2,8,10,191),driftAt(191,2,8,10,191));
 const {state:r}=edit(s,{op:'queue',ids:['apple11','apple11']},{op:'frame',id:'canvas',scale:123,x:10});
 assert.deepEqual(r.delivery.queue,['apple34','apple11']);
 assert.equal(resolved(r,'canvas',frames).settings.tallZoom,123);
 assert.equal(resolved(r,'youtube',frames).settings.wideZoom,100);
 assert.equal(job(r,'canvas',frames,'Road').audio,false);
 assert.equal(validate(r,'canvas',frames).some(x=>x.block),false)
});
test('extension IDs are stable and missing styles block a substitute export',()=>{
 const a={id:1050,name:'Circles',draw(){}};
 assert.equal(makeVisualRegistry([a]).get(1050).name,a.name);
 assert.throws(()=>makeVisualRegistry([a,a]));assert.throws(()=>makeVisualRegistry([{...a,id:8}]));
 const s=demo();s.settings.signal=109982;assert(validate(s,'youtube',frames).some(v=>v.block))
});
test('art adapter is idle by default, respects quote limits and never repeats a request',async()=>{
 let calls=0;const provider={quote:async()=>7,generate:async()=>{calls++;return new Blob(['fixture'],{type:'image/png'})}};
 const input={prompt:'Test',width:64,height:64};
 await assert.rejects(createArtSession(provider).quote(input),/budget/);
 const session=createArtSession(provider,{limitCents:10});
 const q=await session.quote(input),other=await session.quote(input);
 await assert.rejects(q.generate(),/Approval/);assert.equal(calls,0);
 await q.generate({approved:true});assert.equal(session.remaining(),3);
 await assert.rejects(q.generate({approved:true}));await assert.rejects(other.generate({approved:true}));
 assert.equal(calls,1)
});
test('offline edits preserve original project and binary members, refuse overwrites',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'studio-test-')),src=join(tmp,'test.avs'),dest=join(tmp,'new.avs');
 try{
  const entries={song:new Uint8Array([9,8,7]),font:new Uint8Array([6,5]),art:new Uint8Array([0,1,2])};
  const files=Object.fromEntries(Object.keys(entries).map(name=>[name,{name,type:'application/octet-stream',modified:0}]));
  const original=zipSync({...entries,'project.json':strToU8(JSON.stringify({version:1,surfaceRevision:2,album:album.id,rate:24,frames,state:demo(),files}))});
  writeFileSync(src,original);
  const run=(...args)=>execFileSync(process.execPath,[join(root,'tools/studio.mjs'),...args],{stdio:'pipe'});
  const apply=()=>run('apply',src,join(root,'tools/example.json'),dest);
  apply();assert.throws(apply);assert.deepEqual(new Uint8Array(readFileSync(src)),original);
  const out=unzipSync(new Uint8Array(readFileSync(dest)));
  for(const [k,v] of Object.entries(entries))assert.deepEqual(out[k],v);
  assert.deepEqual(JSON.parse(strFromU8(out['project.json'])).state.delivery.queue,['youtube','canvas'])
 }finally{rmSync(tmp,{recursive:true,force:true})}
});

import {withLocks,prepareGuide,finishGuide,windowsFor,boundaries} from '../src/modules/alignment.js';
import {parseSheet} from '../src/modules/lyrics.js';
import {readingPath,readingStrip,readingCue,wordAt,scrollPose,tightCue,balancedRuns} from '../src/modules/reading.js';
import {markerPose} from '../src/modules/letter-motion.js';
import {revise,revisionLimit} from '../src/modules/versions.js';
test('sheet preserves display text, a repeated hook, silence and a confirmed edit',()=>{
 const input=parseSheet('[Verse]\nTurn, again!\nNorth road\nTurn, again!',600);
 const prior=[input[0],{frame:151,end:193,text:'North ROAD',starts:[0,.3],locked:true},input[2]];
 const locked=withLocks(input,prior,input);
 const guide=prepareGuide(locked,[['turn',1],['again',1.5],['north',5],['road',6],['turn',15],['again',15.4]].map(([w,s])=>({w,s,e:s+.33})),600);
 const windows=windowsFor(guide.tokens,25);
 assert.deepEqual(windows.map(x=>[x.l,x.r]),[[0,2],[4,6]]);
 for(const t of guide.tokens)if(!t.fixed){t.measured=t.when;t.until=t.when+.35}
 const result=finishGuide(guide);
 assert.deepEqual(result.map(l=>l.frame),[24,151,360]);
 assert.deepEqual(result.map(l=>l.text),['Turn, again!','North ROAD','Turn, again!']);
 assert.equal(result[1].end,193);assert.deepEqual(result[1].starts,[0,.3]);
 assert.equal(result[0].alignment,'forced');assert(result[0].end<80);
 assert.equal(input[1].text,'North road');assert.equal(readingCue(result,240),null)
});
test('a weak match remains reviewable and estimates keep an ordered timeline',()=>{
 const lines=finishGuide(prepareGuide(parseSheet('First phrase\nUnknown words\nLast one',200),[],200));
 assert(lines.every((l,i)=>l.estimated&&l.review&&l.end>l.frame&&(!i||lines[i-1].end<=l.frame)));
 assert(lines.every(l=>l.starts.length===2&&l.starts[1]>l.starts[0]));
 assert.equal(parseSheet('[00:02.25]Hold on',200)[0].frame,54);
 assert.equal(parseSheet('00:00:01,000 --> 00:00:02,000\nKeep this.',200)[0].end,48)
});
test('attention alignment follows the strongest monotone path despite an isolated spike',()=>{
 const data=Float32Array.from({length:3*36},(_,i)=>Math.floor(i/36)===Math.floor(i%36/12)?1:0);
 data[36+4]=9;
 const out=boundaries([{data,dims:[1,1,3,36]}],[[0,0]],[0,1,2],36,[]);
 assert.deepEqual(out,[0,12,24])
});
test('reading clock holds a short line, leaves space and honors each new onset',()=>{
 const a={frame:0,end:8,text:'Very fast'},b={frame:10,end:30,text:'New phrase',starts:[0,.65]};
 const lines=[a,b];
 assert(tightCue(a));assert(!tightCue({...a,locked:true}));
 assert.equal(readingCue(lines,9),a);assert.equal(readingCue(lines,10),b);
 assert.equal(readingCue(lines,19,[0,19]),null);assert.equal(readingCue(lines,50),null);
 assert.equal(wordAt(b,22).k,0);assert.equal(wordAt(b,23).k,1);
 assert.equal(scrollPose(lines,10,1).i,1);assert.equal(scrollPose(lines,8,1).i,0);
 assert.equal(scrollPose(lines,16,1).shift,0)
});
test('marquee retains smooth forward motion and clears both gates in a trimmed output',()=>{
 const path=readingPath([{f:0,x:0,room:0},{f:15,x:50,room:6},{f:16,x:51,room:6},{f:60,x:269,room:10},{f:100,x:300,room:0}]);
 assert.equal(path.at(0),0);assert.equal(path.at(100),300);
 for(let f=1;f<=100;f++)assert(path.at(f)>=path.at(f-1));
 const lines=[{frame:0,end:200,text:'One two three four',starts:[0,.25,.5,.75]}];
 const measure=()=>({at:[-60,-20,20,60],width:160,leading:80,trailing:80,scale:1,
  chars:[-60,-20,20,60].map((x,k)=>({x,k,width:40,enter:20,leave:20}))});
 const args=[140,95,50,measure,[50,150]],plan=readingStrip(lines,...args);
 assert.deepEqual(plan.anchors.map(a=>a.word),[1,2]);assert.equal(plan.rows[0].q.chars.length,2);
 assert.deepEqual(balancedRuns(lines,50,...args,'A'),[]);
 assert.deepEqual(balancedRuns(lines,149,...args,'A'),[]);
 assert.equal(balancedRuns(lines,100,...args,'A').length,1);
 assert.equal(lines[0].text,'One two three four')
});
test('the karaoke marker rests, lifts, lands and makes a lower hop on a fast word',()=>{
 const pose=f=>markerPose(f,0,36,0,160,52,100);
 assert.deepEqual(pose(0),{x:0,y:0,press:1});assert.deepEqual(pose(23),{x:0,y:0,press:0});
 assert(pose(31).y>0);assert(pose(31).x>0&&pose(31).x<160);
 assert.equal(pose(36).x,160);assert.equal(pose(36).y,0);
 assert(markerPose(4,0,6,0,160,52,100).y<pose(31).y);
 assert.equal(markerPose(34,0,36,160,160,52,110).y,0);
 assert.equal(markerPose(31,0,36,0,160,52,0).y,0)
});
test('autosaves coalesce and preserve both the first version and recent manual saves',()=>{
 const v=(raw,at,reason='Autosave')=>({raw,at,reason});
 const first=[v('opening',0)];
 let list=revise(first,v('a',20));
 list=revise(list,v('b',500));list=revise(list,v('b',530));
 assert.deepEqual(first,[v('opening',0)]);
 assert.deepEqual(list.map(item=>item.raw),['opening','b']);
 for(let i=1;i<=36;i++)list=revise(list,v('save'+i,i*1000,'Saved copy'));
 assert.equal(list.length,revisionLimit);assert.equal(list[0].raw,'opening');
 assert.equal(list.at(-1).raw,'save36')
});


import {intervals,packed,keepPins,moveBlocks,splitBlock,putBlock,duplicateBlocks,removeBlocks,trimBlock,clipboard,pasteBlocks} from '../src/modules/blocks.js';
import {structureFromSheet,identify,sheetText,newPart,retimeText,shiftBoundary,copySection,followLinks,wordFrame} from '../src/modules/structure.js';
import {sequence,baseline} from '../src/modules/sequence.js';
import {snapPoints,magnet} from '../src/modules/edit.js';
const track=(times=[0,20,50,75])=>times.map((frame,i)=>({frame,values:[i%5,i%5],span:8,cut:'step'}));
const spans=(rows,n)=>intervals(rows,n).map(x=>[x.a,x.b,x.q.gap?'_':x.q.values[0]]);
test('drag moves complete blocks, preserves length on reorder and handles empty time',()=>{
 const q=track(),m=moveBlocks(q,100,[1,2],20,89);
 assert.deepEqual(spans(m.out,100),[[0,20,0],[20,45,3],[45,75,1],[75,100,2]]);
 const list=removeBlocks(q,100,[1,2]);
 assert.deepEqual(spans(list,100),[[0,20,0],[20,75,'_'],[75,100,3]]);
 const copy=moveBlocks(list,100,[0],24,30,true);
 assert.deepEqual(spans(copy.out,100),[[0,20,0],[20,24,'_'],[24,44,0],[44,75,'_'],[75,100,3]]);
 assert.deepEqual(spans(pasteBlocks(list,100,clipboard(q,100,[1,2]),20).out,100),spans(q,100));
 assert.equal(duplicateBlocks(list,100,[0]).out[1].frame,20);
 assert.equal(splitBlock(q,100,23).out[2].cut,'cut')
});
test('roll, free trim, replace, seam insert and ripple delete have distinct results',()=>{
 const q=track(),look={values:[4,4],cut:'ink',span:10};
 assert.deepEqual(spans(putBlock(q,100,22,look,40).out,100)[1],[20,50,4]);
 assert.deepEqual(spans(putBlock(q,100,20,look,40,true).out,100).slice(1,3),[[20,35,4],[35,50,1]]);
 assert.deepEqual(spans(trimBlock(q,100,1,'right',44).out,100)[2],[44,75,2]);
 assert.deepEqual(spans(trimBlock(q,100,1,'right',44,true).out,100)[2],[44,50,'_']);
 assert.deepEqual(spans(removeBlocks(q,100,[1],true),100),[[0,20,0],[20,45,2],[45,70,3],[70,100,'_']]);
 assert.deepEqual(spans(trimBlock(q,100,0,'right',10,false,true).out,100)[1],[10,40,1])
});
test('both edges of a pin survive edits, collisions and generation',()=>{
 const q=track();q[2].pin=true;
 assert.equal(splitBlock(q,100,58),null);
 assert.equal(moveBlocks(q,100,[1],40,88),null);
 assert.equal(putBlock(q,100,60,q[0],20),null);
 assert.equal(pasteBlocks(q,100,clipboard(q,100,[0]),43),null);
 assert.equal(trimBlock(q,100,1,'right',62),null);
 for(const r of [removeBlocks(q,100,[1,2],true),removeBlocks(q,100,[0,1,3]),sequence({cues:q},{frames:100},0,100)])
  assert(keepPins(q,r,100));
 assert.equal(packed(q,100,intervals(q,100).filter(x=>x.i!==2)),null)
});
test('headings are unsung, remain stable across edits and can bracket a wordless passage',()=>{
 const raw='[Intro]\n[Verse 1 | Sparse, Blue]\nOne two\n[Instrumental]\n[Chorus 1]\nLast three';
 const s={sections:[],lines:parseSheet(raw,300).map((l,i)=>({...l,frame:[22,150][i],end:[93,265][i]}))};
 identify(s);structureFromSheet(s,raw,300);
 assert.equal(s.lines.length,2);assert.equal(sheetText(s),raw);
 assert.deepEqual(s.sections.map(p=>p.from),[0,22,93,150]);
 assert.deepEqual(s.sections[1].tags,['Sparse','Blue']);
 shiftBoundary(s.sections,3,'left',130,300);
 structureFromSheet(s,sheetText(s),300,true);
 assert.equal(s.sections[3].from,130);assert.equal(s.sections[2].to,130);assert.equal(s.lines[1].frame,150);
 const blank={lines:[],sections:[]};structureFromSheet(blank,'[Intro]\n[Verse]\n[Outro]',300,true);assert.deepEqual(blank.sections.map(x=>x.from),[0,100,200])
});
test('sheet corrections, splits and joins retain the existing vocal anchors',()=>{
 const prior=[{id:'a',text:'One two three',frame:50,end:150,starts:[0,.29,.6]},{id:'b',text:'Four',frame:170,end:200}];
 const split=retimeText(prior,parseSheet('One two\nthree\nFour',220),220);
 assert.deepEqual(split.map(l=>l.frame),[50,110,170]);assert.equal(wordFrame(split[0],1),79);
 const joined=retimeText(split,parseSheet('One two three\nFour',220),220);
 assert.deepEqual(joined[0].starts,prior[0].starts);
 const fixed=retimeText(prior,parseSheet('On two three\nFour',220),220);
 assert.equal(fixed[0].frame,50);assert.equal(fixed[0].id,'a');assert.deepEqual(fixed[1],prior[1]);
 const added=retimeText(prior,parseSheet('One two three\nNew\nFour',220),220);
 assert.deepEqual([added[1].frame,added[1].end],[150,170]);assert.equal(added[2].id,'b')
});
test('a word or marker drives a transition, with conflicts marked instead of destroying edits',()=>{
 const s={cues:track(),lines:[{id:'l',text:'Any word',frame:25,end:45,starts:[0,.5]}],markers:[{id:'p',frame:32}]};
 const q=s.cues[1];q.link={kind:'word',word:1,id:'l',align:'end'};
 assert.equal(followLinks(s,100),0);assert.equal(s.cues[1].frame,28);
 s.cues[1].link={kind:'marker',id:'p',align:'center'};s.markers[0].frame=39;
 assert.equal(followLinks(s,100),0);assert.equal(s.cues[1].frame,35);
 s.markers=[];assert.equal(followLinks(s,100),1);assert(s.cues[1].link.issue);assert.equal(s.cues[1].frame,35);
 const m=magnet(snapPoints({...s,markers:[{frame:34}]},{frames:100},null,new Set(),0),[0],0,99,24);
 assert.equal(m(34,5,true).label,'Marker')
});
test('Fill gaps is repeatable and preserves placed work, pins and selected boundaries',()=>{
 const s=demo(),clk={frames,attacks:[99,157,286]};
 s.cues[1].pin=true;s.recipe=structuredClone(baseline);
 s.cues=removeBlocks(s.cues,frames,[0,3,4,7]);
 const a=sequence(s,clk,0,frames,'fill'),b=sequence(s,clk,0,frames,'fill');
 assert.deepEqual(a,b);assert(!a.some(q=>q.gap));
 const placed=rows=>intervals(rows,frames).filter(x=>!x.q.auto&&!x.q.gap).map(x=>[x.a,x.b,x.q]);
 assert.deepEqual(placed(a),placed(s.cues));assert.equal(sequence({...s,cues:a},clk,0,frames,'fill'),a);
 const sel=sequence({...s,only:new Set([3])},clk,0,frames,'selection');
 assert.equal(sel[0].gap,true);assert.deepEqual(placed(sel),placed(s.cues))
});
test('section tags, scaled repeat, independent rules and section copies',()=>{
 const s=demo(),clk={frames};s.recipe=structuredClone(baseline);s.lookNames=album.looks;
 const first=newPart(s,'Chorus 1',0,420),last=newPart(s,'Chorus 2',420,frames);
 first.tags=[album.looks[2].name];last.mode='repeat';s.sections=[first,last];
 let out=sequence(s,clk,0,frames);assert.equal(out.length,2);assert.deepEqual(out[0].values,album.looks[2].values);assert.deepEqual(out[1].values,out[0].values);
 last.mode='independent';last.tags=[album.looks[1].name];out=sequence(s,clk,0,frames);assert.deepEqual(out[1].values,album.looks[1].values);
 s.lines=[{id:'l',frame:20,end:80,text:'First'}];assert(copySection(s,frames,first,last,true));assert.equal(s.lines[1].frame,450);assert.notEqual(s.lines[0].id,s.lines[1].id)
});


import {rehearse,conform,flowMap} from '../src/modules/rehearsal.js'
test('02 keeps line and Look identity through attachment and full retiming',()=>{
 const s=rehearse({lines:[],settings:{},sections:[],cues:album.initial(false)})
 s.cues[0].gap=true
 assert.deepEqual([s.lines.length,s.sections.length],[36,6])
 for(const i of [1,2])s.cues.push({frame:s.lines[i].frame,id:'look'+i,values:album.looks[i].values.slice(),mapBound:true,link:{kind:'line',id:s.lines[i].id,align:'start'}})
 flowMap(s,5040)
 const next=conform(s,5040,1056)
 assert.equal(next.cues.find(c=>c.id==='look1').frame,32)
 assert.equal(s.cues.find(c=>c.id==='look1').frame,152)
 next.lines[1].frame=132;next.lines[1].end=150;next.lines[2].frame=163;next.lines[2].end=170
 flowMap(next,1056)
 assert.deepEqual(next.cues.filter(c=>c.link).map(c=>c.frame),[132,163])
 assert.equal(s.awaitingAudio,true);assert.equal(next.awaitingAudio,false)
 assert.throws(()=>conform(s,5040,12))
})

import {parsePosition} from '../src/interface/transport.js'
test('transport frame precision and invalid entries',()=>{
 for(const [text,expected] of [['03:29:23',5039],['1:15',1800],['5',120],['00:00:24',null],['0:60',null],['',null],['-1',null]])if(parsePosition(text,24)!==expected)throw Error(text)
})

import {travelCurve} from '../src/interface/passage.js'
test('passage travel is monotone with fixed endpoints for every phase',()=>{
 for(const [a,b] of [[0,.87],[.42,.985],[.43,1]]) {
  let last=0
  for(let i=0;i<=200;i++){
   const t=travelCurve(i/200,a,b)
   assert.ok(t>=last&&t<=1)
   if(i/200<=a)assert.equal(t,0)
   if(i/200>=b)assert.equal(t,1)
   last=t
  }
 }
})

test('Sleeve clears its initial viewport clipping before the vinyl emerges',()=>{
 const release=t=>travelCurve(t,.42,.985)
 for(let i=0;i<=1000;i++){
  const t=i/1000
  if(travelCurve(t,0,.42)<1)assert.equal(release(t),0)
  if(t>=.985)assert.equal(release(t),1)
  assert.ok(Math.abs(travelCurve(t)+travelCurve(1-t)-1)<1e-12)
 }
})

import {fitBox,pointBox} from '../src/interface/float.js'
import {placePalette} from '../src/interface/palette-placement.js'
import {catalog as guides,guidePlan} from '../src/interface/show-me.js'
test('Right-click menus flip inside the screen and keep a pointer gap',()=>{
 const r={left:0,top:0,right:700,bottom:480}
 assert.deepEqual(pointBox(665,450,180,200,6,r),{left:479,top:244,up:true})
 assert.deepEqual(fitBox(-9,495,100,100,r),{left:7,top:373})
 const subject={left:300,right:400,top:180,bottom:300}
 for(const touch of [true,false]){
  const pos=placePalette({viewport:r,w:215,h:180,point:{x:355,y:230},subject,kind:'car',touch})
  assert(pos.left+215<=300||pos.left>=400)
  assert(pos.top>=6&&pos.top<=294)
 }
})
test('Show me offers twelve live guides and an isolated five-action tour',()=>{
 const s={lines:true,awaiting:true,chorus:true,blocks:0,canvas:false}
 assert.equal(guides.length,13)
 assert.equal(new Set(guides.map(c=>c[0])).size,guides.length)
 for(const [id] of guides)assert(guidePlan(id,s).every(x=>x.when&&x.copy&&x.target))
 assert.deepEqual(guidePlan('quick',{...s,bloom:true}).map(x=>x.when),['look','block','art','stock','signal','flower','map','jump','fixed','motion','board','returned','saved','library'])
 assert.equal(guidePlan('align',s)[0].when,'audio')
 assert.equal(guidePlan('align',{...s,audio:true,awaiting:false})[0].when,'aligned')
 assert.equal(guidePlan('chorus',s)[0].when,'map')
 assert.equal(guidePlan('move',s)[0].when,'block')
 assert.equal(guidePlan('canvas',s)[0].when,'queued')
 assert.equal(guidePlan('canvas',{...s,canvas:true,outputs:true,focus:'canvas'})[0].when,'audition')
})

import {cleanTitle,fitLines,palette,labels as sleeveLabels} from '../src/interface/record-label.js'
test('Vinyl titles keep actual words and drop internal status suffixes',()=>{
 assert.equal(cleanTitle('American Fable · Rehearsal'),'American Fable')
 assert.equal(cleanTitle('Night Bloom · Demo'),'Night Bloom')
 assert.equal(cleanTitle('Another Rehearsal'),'Another Rehearsal')
 assert.equal(cleanTitle('  '),'Untitled')
 assert.equal(new Set(sleeveLabels).size,5)
 assert(palette(null).key)
})
test('Two-line label fitting respects the available chord, even for a single long token',()=>{
 for(const title of ['American Fable','An unusually long name repeated across the face of a pressing','Word'.repeat(80),'音楽の旅'.repeat(60),'🎵'.repeat(75)]){
  const measure=(s,k)=>Array.from(s).length*k*.6
  const {px,rows}=fitLines(title,545,75,25,2,measure)
  assert(rows.length<=2&&px>=25)
  assert(rows.every(s=>measure(s,px)<=545+.01))
 }
})

import {raster,previewSize} from '../src/interface/pixels.js'
test('display density covers square sleeves for tall, landscape and stage previews',()=>{
 for(const pixelRatio of [1,1.25,1.5,2,3]){
  for(const aspect of [9/16,3/4,1,16/9,32/9]){
   const [w,h]=raster(aspect,492,492,pixelRatio,true)
   assert.ok(Math.min(w,h)>=492*pixelRatio)
   assert.ok(Math.abs(w/h-aspect)<.012)
  }
 }
})
test('idle auto preview follows zoom and keeps display size independent of delivery',()=>{
 const window={width:540,height:960}
 assert.deepEqual(previewSize(9/16,window,'auto',3,false,2),[1080,1920])
 assert.deepEqual(previewSize(9/16,window,'low',0,false,2),[360,640])
 assert.deepEqual(raster(16/9,1920,1200),[1920,1080])
 const [w,h]=raster(100,3000,3000,4,true)
 assert.equal(w,6144);assert.ok(h<64)
})

import {sleeveCamera} from '../src/modules/renderer.js'
test('old and stale sleeve references fall back without changing the delivery',()=>{
 const state=demo(),delivery=structuredClone(state.delivery)
 for(const key of [undefined,'removed','canvas','apple34']){
  state.albumCover=key
  prepare(state,frames)
  assert.equal(coverId(state),['canvas','apple34'].includes(key)?key:'youtube')
  assert.deepEqual(state.delivery,delivery)
 }
})
test('a square on a wide or tall live canvas has the same view through the jacket',()=>{
 const state=demo()
 for(const id of Object.keys(state.delivery.profiles)){
  state.delivery.profiles[id].frame={Zoom:122,X:19,Y:-25}
  const s=resolved(state,id,frames).settings
  const a=sleeveCamera(s,1920,1080),b=sleeveCamera(s,1080,1920)
  assert.equal(a.scale,b.scale)
  assert(Math.abs(a.x-b.x-420)<1e-6)
  assert(Math.abs(b.y-a.y-420)<1e-6)
 }
})

import {editions,colors,defaultsFor} from '../src/modules/editions.js'
import {localFrame,setFrame,designate,follows} from '../src/modules/outputs.js'
test('all example projects have unique titles, bundled recordings and usable artwork',()=>{
 const list=editions()
 assert.equal(list.length,30)
 assert.equal(new Set(list.map(a=>a.id)).size,30)
 assert.equal(new Set(list.map(a=>a.title)).size,30)
 assert.ok(list.some(a=>a.lines.length)&&list.some(a=>!a.lines.length))
 for(const a of list){
  assert.equal(colors(defaultsFor(a.edition).palette).length,3)
  assert.ok(readFileSync(new URL('../albums/editions/'+(a.edition===28?'undertow':a.edition)+'.mp3',import.meta.url)).length>100000)
 }
})
test('master framing follows the star and forks only on an explicit change',()=>{
 const s={settings:structuredClone(album.settings)}
 prepare(s,frames)
 setFrame(s,'youtube','Zoom',133)
 assert.ok(follows(s,'canvas'));assert.equal(localFrame(s,'canvas','Zoom'),133)
 setFrame(s,'canvas','Y',22);setFrame(s,'youtube','Zoom',169)
 assert.equal(localFrame(s,'canvas','Zoom'),133)
 designate(s,'canvas')
 assert.equal(localFrame(s,'square','Y'),22)
 assert.equal(localFrame(s,'youtube','Zoom'),169)
 s.coverFrame=frames+3;prepare(s,frames)
 assert.equal(s.coverFrame,frames-1)
 assert.equal(localFrame(s,'square','Zoom'),133)
})

import {suggest,fitRange} from '../src/modules/suggestions.js'
test('An explicit hook wins, followed by repetition, then the chorus opening',()=>{
 const s={cues:[],sections:[{name:'Chorus',type:'Chorus',from:400,to:1040}],lines:[
  {text:'Turn the blue light on',frame:32},{text:'Turn the blue light on!',frame:470}]}
 const c={frames:1600,frame:520}
 assert.equal(suggest('Hook',s,c).a,470)
 s.sections.push({name:'Hook',from:80,to:240})
 assert.equal(suggest('Hook',s,c).a,80)
 s.sections.pop();s.lines.pop()
 assert.equal(suggest('Hook',s,c).a,400)
 assert.equal(suggest('Chorus',s,c).b,1040)
 assert.deepEqual(fitRange(400,1040,1600,{min:72,max:192}),[400,192])
 assert.deepEqual(fitRange(1580,1600,1600,{min:72,max:192}),[1528,72])
})
test('Highlight ignores placeholder peaks and uses a real recording when available',()=>{
 const s={awaitingAudio:true,cues:[{frame:0,gap:true}],sections:[],lines:[]}
 const c={frames:1200,peaks:new Float32Array(1200).fill(1,600,960)}
 assert.equal(suggest('Highlight',s,c).a,0)
 s.awaitingAudio=false
 assert.equal(suggest('Highlight',s,c).a,600)
})
test('Imported fonts retain their saved slot next to the supplied Lowdrag Narrow face',async()=>{
 const {faces,localIndex,lowdragIndex}=await import('../assets/fonts/library.js')
 assert.equal(localIndex,17)
 assert.equal(faces[lowdragIndex][1],'Lowdrag Narrow')
})

import {sampleLayer} from '../src/modules/layers.js'
test('the master keeps its type and legacy Canvas keeps its clean loop',()=>{
 const s=demo()
 for(const p of Object.values(s.delivery.profiles))delete p.brand
 prepare(s,frames)
 assert.equal(resolved(s,'youtube',frames).settings.brand,true)
 assert.equal(resolved(s,'canvas',frames).settings.brand,false)
 s.delivery.profiles.canvas.brand=true;s.delivery.profiles.youtube.brand=false
 const saved=JSON.parse(JSON.stringify(s))
 prepare(saved,frames)
 assert.equal(resolved(saved,'youtube',frames).settings.brand,false)
 const tall=resolved(saved,'canvas',frames).settings
 assert.equal(tall.brand,true);assert.equal(tall.caption,false)
})
test('layer motion samples the source frame, preserving idle and silent projects',()=>{
 const features={N:2,levels:[0,0,0,0,0,.75,.5,.25,0,0]}
 const binding={band:'bass',x:4,y:-8,scale:.4}
 assert.deepEqual(sampleLayer(binding,null,4),{x:0,y:-0,scale:1})
 assert.deepEqual(sampleLayer(binding,features,1),{x:1,y:-2,scale:1.1})
 assert.deepEqual(sampleLayer({x:9},null,0),{x:9,y:0,scale:1})
})
