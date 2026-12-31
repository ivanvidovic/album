// Audition directly from the decoded track. This never touches playback
// ranges, visual timing, recording, exports or the project's edit history.
export function wordAudition(clock,getRange,words,display){
 const {ctx,data}=clock;
 let source=null,level=null,timer=0,animation=0,owner=0,active=-1,repeat=false;
 function light(i){
  if(i===active)return;
  words[active]?.parentNode?.classList.remove('hearing');
  words[i]?.parentNode?.classList.add('hearing');active=i
 }
 function stop(){
  ++owner;clearTimeout(timer);cancelAnimationFrame(animation);
  if(source){source.onended=null;source.stop();source.disconnect();level.disconnect();source=level=null}
  light(-1);repeat=false;display(false)
 }
 function play(id,word){
  if(id!==owner||clock.data!==data||clock.playing){stop();return}
  const [start,end]=getRange();
  const pos=i=>start+Number(words[i].value);
  const a=word<0?start:pos(word),b=word<0||word+1>=words.length?end:pos(word+1);
  if(!(a>=0&&a<b&&a<data.duration)){stop();return}
  const begin=Math.max(0,a-(word<0?.18:.09)),length=Math.min(data.duration,b+(word<0?.2:.115))-begin;
  const n=source=ctx.createBufferSource(),gain=level=ctx.createGain();
  n.buffer=data;n.connect(gain);gain.connect(ctx.destination);
  const t=ctx.currentTime+.012,ramp=Math.min(.012,length/3);
  gain.gain.setValueAtTime(0,t).linearRampToValueAtTime(1,t+ramp);
  gain.gain.setValueAtTime(1,t+length-ramp).linearRampToValueAtTime(0,t+length);
  function tick(){
   if(id!==owner)return;
   if(clock.playing||clock.data!==data){stop();return}
   const f=ctx.currentTime-t+begin;
   let i=words.length-1;
   while(i>=0&&pos(i)>f)i--;
   light(f>=start&&f<end?i:-1);animation=requestAnimationFrame(tick)
  }
  n.onended=()=>{
   if(id!==owner)return;
   cancelAnimationFrame(animation);light(-1);n.disconnect();gain.disconnect();source=level=null;
   if(repeat)timer=setTimeout(()=>play(id,-1),210);else stop()
  };
  n.start(t,begin,length);tick()
 }
 async function listen(word=-1){
  const off=repeat&&word<0;
  stop();if(off)return;
  const id=owner;
  await ctx.resume();
  if(id!==owner)return;
  repeat=word<0;display(repeat);play(id,word)
 }
 return {listen,stop}
}
