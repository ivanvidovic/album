// Track progress on the song rail, independently of zoom, pan and playback.
const $=id=>document.getElementById(id);
const labels={prepare:'Preparing audio',model:'Loading model',vocals:'Finding vocals',align:'Matching words',wait:'Ready to place'};
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
export function scanView(){
 const timeline=$('timeline'),slot=$('scanMeter'),tab=$('amber');
 let phase,begin,timer,progress=0,remaining=null,last=0;
 function status(text){
  $('scanStatus').textContent=text;
  slot.setAttribute('aria-label',text)
 }
 function finish(summary=''){
  clearInterval(timer);phase='';progress=0;remaining=null;
  $('scanRow').hidden=true;$('scan').disabled=false;tab.classList.remove('scanning');
  timeline.classList.remove('checkingLyrics','findingVoice');
  timeline.style.removeProperty('--scanAt');
  $('sheetMessage').textContent=summary
 }
 function update(){
  const now=performance.now(),pct=Math.floor(progress*100);
  $('scanPercent').textContent=remaining==null&&!progress?'':pct+'%';
  let eta='';
  if(remaining!=null&&progress<1){
   const left=Math.max(1,Math.ceil(remaining-(now-last)*.001));
   eta='~'+(left>=60?time(left):left+'s')+' left'
  }
  $('scanETA').textContent=eta;
  tab.title='';
 }
 function step(name,done=0,total=1){
  const now=performance.now();
  if(phase!==name){
   phase=name;begin=now;remaining=null;
   status(labels[name]);clearInterval(timer);timer=setInterval(update,750)
  }
  tab.hidden=false;tab.classList.add('scanning');$('scan').disabled=true;
  $('scanRow').hidden=false;
  progress=Math.min(1,Math.max(0,done/Math.max(1,total)));last=now;
  if(progress>0)remaining=(now-begin)*.001*(1-progress)/progress;
  const value=(100*progress).toFixed(3)+'%';
  slot.classList.toggle('waiting',!progress);
  if(progress)slot.setAttribute('aria-valuenow',Math.floor(100*progress));else slot.removeAttribute('aria-valuenow');
  slot.style.setProperty('--scanAt',value);
  timeline.classList.add('checkingLyrics');
  timeline.classList.toggle('findingVoice',name==='vocals');
  timeline.style.setProperty('--scanAt',value);
  update()
 }
 return {step,finish}
}
