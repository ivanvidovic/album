import {inkDefaults,setting} from './type-ink.js'
// Source times are always integer edit frames. Delivery frame rate is a
// separate encoding choice and never retimes the cues or the soundtrack.
import {clamp} from '../engine/scene.js';
import {visualChoices} from './analysis.js';
export const outputs={
 youtube:{name:'YouTube',short:'YouTube',tag:'YouTube',size:[1920,1080],safe:[.05,.05,.05,.05]},
 canvas:{name:'Spotify Canvas',short:'Canvas',tag:'Spotify-Canvas',size:[594,1056],safe:[.12,.09,.23,.09],min:72,max:192},
 apple34:{name:'Apple Music 3×4',short:'Apple 3×4',tag:'Apple-Motion-3x4',size:[2048,2732],safe:[.16,.11,.18,.11],min:192,max:840,apple:true},
 apple11:{name:'Apple Music 1×1',short:'Apple 1×1',tag:'Apple-Motion-1x1',size:[3840,3840],safe:[.09,.09,.09,.09],min:192,max:840,apple:true},
 reels:{name:'Instagram Reels',short:'Reels',tag:'Instagram-Reel',size:[1080,1920],safe:[.14,.06,.35,.06],social:true},
 feed:{name:'Instagram Feed',short:'Feed',tag:'Instagram-Feed',size:[1080,1350],safe:[.1,.05,.1,.05],social:true},
 shorts:{name:'Shorts',short:'Shorts',tag:'Shorts',size:[1080,1920],safe:[.10,.16,.24,.06],social:true},
 story:{name:'Story',short:'Story',tag:'Story',size:[1080,1920],safe:[.14,.06,.35,.06],social:true},
 square:{name:'Square',short:'Square',tag:'Square',size:[1080,1080],safe:[.075,.075,.075,.075],social:true},
 tiktok:{name:'TikTok',short:'TikTok',tag:'TikTok',size:[1080,1920],safe:[.10,.18,.25,.06],social:true},
 stage:{name:'Stage',short:'Stage',tag:'Stage',size:[3840,1080],safe:[.05,.05,.05,.05],social:false},
 custom:{name:'Custom',short:'Custom',tag:'Custom',size:[1920,1080],safe:[.05,.05,.05,.05]}
};
export const ids=Object.keys(outputs),frameKeys=['Zoom','X','Y'];
// A sleeve follows a format's framing independently of focus or delivery.
export const coverId=state=>ids.includes(state.albumCover)?state.albumCover:'youtube';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const integer=(x,d,min,max)=>Number.isFinite(x)?clamp(Math.round(x),min,max):d;
export function prepare(state,frames,saved=state.delivery){
 state.albumCover=coverId(state);
 if(state.coverFrame!=null)state.coverFrame=integer(state.coverFrame,0,0,frames-1);
 const src=object(saved),s=state.settings;
 const d={version:2,other:ids.includes(src.other)&&src.other!=='youtube'?src.other:'canvas',profiles:{},shared:{},queue:[],focus:'youtube'};
 for(const k of frameKeys)d.shared[k]=integer(src.shared?.[k],k==='Zoom'?100:0,k==='Zoom'?100:-100,k==='Zoom'?240:100);
 for(const id of ids){
  const p=object(src.profiles?.[id]),item=outputs[id],loop=!!item.min;
  const dimensions=item.size,wide=id==='youtube',canvas=id==='canvas';
  const start=integer(p.start,canvas?s.canvasStart||0:0,0,Math.max(0,frames-1));
  const count=integer(p.count,loop?(canvas?Math.round(s.seconds*24):192):Math.min(frames,360),item.min||1,item.max||frames);
  const size=wide?([1920,3840,7680].includes(p.width)?[p.width,p.width*9/16]:dimensions):id==='custom'?[integer(p.width,1920,64,8192),integer(p.height,1080,64,8192)]:dimensions;
  const q=d.profiles[id]={width:size[0],height:size[1],fps:item.social?30:id==='custom'&&p.fps===30?30:24,
   manualRange:p.manualRange??(!!p.start||!!p.count&&p.count!==(loop?192:Math.min(frames,360))&&!p.full),start,count,full:!loop&&(p.full??!item.social),cuts:!loop,
   brand:typeof p.brand==="boolean"?p.brand:wide,audio:!loop&&(p.audio??true),lyrics:!loop&&(p.lyrics??true),codec:(id==='custom'||id==='youtube'||canvas)&&['prores','hevc','png'].includes(p.codec)?p.codec:'avc',
   own:{},frame:{},follow:p.follow??(!p.frame&&id!==coverId(state)&&!(wide||canvas&&s.tallZoom!==100))};
  for(const [k,val] of Object.entries(object(p.own)))if((Object.hasOwn(s,k)&&Number.isFinite(s[k])||Object.hasOwn(inkDefaults,k)||/^axis\d+_[A-Za-z0-9 ]{4}$/.test(k))&&Number.isFinite(val))q.own[k]=val;
  for(const k of frameKeys){
   const zoom=k==='Zoom',old=wide||canvas?s[(wide?'wide':'tall')+k]:null;
   if(p.frame?.[k]===null)q.frame[k]=null;
   else q.frame[k]=integer(p.frame?.[k],old??(zoom?100:0),zoom?100:-100,zoom?240:100)
  }
 }
 d.focus=src.focus===d.other?d.other:'youtube';
 d.queue=ids.filter(id=>Array.isArray(src.queue)&&src.queue.includes(id));
 if(d.queue.some(id=>outputs[id].apple))d.queue=paired(d.queue);
 state.delivery=d;
 return d
}
export function paired(list){
 const hasApple=list.some(k=>outputs[k]?.apple);
 return ids.filter(k=>list.includes(k)||(outputs[k].apple&&hasApple))
}
export const profile=(state,id)=>state.delivery.profiles[id];
export function timeRange(p,frames){
 return p.full?[0,frames]:[p.start,p.count]
}
export function board(p){
 const a=p.width/p.height,tall=a<.9;
 const w=tall?1080:1920,h=tall?1920:1080;
 const width=Math.min(w,h*a),height=Math.min(h,w/a);
 const x=(w-width)/2,y=(h-height)*(tall?.25:.5);
 return {w,h,x,y,width,height,tall}
}
// The star is a single root. Editing a dependent output forks its framing,
// keeping its current resolved values. Other linked outputs still follow.
export function follows(state,id){return id!==coverId(state)&&profile(state,id).follow===true}
export function detach(state,id){
 if(!follows(state,id))return
 const p=profile(state,id)
 p.frame=Object.fromEntries(frameKeys.map(k=>[k,localFrame(state,id,k)]))
 p.follow=false
}
export function designate(state,id){
 const old=coverId(state)
 if(old===id||!ids.includes(id))return
 detach(state,id)
 state.albumCover=id
}
export function localFrame(state,id,k){
 if(follows(state,id))id=coverId(state)
 const p=profile(state,id);return p.frame[k]??state.delivery.shared[k]
}
export function setFrame(state,id,k,x){
 detach(state,id)
 const p=profile(state,id);
 if(p.frame[k]==null)state.delivery.shared[k]=x;else p.frame[k]=x;
}
export function resolved(state,id,frames){
 if(!state.delivery)return state;
 const p=profile(state,id),out=outputs[id],area=board(p),[start,count]=timeRange(p,frames);
 const s={...state.settings,...p.own},prefix=area.tall?'tall':'wide';
 for(const k of frameKeys)s[prefix+k]=localFrame(state,id,k);
 s.brand=p.brand;
 if(id==='canvas')s.signal=0
 s.caption=!!(s.caption&&p.lyrics&&!out.min);
 s.cycleLooks=id!=='canvas'&&!!p.cuts;
 s.canvasStart=start;s.seconds=count/24;
 s.board={...area,id,loop:!!out.min,apple:!!out.apple,start,count,safe:out.safe};
 // An edited range drives its own phase even when the timeline loops elsewhere.
 return {...state,settings:s,localStyle:p.own,skyRange:[start,start+count],delivery:undefined}
}
export function actorSettings(state,id){
 const p=profile(state,id),base=state.settings;
 return new Proxy(base,{
  get:(obj,k)=>Object.hasOwn(p.own,k)?p.own[k]:obj[k],
  set:(obj,k,v)=>{if(Object.hasOwn(p.own,k))p.own[k]=v;else obj[k]=v;return true},
  deleteProperty:(obj,k)=>{delete p.own[k];delete obj[k];return true}
 })
}
export function linkProperty(state,id,k){
 const own=profile(state,id).own,s=state.settings;
 if(Object.hasOwn(own,k))delete own[k];else own[k]=setting(s,k);
 // Keep the phase compensation of independently timed road motion local.
 for(const [field,keys] of [['phase',['interval']],['odometer',['pace','motion']]]){
  if(keys.some(t=>Object.hasOwn(own,t)))own[field]??=s[field];else delete own[field]
 }
}
export function validate(state,id,frames,local=true){
 const p=profile(state,id),out=outputs[id],[start,count]=timeRange(p,frames),issues=[];
 const fail=(text,block=false)=>issues.push({text,block});
 if(state.settings.signal&&!visualChoices.some(v=>v.id===state.settings.signal))fail('Restore visualizer '+state.settings.signal+' or choose another look.',true);
 if(!Number.isInteger(p.width)||!Number.isInteger(p.height)||Math.min(p.width,p.height)<64||Math.max(p.width,p.height)>8192||p.width*p.height>35389440||p.width%2||p.height%2)fail('Use even sides from 64 to 8192 px, up to 35 MP.',true);
 if(out.min&&start+count>frames&&(p.cuts||state.settings.signal))fail('Loop runs past the song. Check the wrap.');
 if(!out.min&&start+count>frames)fail('Clip exceeds song. Shorten it or use Full.',true);
 if(!local&&['hevc','prores'].includes(p.codec))fail('Open the local launcher or use H.264.',true);
 if(out.min&&(count<out.min||count>out.max))fail('Adjust the loop duration.',true);
 if(id==='canvas'&&p.codec!=='avc')fail('Working copy. Use H.264 for Spotify.');
 if(out.social&&p.audio&&!local)fail('For AAC delivery, export with the local encoder.');
 if(p.audio&&p.codec==='png')fail('Image sequences omit sound.');
 if(out.apple&&(state.settings.signal||state.cover||p.start||localFrame(state,id,'Zoom')>100||state.cues?.[0]?.values.some(v=>v!==0)))fail('Check the opening cover and Apple safe area before delivery.');
 if(p.lyrics&&state.settings.caption&&state.settings.lyricMode&&!state.lines.some(l=>l.end>start&&l.frame<start+count))fail('No timed lyrics in this clip.');
 if(p.width*p.height>16800000)fail('Large frame. Check device memory before rendering.');
 return issues
}
// Preserve the track name instead of using an imported cover's filename.
// The same stem is used for the browser, local server and ZIP entries.
export function titleSlug(title){
 const raw=String(title||'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-');
 const encoder=new TextEncoder();let out='';
 for(const char of Array.from(raw).slice(0,48)){
  if(encoder.encode(out+char).length>96)break;
  out+=char
 }
 return out.replace(/^-+|-+$/g,'')||'Song'
}
export function batchName(title,ids,when=new Date()){
 const parts=[when.getFullYear(),when.getMonth()+1,when.getDate(),when.getHours(),when.getMinutes(),when.getSeconds()].map(v=>String(v).padStart(2,'0'));
 const stamp=parts.slice(0,3).join('')+'-'+parts.slice(3).join('');
 const outputsTag=ids.length<=3?ids.map(id=>outputs[id].tag).join('+'):ids.length+'-Outputs';
 return [titleSlug(title),outputsTag,stamp].join('_')+'.zip'
}
export function job(state,id,frames,title){
 const p=profile(state,id),item=outputs[id],[start,count]=timeRange(p,frames),b=board(p);
 const audio=!!p.audio&&p.codec!=='png',codec=({avc:'H264',hevc:'HEVC',prores:'ProRes422HQ',png:'PNG'})[p.codec];
 const stem=[titleSlug(title),item.tag,p.width+'x'+p.height,p.fps+'fps',codec,'f'+start+'-'+(start+count-1)];
 if(!audio&&p.codec!=='png')stem.push('Silent');
 if(p.lyrics&&state.settings.caption&&state.settings.lyricMode&&!item.min&&state.lines?.some(l=>l.end>start&&l.frame<start+count))stem.push('Lyrics');
 const name=stem.join('_')+({avc:'.mp4',hevc:'.mp4',png:'.zip',prores:'.mov'})[p.codec];
 return {id,start,count,tall:b.tall,width:p.width,height:p.height,fps:p.fps,codec:p.codec,social:!!item.social,audio,name}
}
