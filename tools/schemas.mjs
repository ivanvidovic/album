// Regenerate from the actual edit catalog. Keep extension metadata additive.
import {writeFile,readFile} from 'node:fs/promises';
import {controls} from '../src/interface/resin.js';
import {flows,dials} from '../src/modules/flow.js'
import {catalog} from '../src/modules/creative.js';
import {album} from '../albums/american-fable/project.js';
const c=catalog(),fmt=c.formats.map(x=>x.id),cuts=Object.keys(c.transitions);
const schema='https://json-schema.org/draft/2020-12/schema';
const n={type:'number'},b={type:'boolean'},str={type:'string'},one=values=>({enum:values});
const int=(minimum=0,maximum)=>({type:'integer',minimum,maximum}),f=int(),num=(minimum,maximum)=>({type:'number',minimum,maximum});
const obj=(properties,required=[],closed=false)=>({type:'object',properties,required,...closed?{additionalProperties:false}:{}});
const arr=(items,minItems,maxItems)=>({type:'array',items,minItems,maxItems});
const map=additionalProperties=>({type:'object',additionalProperties});
const ref=name=>({$ref:'#/$defs/'+name});
const props=(keys,value)=>Object.fromEntries(keys.map(k=>[k,value]));
const stroke=obj({angle:int(0,359),spread:int(0,180),roll:f,offset:int(-180,180)});
const transition={placement:one(['start','center','end']),cut:one([...cuts,'peel']),span:f,seed:{type:'integer'},stroke,tuning:map(n),variants:map(n)};
const values=arr(int(0,album.choices-1),album.slots.length,album.slots.length);
const media=obj({name:str,type:str,modified:n},['name','type','modified']);
const surface={...props(['grain','texture','flecks','print','fiber','fleckSize','paperSize','inkSize','grainSize','printFps'],n),
 independent:b,parts:map(obj({...props(['print','texture','seed','grain','wiggle','fiber','flecks'],n)}))};
const motionFields=Object.fromEntries(Object.entries(controls).map(([key,[,lo,hi]])=>[key,num(lo,hi)]));
const timelineAppearance=obj({...motionFields,styled:b,layer:one([0,1,2]),p:f,w:f,s:one([0,1,8,10]),m:one([0,5]),r:one([2,11]),ribbon:b,captions:b,method:f,custom:arr(str,2,2)},['p','w']);
const fills={type:'object',propertyNames:{pattern:'^m[0-4]-[0-5]$'},additionalProperties:obj({id:int(0,21),hash:{type:'string',pattern:'^[a-f0-9]{64}$'},scale:num(100,500),angle:num(-180,180),x:num(-100,100),y:num(-100,100)},['id','scale','x','y','angle'])};
const settings=obj({fills,design:int(0,12),depth:num(0,100),response:num(0,100),sleevePattern:ref('timelineAppearance'),...Object.fromEntries(Object.entries(album.settings).map(([k,v])=>[k,{type:typeof v}])),
 ...surface,axes:map(map(n)),cycleLooks:b,wiggleFps:n,signal:f,pattern:f,face:f,place:one(['arc','flat']),lyricMotion:one(c.motions)});
const nullable=v=>({anyOf:[v,{type:'null'}]});
const framing=obj({Zoom:nullable(int(100,240)),X:nullable(int(-100,100)),Y:nullable(int(-100,100))},['Zoom','X','Y']);
const profile=obj({width:int(64,8192),height:int(64,8192),fps:one([24,30]),start:f,count:int(1),full:b,cuts:b,audio:b,lyrics:b,brand:b,
 codec:one(['avc','hevc','prores','png']),own:map(n),frame:ref('frame')},['width','height','fps','frame','start','count','full']);
const delivery=obj({version:{const:2},other:one(fmt.filter(k=>k!=='youtube')),focus:one(fmt),shared:ref('frame'),
 profiles:obj(props(fmt,ref('profile')),fmt),queue:{...arr(one(fmt)),uniqueItems:true}},['version','other','shared','profiles','queue','focus']);
