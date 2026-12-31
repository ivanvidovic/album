export const driveDefaults={pace:136,interval:100,paint:100,scatter:65,markWidth:85,taper:20,carX:0,carY:0,carSize:100,skyOffset:0,evolution:100,skySeed:0,ride:22,roll:18,drift:24,odometer:0,phase:0};
export const driveRows={
 road:[['pace','Speed',0,260,1,'%'],['interval','Spacing',65,155,1,'%'],['paint','Length',50,150,1,'%'],['markWidth','Width',25,200,1,'%'],['taper','Taper',-50,100,1,''],['scatter','Variation',0,100,1,'%']],
 car:[['ride','Suspension',0,100,1,'%'],['roll','Roll',0,100,1,'%'],['drift','Drift',0,100,1,'%'],['carX','Across',-350,350,1,' px'],['carY','Height',-140,65,1,' px'],['carSize','Scale',40,170,1,'%']],
 sky:[['sky','Wind',-18,18,.1,''],['skyOffset','Offset',0,100,.1,'%'],['evolution','Evolution',0,160,1,'%']]
};
export function miles(t,s){return t*(s.motion??100)*s.pace*.0001+(s.odometer||0)}
export function setDrive(s,key,x,t){
 const m=miles(t,s);
 if(key==='interval')s.phase=(s.phase||0)+(m+2.9)*(100/s.interval-100/x);
 s[key]=x;
 if(key==='motion'||key==='pace')s.odometer=(s.odometer||0)+m-miles(t,s);
}
