#!/usr/bin/env node
// Local agent CLI. No browser, dependencies, microphone, network or API keys.
import {readFile,writeFile} from 'node:fs/promises';
import {unzipSync,zipSync,strToU8,strFromU8} from '../lib/zip.js';
import {applyPlan,inspectState,catalog} from '../src/modules/creative.js';
const say=data=>console.log(JSON.stringify(data,null,2));
async function run([cmd,input,planFile,destination,...extra]){
 if(cmd==='catalog'&&!input)return say(catalog());
 if(!['inspect','preview','apply'].includes(cmd)||!input||extra.length||
    cmd!=='inspect'&&!planFile||cmd==='inspect'&&planFile||cmd!=='apply'&&destination||
    cmd==='apply'&&!destination?.toLowerCase().endsWith('.avs'))
  throw Error('Use catalog | inspect input.avs | preview input.avs plan.json | apply input.avs plan.json new.avs');
 const found=new Set();let total=0;
 const entries=unzipSync(new Uint8Array(await readFile(input)),{filter:e=>{
  if(!['project.json','song','art','font'].includes(e.name)||found.has(e.name))
   throw Error('Unexpected or duplicate entry. Collect a fresh project from Studio.');
  found.add(e.name);total+=e.originalSize;
  if(e.originalSize>=650000000||total>800000000||e.name==='project.json'&&e.originalSize>32000000)
   throw Error('Project exceeds offline editor limits.');
  return true
 }});
 if(!entries.song?.length||!entries['project.json'])throw Error('Expected a collected Studio project');
 const data=JSON.parse(strFromU8(entries['project.json']));
 if(data.version!==1||(data.album!==catalog().album&&!(data.album==='night-bloom'&&data.state?.artwork===data.album))||data.rate!==24||data.surfaceRevision!==2)
  throw Error('Open and collect the project with the matching Studio build first.');
 for(const key of ['song','art','font'])if(!!entries[key]!==!!data.files?.[key]||entries[key]&&typeof data.files[key].name!=='string')throw Error('Media metadata mismatch');
 if(cmd==='inspect')return say(inspectState(data.state,data.frames));
 const plan=JSON.parse(await readFile(planFile,'utf8'));
 const result=applyPlan(data.state,plan,{frames:data.frames});
 if(cmd==='apply'){
  data.state=result.state;
  entries['project.json']=strToU8(JSON.stringify(data));
  await writeFile(destination,zipSync(entries,{level:0}),{flag:'wx'})
 }
 say({mode:cmd,destination,...result.report})
}
run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1});