const recipe=obj({...transition,pace:n,changes:int(1,6),cliffs:n,cover:n,cool:n,mix:n,weights:arr(n,5,5)});
const link=obj({kind:one(['time','beat','section','marker','line','word']),id:str,at:f,word:f,align:one(['start','center','end']),issue:b},['kind']);
const cue=obj({id:str,mapBound:b,...transition,values,frame:f,pin:b,surface:obj(surface),auto:b,gap:b,link,lookName:str,tags:arr(str),note:str},['frame','values']);
const line=obj({id:str,frame:f,end:int(1),text:str,sample:b,review:b,locked:b,estimated:b,timed:b,auto:b,starts:arr(num(0,1))},['text','frame','end']);
const word=obj({w:str,s:n,e:n,span:int(1),break:b},['w','s','e']);
const flowValues=Object.fromEntries(dials.map(([key,,lo,hi])=>[key,num(lo,hi)]))
const flowPreset=obj({id:one(flows.map(p=>p.id)),...flowValues,tuned:map(obj(flowValues))},['id'])
const lyricFlow=obj({master:ref('flowPreset'),formats:map(ref('flowPreset')),sections:map(ref('flowPreset'))},['master'])
const state=obj({
 lyricFlow:ref('lyricFlow'),
 artist:str,fillSets:arr(obj({name:str,fills},['name','fills'])),
 albumCover:one(fmt),timelineAppearance:ref('timelineAppearance'),
 recordLabel:obj({style:one(['Heritage','Catalog','Imprint','Split','Orbit','Custom']),asset:str},['style']),
 cues:{...arr(ref('cue'),1),prefixItems:[{properties:{frame:{const:0}}}],description:'Strictly increasing in edit frames. Pins survive generation.'},
 settings:ref('settings'),lines:arr(ref('line')),words:arr(ref('word')),cover:b,name:str,range:nullable(arr(f,2,2)),
 savedLooks:arr(obj({name:str,values},['name','values'])),
 markers:arr(obj({id:str,name:str,kind:str,frame:f,end:f,note:str},['name','frame'])),
 sections:arr(obj({id:str,type:str,mode:one(['repeat','variation','independent']),tags:arr(str),review:b,manual:b,inherit:b,from:f,to:int(1),name:str,settings:ref('recipe')},['from','to'])),
 approvals28:{type:'object',description:'Advisory review signatures keyed by output and message. Blocking errors cannot be dismissed.'},recipe:ref('recipe'),delivery:ref('delivery'),awaitingAudio:b,conforming:b,sheetDraft:str,sourceText:str
},['settings','cues','lines']);
const project={$schema:schema,title:'Studio project.json inside .avs, revision 2',
 description:'Integer frames at the project rate. Ends are exclusive. Unknown metadata is carried through. Media bytes are sibling ZIP entries.',
 ...obj({version:{const:1},surfaceRevision:{const:2},album:{const:c.album},rate:{const:c.rate},frames:int(1),
 files:obj(props(['song','art','font','label'],ref('media')),['song']),state:ref('state')},['version','surfaceRevision','album','rate','files','state']),
 $defs:{media,state,lyricFlow,flowPreset,timelineAppearance,settings,cue,line,word,recipe,delivery,profile,frame:framing}};
const seed=int(0,4294967295),span={type:'integer',minimum:2},cut=one(cuts);
const transitionOp={frame:f,cut,placement:transition.placement,span,seed,strength:n,tearMix:int(0,100),angle:int(0,359),spread:int(0,180)};
const editFields={...Object.fromEntries(Object.entries(c.controls).map(([k,v])=>[k,{...num(v.min,v.max),multipleOf:k==='wiggle'?undefined:v.step}])),
 ...props(c.booleans,b),lyricMotion:one(c.motions),printFps:one(c.printFps)};
const op=(name,params,req)=>obj({op:{const:name},...params},['op',...req],true);
const operations=[
 {...op('look',{...transitionOp,name:one(c.looks.map(l=>l.name)),values,pin:b},['frame']),oneOf:[{required:['name']},{required:['values']}]},
 op('transition',{...transitionOp,frame:int(1)},['frame']),
 op('generate',{from:f,to:int(1),seed,pace:{...num(.5,60),multipleOf:.1},changes:int(1,6),cut,span},['from','to','seed']),
 op('settings',{values:obj(editFields,[],true)},['values']),
 op('visual',{id:one(c.visualizers.map(v=>v.id))},['id']),
 op('frame',{id:one(fmt),scale:int(100,240),x:int(-100,100),y:int(-100,100)},['id']),
 op('queue',{ids:arr(one(fmt))},['ids'])
];
const plan={$schema:schema,title:'Studio creative plan v1',description:'Use preview to verify song bounds, pinning and per-transition limits.',
 ...obj({version:{const:1},album:{const:c.album},ops:arr({oneOf:operations},1,256)},['version','album','ops'],true)};
for(const [file,value] of [['SCHEMA.json',project],['tools/plan.schema.json',plan]]){
 const dest=new URL('../'+file,import.meta.url),text=JSON.stringify(value,null,2)+'\n';
 if(process.argv.includes('--check')){
  if((await readFile(dest,'utf8'))!==text)throw new Error(file+' is outdated')
 }else await writeFile(dest,text)
}
