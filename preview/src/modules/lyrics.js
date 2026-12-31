import {clamp} from '../engine/scene.js';
import {unzipSync,strFromU8} from '../../lib/zip.js';
export const demoLines=['The open road','Folds into the blue','Poppies on the shoulder','Dust on the radio','A motel sign at noon','Windows down','One last bend','Shadows on the gold','The open road'];
export const sampleLyrics=frames=>demoLines.map((text,i)=>({text,frame:Math.round((i*4.84+.7)*24),end:Math.min(frames,Math.round((i*4.84+4.61)*24)),sample:true})).filter(x=>x.frame<x.end);
const norm=w=>w.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');
const stamp=t=>t.replace(',','.').split(':').reduce((s,x)=>s*60+Number(x),0);
export async function readSheet(file){
 if(/\.pdf$/i.test(file.name)){
  const pdf=await import('../../lib/pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=new URL('../../lib/pdf.worker.min.mjs',import.meta.url).href;
  const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,disableFontFace:true}).promise;let text='';
  for(let i=1;i<=doc.numPages;i++){
   const page=await doc.getPage(i),data=await page.getTextContent();
   let y=-1;
   for(const item of data.items){if(!item.str)continue;if(Math.abs(y-item.transform[5])>3)text+='\n';y=item.transform[5];text+=item.str+(item.hasEOL?'\n':' ')}
   text+='\n'
  }
  await doc.destroy();if(!text.trim())throw Error('PDF has no selectable text. Paste the words instead.');return text
 }
 if(/\.docx$/i.test(file.name)){
  const xml=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name==='word/document.xml'&&f.originalSize<8000000})['word/document.xml'];
  if(!xml)throw Error('This document could not be read.');
  const d=new DOMParser().parseFromString(strFromU8(xml),'application/xml');
  return [...d.getElementsByTagNameNS('*','p')].map(p=>p.textContent).join('\n')
 }
 return file.text()
}
export function parseSheet(raw,total){
 const parts=raw.replace(/\r/g,'').split('\n').map(t=>t.trim()).filter(Boolean),result=[];let at=null,end=null;
 for(let i=0;i<parts.length;i++){
  let t=parts[i];if(t==='WEBVTT'||(/^\d+$/.test(t)&&parts[i+1]?.includes('-->')))continue;
  const time=t.match(/^([0-9:.,]+)\s*-->\s*([0-9:.,]+)/);
  if(time){at=stamp(time[1]);end=stamp(time[2]);continue}
  const lrc=t.match(/^\[(\d+:\d+(?:\.\d+)?)\]\s*(.*)$/);
  if(lrc){at=stamp(lrc[1]);t=lrc[2]}
  if(/^\[.*\]$/.test(t)||!t.trim())continue;
  const item={text:t.replace(/<[^>]*>/g,'').trim()};
  if(at!=null&&Number.isFinite(at)){item.frame=clamp(Math.round(at*24),0,total-1);item.timed=true;if(end!=null)item.end=Math.round(end*24)}
  result.push(item);at=end=null
 }
 return result
}
export function linesFromWords(words){
 const lines=[];let line=[];
 words.forEach((word,i)=>{
  line.push(word);
  const next=words[i+1],t=line.map(w=>w.w).join(' ');
  if(!next||word.break||next.s-word.e>.64||line.length>=8||word.e-line[0].s>4.7||t.length>36||(/[.?!]$/.test(t)&&line.length>2)){
   const last=line.at(-1);
   lines.push({text:t,frame:Math.round(line[0].s*24),end:Math.round(last.e*24)+5,auto:true,rawAnchors:line.map(w=>Math.round(w.s*24)),estimated:line.some(w=>w.span>1),review:line.some(w=>w.e-w.s>1.45||w.span>1)||line.length<2||t.length>43||/^\[|^[♪(]/.test(t)});
   line=[];
  }
 });
 return lines
}
// Store anchors relative to the clip so a slip or a trim also moves its words.
export function wordStarts(line){
 const words=line.text.trim().split(/\s+/);
 if(line.starts?.length===words.length)return line.starts;
 const weights=words.map(w=>.6+Math.sqrt(norm(w).length)+(/[.,?!]$/.test(w)?.65:0));
 const total=weights.reduce((a,b)=>a+b,0);
 let u=0;return weights.map(v=>{const i=u/total;u+=v;return i})
}
function finalizeWords(l){
 if(!l.rawAnchors)return;
 const raw=l.rawAnchors;delete l.rawAnchors;
 const fallback=wordStarts(l);
 if(raw.length!==fallback.length||!raw.length){l.estimated=true;return}
 const frames=l.end-l.frame,result=new Array(raw.length);
 let prev=-1,estimate=!!l.estimated;
 for(let i=0;i<raw.length;i++){
  const t=raw[i];
  if(t==null||t<l.frame||t>=l.end||t<=prev){estimate=true;continue}
  result[i]=(t-l.frame)/frames;prev=t
 }
 if(result[0]==null)result[0]=0;
 for(let i=1;i<result.length;i++){
  if(result[i]!=null)continue;
  let k=i+1;while(k<result.length&&result[k]==null)k++;
  const a=i-1;
  for(let j=i;j<k;j++)result[j]=result[a]+((result[k]??1)-result[a])*(fallback[j]-fallback[a])/((fallback[k]??1)-fallback[a]);
  i=k-1
 }
 l.starts=result;l.estimated=estimate
}
export function settle(input,frames){
 const list=input.filter(l=>l.text.trim()).slice(0,frames);
 let prev=-1;
 list.forEach((l,i)=>{
  const f=clamp(Math.round(l.frame||0),prev+1,frames-(list.length-i));
  if(f!==l.frame)l.review=true;l.frame=prev=f;
 });
 list.forEach((l,i)=>{const next=list[i+1]?.frame??frames;l.end=clamp(Math.round(l.end||next),l.frame+1,next);finalizeWords(l)});
 return list
}
export async function listen(buffer,worker,options={},active=()=>true){
 const len=Math.ceil(buffer.duration*16000),ctx=new OfflineAudioContext(1,len,16000);
 const src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);src.start();
 const audio=(await ctx.startRendering()).getChannelData(0).slice();
 if(active())worker.postMessage({...options,pcm:audio},[audio.buffer]);
}
