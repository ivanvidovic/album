// Audio and text have separate jobs. The sheet owns spelling and line breaks.
// First find an ordered set of approximate word anchors, then measure the
// supplied tokens against the sound. All intermediate times are seconds.
import {settle} from './lyrics.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const key=t=>t.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const parts=t=>t.trim().split(/\s+/);

// Weighted subsequence, with a small positional tie-break for repeated hooks.
// Two rolling score rows keep the table below 17 MB even on long lyric sheets.
export function pair(A,B){
 const n=A.length,m=B.length,hit=new Map();
 if(!n||!m)return hit;
 if(n*m>16000000){
  let p=0;for(let i=0;i<n;i++){if(!A[i])continue;for(let j=p;j<Math.min(p+64,m);j++)if(A[i]===B[j]){hit.set(i,j);p=j+1;break}}
  return hit
 }
 let prev=new Float64Array(m+1),cur=new Float64Array(m+1);
 const back=new Uint8Array(n*m);
 for(let i=1;i<=n;i++){
  const w=A[i-1],score=.25+Math.min(w.length,8)/5;
  for(let j=1;j<=m;j++){
   const k=(i-1)*m+j-1,up=prev[j],left=cur[j-1];
   const val=w&&B[j-1]===w?prev[j-1]+score*(1-.36*Math.abs((i-.5)/n-(j-.5)/m)):-1;
   if(val>=up&&val>=left){cur[j]=val;back[k]=1}
   else if(left>up){cur[j]=left;back[k]=2}
   else cur[j]=up
  }
  const tmp=prev;prev=cur;cur=tmp
 }
 for(let i=n,j=m;i&&j;){
  const d=back[(i-1)*m+j-1];
  if(d===1)hit.set(--i,--j);else if(d===2)j--;else i--
 }
 return hit
}
export function withLocks(input,prior=[],previous=[]){
 const result=input.map(l=>({...l}));
 if(!prior.some(l=>l.locked))return result;
 const base=previous.length===prior.length?previous:prior;
 const matched=pair(result.map(l=>key(l.text)),base.map(l=>key(l.text)));
 const keep=pair(result.map(l=>key(l.text)),prior.map(l=>key(l.text)));
 for(const [i,l] of result.entries()){
  const p=prior[matched.get(i)]?.locked?prior[matched.get(i)]:prior[keep.get(i)];
  if(p?.locked)result[i]={...p,starts:p.starts?.slice(),review:false};
 }
 return result
}
export function prepareGuide(input,words,frames){
 const tokens=[],lines=input.map(l=>({...l})),dur=frames/24;
 words=(words||[]).filter(w=>typeof w.w==='string'&&w.s>=0&&w.e>w.s&&w.s<dur);
 const ranges=lines.map((l,i)=>{
  const from=tokens.length,ws=parts(l.text);
  for(let j=0;j<ws.length;j++){
   const fixed=l.locked||l.timed,offset=l.starts?.[j];
   const when=fixed&&j===0?l.frame/24:fixed&&offset!=null?(l.frame+(l.end-l.frame)*offset)/24:null;
   tokens.push({word:ws[j],i,j,when,fixed:!!fixed,exact:when!=null})
  }
  return [from,tokens.length]
 });
 const hits=pair(tokens.map(t=>key(t.word)),words.map(w=>key(w.w)));
 let last=-1;
 for(const [k,t] of tokens.entries()){
  const w=words[hits.get(k)];
  if(!t.exact&&w){t.when=w.s;t.stop=w.e;t.hit=true;t.weak=w.span>1||w.e-w.s>1.6}
  if(t.when==null)continue;
  if(t.when<=last&&!t.exact){t.when=null;t.hit=false;continue}
  last=t.when
 }
 // Reject recognition anchors on the wrong side of confirmed lines.
 let ceiling=dur;
 for(let k=tokens.length-1;k>=0;k--){
  const t=tokens[k];
  if(t.exact)ceiling=t.when;
  else if(t.when!=null&&t.when>=ceiling){t.when=null;t.hit=false}
 }
 for(let i=0;i<tokens.length;){
  if(tokens[i].when!=null){i++;continue}
  let end=i+1;while(end<tokens.length&&tokens[end].when==null)end++;
  const a=tokens[i-1],z=tokens[end],n=end-i;
  const lo=a?a.when:Math.max(0,(z?.when??0)-.52*(n+1));
  const hi=z?z.when:a?Math.min(dur,lo+Math.max(1,n*.58+.45)):dur;
  // Interpolate within the measured span. Prefer actual vocal times to
  // filling a long instrumental with evenly spaced guesses.
  let idx=i;const anchors=[];
  const left=words[hits.get(i-1)],right=words[hits.get(end)];
  const avail=words.filter(w=>w.s>lo+.025&&w.s<hi-.02&&w!==left&&w!==right);
  const use=avail.length&&avail.length<4*n+3&&!tokens[i].fixed;
  for(;idx<end;idx++){
   const u=(idx-i+1)/(n+1);
   const x=use?avail[Math.min(avail.length-1,Math.floor((idx-i+.5)/n*avail.length))].s:lo+(hi-lo)*u;
   anchors.push(x)
  }
  for(let k=i;k<end;k++)tokens[k].when=anchors[k-i];
  i=end
 }
 return {tokens,lines,ranges,frames}
}
// Rows come from Whisper's decoder cross-attention with the supplied tokens
// as decoder input. Normalize over tokens, median-filter the time axis, then
// find the lowest-cost monotone path. One frame is 20 ms in this model.
export function boundaries(attentions,heads,positions,bins,priors){
 const rows=positions.length;
 if(rows<2||rows>bins||!heads.length)throw Error('No valid alignment path');
 const score=new Float32Array(rows*bins);
 const scratch=new Float32Array(rows*bins),sorted=new Float32Array(7);
 for(const [layer,head] of heads){
  const {data,dims}=attentions[layer],stride=dims[3],base=head*dims[2]*stride;
  for(let x=0;x<bins;x++){
   let mean=0,square=0;
   for(let k=0;k<rows;k++){
    const v=data[base+positions[k]*stride+x];
    mean+=v;square+=v*v;scratch[k*bins+x]=v
   }
   mean/=rows;
   const sd=Math.sqrt(Math.max(1e-15,square/rows-mean*mean));
   for(let k=0;k<rows;k++){const q=k*bins+x;scratch[q]=(scratch[q]-mean)/sd}
  }
  for(let k=0;k<rows;k++){
   const off=k*bins;
   for(let x=0;x<bins;x++){
    for(let j=0;j<7;j++){
     const val=scratch[off+clamp(x+j-3,0,bins-1)];let t=j;
     while(t&&sorted[t-1]>val){sorted[t]=sorted[t-1];t--}
     sorted[t]=val
    }
    score[off+x]+=sorted[3]/heads.length
   }
  }
 }
 const path=new Uint8Array(rows*bins);
 let prev=new Float64Array(bins),cur=new Float64Array(bins);
 prev.fill(-Infinity);
 for(let k=0;k<rows;k++){
  const off=k*bins,prior=priors[k],strength=prior?.strength||0;
  let last=-Infinity;
  for(let x=0;x<bins;x++){
   const next=!k&&!x?0:x?prev[x-1]:-Infinity;
   const cost=prior?Math.max(0,Math.abs(x-prior.start)-10)*prior.strength*.68:0;
   const advance=next-cost>=last;
   const dist=prior?Math.max(0,Math.abs(x-prior.center)-prior.radius)*.02:0;
   const weight=score[off+x]-Math.min(6,dist*strength);
   last=cur[x]=(advance?next-cost:last)+weight;path[off+x]=advance?1:0
  }
  const q=prev;prev=cur;cur=q
 }
 const marks=new Array(rows);let row=rows-1;
 for(let x=bins-1;x>=0&&row>=0;x--)if(path[row*bins+x])marks[row--]=x;
 if(row>=0)throw Error('Incomplete alignment path');
 return marks
}
export function windowsFor(tokens,duration){
 const windows=[];
 for(let l=0;l<tokens.length;){
  if(tokens[l].fixed){l++;continue}
  let r=l+1;
  while(r<tokens.length&&!tokens[r].fixed&&r-l<62&&tokens[r].when-tokens[l].when<19)r++;
  const first=tokens[l].when,last=tokens[r-1].when;
  const start=Math.max(0,first-4.6),end=Math.min(duration,start+29.92,last+5.4);
  let a=l,b=r;
  while(a&&tokens[a-1].when>=start+.45&&l-a<10)a--;
  while(b<tokens.length&&tokens[b].when<end-.45&&b-r<10)b++;
  windows.push({a,b,l,r,start,end});l=r
 }
 return windows
}
export async function measureWindow(d,Tensor,pcm,guide,win){
 const {tokens}=guide,{a,b,l,r,start,end}=win;
 const segment=pcm.subarray(Math.round(start*16000),Math.round(end*16000));
 const bins=Math.min(1500,Math.floor(segment.length/320));
 const config=d.model.generation_config;
 const ids=[config.decoder_start_token_id,config.no_timestamps_token_id],positions=[0],offsets=[],priors=[null];
 for(let i=a;i<b;i++){
  const t=tokens[i],text=' '+t.word.replace(/[<>|]/g,'').slice(0,100);
  const sub=d.tokenizer(text,{add_special_tokens:false,return_tensor:false}).input_ids;
  if(!sub.length||ids.length+sub.length>300)throw Error('Dense token window');
  offsets.push(positions.length);
  const next=tokens[i+1]?.when;
  const length=clamp((t.stop??next??t.when+.38)-t.when,.09,1);
  for(let j=0;j<sub.length;j++){
   // The query immediately BEFORE a token predicts it.
   positions.push(ids.length-1);ids.push(sub[j]);
   priors.push({start:(t.when-start+length*j/sub.length)*50,center:(t.when-start+length*(j+.5)/sub.length)*50,radius:Math.max(12,25*length),strength:t.hit ? (t.weak ? .55 : .91) : .13})
  }
 }
 positions.push(ids.length-1);offsets.push(positions.length-1);priors.push(null);
 if(bins<positions.length)throw Error('Insufficient signal');
 const feats=await d.processor(segment);
 const decoder_input_ids=new Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]);
 const out=await d.model.forward({...feats,decoder_input_ids});
 const x=boundaries(out.cross_attentions,config.alignment_heads,positions,bins,priors);
 for(let i=l;i<r;i++){
  const t=tokens[i],lo=start+x[offsets[i-a]]*.02,hi=start+x[offsets[i-a+1]]*.02;
  const drift=Math.abs(lo-t.when);
  if(!Number.isFinite(lo)||hi<=lo||drift>(t.hit ? (t.weak?1.4:.84) : 3.8)){t.uncertain=true;continue}
  t.measured=lo;t.until=hi;
  t.uncertain=drift>(t.hit ? .52 : 1.8)||hi-lo<.06
 }
}
export function finishGuide({tokens,lines,ranges,frames}){
 let ceiling=frames;
 for(let i=lines.length-1;i>=0;i--){
  const line=lines[i];if(line.locked||line.timed){ceiling=line.frame;continue}
  const [a,b]=ranges[i],ws=tokens.slice(a,b),last=ws.at(-1);
  const anchors=ws.map(t=>Math.round(24*(t.measured??t.when)));
  let f=anchors[0],low=0;
  for(let k=i-1;k>=0;k--)if(lines[k].locked||lines[k].timed){low=(lines[k].end??lines[k].frame+1)+(i-k-1);break}
  f=clamp(f,low,ceiling-1);
  const endWord=last.measured??last.when;
  // A held attention row can extend through an entire instrumental gap.
  let stop=last.until??last.stop??endWord+.54;
  if(stop-endWord>1.6)stop=Math.min(stop,last.stop> endWord?last.stop:endWord+.88);
  line.frame=f;line.end=clamp(Math.round(24*stop)+3,f+1,ceiling);
  const direct=ws.filter(t=>t.measured!=null).length;
  const identified=ws.filter(t=>t.hit&&!t.weak).length;
  line.rawAnchors=anchors;
  line.estimated=direct<ws.length;
  line.review=line.estimated||identified<ws.length*.55||ws.some(t=>t.uncertain)||anchors[0]!==f||line.end-f<3*ws.length;
  line.alignment=direct===ws.length?'forced':direct?'partial':'estimate';
  ceiling=f
 }
 const results=settle(lines,frames);
 for(const q of results)if(q.estimated&&!q.locked&&!q.timed)q.review=true;
 return results
}
export async function forceSheet(d,Tensor,pcm,guide,tick){
 const windows=windowsFor(guide.tokens,pcm.length/16000);
 let failed=0;
 for(let j=0;j<windows.length;j++){
  try{await measureWindow(d,Tensor,pcm,guide,windows[j])}
  catch(error){failed++;console.warn('Using estimated timing for this passage',error.message)}
  tick(j+1,windows.length)
 }
 return {lines:finishGuide(guide),failed,windows:windows.length}
}
