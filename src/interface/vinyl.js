// Render the invariant grooves once, with no dependency on project metadata.
const black=Object.freeze({base:'#131315',seed:21})
const pressings=new WeakMap()
export function wax(recipe=black){
 if(pressings.has(recipe))return pressings.get(recipe)
 const TAU=2*Math.PI
 const a=document.createElement('canvas'),s=a.width=a.height=1800,c=a.getContext('2d');
 c.translate(900,900);
 function ring(r,w,col){c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 c.fillStyle=recipe.base??black.base;c.fillRect(-900,-900,s,s);
 let seed=recipe.seed??black.seed;
 for(let r=337;r<878;r+=2.6){
  seed=seed*16807%2147483647;
  ring(r,1.3,'rgba(170,170,180,'+(.04+.095*seed/2147483647+.024*Math.sin(r*.16))+')')
 }
 for(let r of [322,338,430,567,664,804,877,889,896]){
  ring(r,6,'#111114');ring(r+3,1.3,'#505055');ring(r-3,1,'#39393e')
 }
 let g=c.createConicGradient(1,0,0);
 ['#eee0','#fff1','#ddd0','#0002','#fff1','#eee0'].forEach((v,i)=>g.addColorStop(i/5,v));c.fillStyle=g;c.fillRect(-900,-900,s,s)
 a.id="wax";pressings.set(recipe,a)
 return a
}
