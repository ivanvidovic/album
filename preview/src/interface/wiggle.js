// Keep stored strength compatible with beta.5. A progressively steeper
// slider puts roughly two thirds of its travel in the first half pixel.
import {clamp} from '../engine/scene.js';
const strength=u=>u*(.033+.967*(u/100)**3.42);
function position(n){
 let low=0,high=100;
 for(let k=0;k<19;k++){
  const mid=(low+high)*.5;if(strength(mid)<n)low=mid;else high=mid
 }
 return (low+high)*.5
}
const pixels=n=>+(n*.03).toFixed(2);
export function wiggleDial(input,out,local){
 input.step=.01;
 input.numeric={
  min:0,max:3,step:.01,
  stops:[.25,.5,1,1.5,2,2.5,3].map(px=>+position(px/.03).toFixed(2)),
  read:()=>pixels(strength(+input.value)),
  write:px=>{input.value=position(clamp(px,0,3)/.03)}
 };
 input.addEventListener('keydown',e=>{
  const sign={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
  if(!sign||e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();e.stopPropagation();
  input.numeric.write(input.numeric.read()+.01*sign);
  for(const k of ['input','change'])input.dispatchEvent(new Event(k,{bubbles:true}))
 });
 return {
  read:u=>pixels(strength(u))/.03,
  fine:(n,d)=>clamp(Math.round(n*3)+Math.round(d/4),0,300)/3,
  show(n){
   input.value=position(n);
   const txt=pixels(n).toFixed(2)+' px';
   out.textContent=txt;input.setAttribute('aria-valuetext',txt);
   input.dataset.tip=local?'This piece · Shift-drag to fine-tune':'All mountains · Shift-drag to fine-tune'
  }
 }
}
