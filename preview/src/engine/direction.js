import {clamp,hash,mod} from './scene.js';

export const isPaint=type=>type==='brush'||type==='loaded'||type==='roller';
export const turn=a=>mod(Math.round(a),360);
export const distance=(a,b)=>Math.abs(mod(a-b+180,360)-180);
const seedOf=q=>q.seed??q.frame??17;
const base=(a,s,r=0)=>({angle:turn(a),spread:clamp(Math.round(s),0,180),roll:r>>>0});
// No stroke record means an earlier project's exact horizontal pass.
// Old brushes took their direction from two different parts of the seed.
export function controls(q){
 const s=q.stroke;
 if(!s)return base(q.frame==null?0:hash(seedOf(q)+(q.cut==='brush'?1:9)*7937)>0x7fffffff?180:0,0);
 return base(+s.angle||0,+s.spread||0,s.roll)
}
export function heading(q){
 if(!isPaint(q.cut)||!q.stroke)return null;
 const {angle,spread}=controls(q);
 return turn(angle+clamp(Math.round(+q.stroke.offset||0),-spread,spread))
}
export const bearing=q=>heading(q)??controls(q).angle;

// Sample a direction only when authoring. Each cue stores its signed offset.
// A trim, loop, reordered neighbor or random-access export cannot redraw it.
function pick(q,s,near){
 if(!s.spread)return 0;
 const n=2*s.spread+1,limit=Math.min(50,Math.max(1,s.spread*.53));
 const key=hash(seedOf(q)^Math.imul(s.roll+1,0x6141abb5)^0xb18ac301);
 let best=0,score=-1;
 // Stratify retries, retaining the first good candidate. The best available
 // gap wins if a very tight arc cannot clear its pinned neighbors.
 for(let i=0;i<25;i++){
  const k=Math.floor(mod(key/4294967296+i*.61803398875,1)*n)-s.spread;
  const d=Math.min(180,...near.map(b=>distance(s.angle+k,b)));
  if(d>=limit)return k;
  if(d>score){score=d;best=k}
 }
 return best
}
export function author(list,targets,change){
 const set=new Set(targets.filter(q=>q&&!q.pin&&isPaint(q.cut)));
 if(!set.size)return;
 const run=list.filter(q=>isPaint(q.cut)),next=new Map();
 let fixed;
 for(let i=run.length-1;i>=0;i--){
  const q=run[i];
  if(set.has(q))next.set(q,fixed);
  else fixed=bearing(q)
 }
 let previous;
 for(const q of run){
  if(set.has(q)){
   const old=controls(q),a=bearing(q),cmd=change.action;
   const src=old;
   const s=cmd==='reset'?base(0,0):base(
    cmd==='reverse'?old.angle+180:change.angle??src.angle,
    cmd==='roll'?old.spread||180:change.spread??src.spread,
    src.roll+(cmd==='roll'?1:0)
   );
   const near=[previous,next.get(q),cmd==='roll'?a:undefined].filter(Number.isFinite);
   const random=cmd==='roll'||cmd==='sample'||(change.spread!=null&&s.spread!==old.spread)||!old.spread||!q.stroke;
   const offset=!s.spread?0:random?pick(q,s,near):
     Math.round(clamp((q.stroke.offset||0)/old.spread,-1,1)*s.spread);
   q.stroke={...s,offset}
  }
  previous=bearing(q)
 }
}
// Generate a whole selection together. A section can have its own spread,
// base direction and randomization without changing the imagery RNG.
export function initialize(list,entries){
 const fresh=[];
 for(const [q,source] of entries){
  if(!q.pin&&isPaint(q.cut)){
   q.stroke=controls(source);fresh.push(q)
  }
 }
 if(fresh.length)author(list,fresh,{action:'sample'})
}
