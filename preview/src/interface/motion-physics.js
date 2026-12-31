const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),TAU=2*Math.PI;export {easeRig,playerMotion,simulate};const playerMotion=[
 {vals:[0,0,-70,585,355,590],curves:[[30,24,0,45],[30,13,0,45]]},
 {vals:[0,0,-165,545,355,590],curves:[[21,56,0,45],[30,13,0,45]]}
];
function handles([w,n,o,z]){return [.04+.0076*w,n/100,.96-.0076*z,1+o/100]}
function easeRig(u,r,j=0){
 if(u<=0||u>=1)return clamp(u,0,1);
 const [a,b,c,d]=handles(r.curves[j]),q=u;
 const cubic=(t,l,h)=>t*(3*(1-t)*((1-t)*l+t*h)+t*t);
 let lo=0,hi=1;
 for(let i=0;i<15;i++){let z=(lo+hi)/2;if(cubic(z,a,c)<q)lo=z;else hi=z}
 return cubic((lo+hi)/2,b,d)
}
const characters={
 Original:[1,1,0,1,1,1,0,1],
 Torque:[.25,1.55,.22,1.06,1.09,1,.20,1.16],
 Elastic:[.88,1.69,.115,.94,1.04,.72,.11,1.03],
 Flywheel:[.19,1.21,.29,.57,1.39,1.03,.07,.91]
}
function rate(a,time,speed){
 const [start,peak,rise,end]=a;
 if(!rise)return 1;
 const u=clamp(time/rise,0,1),build=u*u*(3-2*u);
 const fast=speed*speed/(speed*speed+4);
 return start*(1-build)+build*(end+(peak-end)*fast)
}
function simulate(character,origin=0,speed=10.5){let s={feel:[42,46,54],character},free=true,offset=origin,vel=speed,aim=0;function integrate(dt){
 const [mass,glide,snap]=s.feel,m=mass/100,g=glide/100,p=snap/100;
 const a=characters[s.character];
 const tau=(.11+.405*g+.078*m*g)*a[4],omega=(14+16*p)/(1+.62*m);
 if(!free){
 const x=offset-aim,b=vel+omega*x,fall=Math.exp(-omega*dt);
 offset=aim+(x+b*dt)*fall;vel=(vel-omega*b*dt)*fall;
 return
 }
 if(!snap){
 const loss=Math.exp(-dt/tau);
 offset+=vel*tau*(1-loss);vel*=loss;return
 }
 const frequency=a[7]*(6+11*p)/(1+.36*m)*Math.min(1,.5+.5*Math.sqrt(p/.23));
 const damping=Math.max(.54,(1.03-.36*m*m-.13*p)*a[5]);
 // Magnetic pull fades continuously as speed rises. Reduce braking between sleeves.
 const gate=.75+.94*p;
 while(dt>0){
 const h=Math.min(1/480,dt);dt-=h;
 const lead=vel*Math.min(tau*.86,Math.min(1.8,1.9*damping)/frequency),phase=(offset+lead)*TAU,cos=Math.cos(phase);
 const attraction=1/(1+(vel/gate)**4);
 const error=1.76*Math.atan2(Math.sin(phase),.76+cos)/TAU-lead;
 const drag=1/tau+attraction*(2*damping*frequency*(.91+.09*cos)-1/tau);
 const bias=Math.tanh(error*vel*9);
 const force=-frequency*frequency*error*attraction*(1+a[6]*bias);
 const prev=vel;
 vel+=(force-drag*vel)*h;
 offset+=h*(vel+prev)*.5
 }
}

let v=[0],dt=1/240;for(let i=0;i<624;i++){
 const factor=rate(characters[character],dt*(i+.5),Math.abs(vel))
 integrate(dt*factor);v.push(offset)
}return v}
