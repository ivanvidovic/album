import {studioImage} from '../../src/engine/image.js'
import {photoLayers} from '../../src/modules/fills.js'
import {barePaper,imprintBrand,title} from './brand.js';
import {createDrive} from './drive.js';
import {positions,windowPath} from './plates.js';
import {wrapSky,cloudPress} from '../../src/engine/sky.js';
import {canvas,filmTile,mod,imageId,imageKey} from '../../src/engine/scene.js';
import {faces} from '../../assets/fonts/library.js';
import {album} from './project.js';

import {exposure,cpuSurface} from '../../src/engine/surface.js';
const names=[...Object.keys(positions).filter(k=>k!=='print'&&k!=='stripes'),'roadPaint','stock','press'];
const baseURI=new URL('./art/',import.meta.url);
export async function loadArtwork(){
  const art={};let at=0;
  await Promise.all(Array.from({length:5},async()=>{
    while(at<names.length){
      const key=names[at++];
      art[key]=await studioImage(new URL(key+'.png',baseURI));
    }
  }));
  art.paper=barePaper(art.paper);art.paper.fableTitle=title;art.imprintBrand=imprintBrand;art.createDrive=createDrive;
  return art;
}
function mount(ctx,art,key,x=0,y=0){
  const pos=positions[key];
  ctx.drawImage(art[key],pos[0]+x,pos[1]+y);
}
function mountain(ctx,art,v,patches){
  for(let i=v.length-1;i>=0;i--){
   const name='m'+v[i]+'-'+i;
   if(patches?.[i])ctx.drawImage(patches[i],...positions[name],art[name].width,art[name].height);
   else mount(ctx,art,name)
  }
}
export function createScene(art){

  const sky=wrapSky(art.panorama),clip=new Path2D();
  for(let i=0;i<windowPath.length;i++)clip[i?'lineTo':'moveTo'](...windowPath[i]);
  clip.closePath();
  const grain=filmTile(8321),matte=canvas(1040,448),original=canvas(1040,448),hit=[];

  let last='',lastSlot=-1,shown=Array(6).fill(0);
  // Resolve each overlapping edge to the top visible piece. Never mix the ID
  // colors, which would assign pixels on a seam to unrelated photographs.
  const masks=new Map();
  function layerMask(i,n=shown[i]){
    const key='m'+imageId(album.panelIds,i,n)+'-'+i;
    if(!masks.has(key)){
      const img=art[key],v=canvas(img.width,img.height),q=v.getContext('2d');
      q.drawImage(img,0,0);
      const p=q.getImageData(0,0,v.width,v.height).data,alpha=new Uint8Array(p.length/4);
      for(let j=0;j<alpha.length;j++)alpha[j]=p[j*4+3];
      masks.set(key,{v,xy:positions[key],a:alpha,pixels:new Uint32Array(p.buffer)});
    }
    return masks.get(key);
  }
  const zones=canvas(1920,1080),zone=zones.getContext('2d',{alpha:false});
  const ids=zones.ids=new Uint8Array(1920*1080),map=zone.createImageData(1040,448);
  
  let zoneKey='';
  function mapFor(v,device){
    const k=imageKey(v,album.panelIds);
    if(k===zoneKey)return zones;
    zoneKey=k;
    const a=map.data;
    for(let j=0;j<a.length;j+=4){a[j]=0;a[j+3]=255}
    for(let i=5;i>=0;i--){
      const {v:img,xy:[x,y],a:alpha}=layerMask(i,v[i]);
      for(let row=0;row<img.height;row++){
        let t=((y-400+row)*1040+x-440)*4;
        for(let col=0,u=row*img.width;col<img.width;col++,t+=4)
          if(alpha[u+col]>127)a[t]=(i+1)*32;
      }
    }
    for(let y=0,j=0;y<448;y++){
      let idx=(400+y)*1920+440;
      for(let x=0;x<1040;x++,j+=4)ids[idx++]=a[j]>>5;
    }
    zone.putImageData(map,440,400);
    if(device)device.changed(zones);
    return zones;
  }
  function region(x,y){
    for(let i=0;i<6;i++){
      const {v,xy,a}=layerMask(i),u=Math.floor(x-xy[0]),t=Math.floor(y-xy[1]);
      if(u>=0&&u<v.width&&t>=0&&t<v.height&&a[t*v.width+u]>127)return i;
    }
    return -1;
  }
  function thumb(c,values) {
    const q=c.getContext('2d');
    q.save();q.clearRect(0,0,c.width,c.height);
    const scale=Math.min(c.width/1050,c.height/454);
    q.translate(c.width/2,c.height/2);q.scale(scale,scale);q.translate(-960,-625);
    mountain(q,art,values);q.restore();
  }
  function highlight(i){
    const key=i+":"+shown[i];if(key===lastSlot)return matte;
    lastSlot=key;
    const q=matte.getContext('2d');q.clearRect(0,0,matte.width,matte.height);
    if(i<0)return matte;
    const {v,xy}=layerMask(i),x=xy[0]-440,y=xy[1]-400;
    for(let j=0;j<16;j++)q.drawImage(v,x+3*Math.cos(j*Math.PI/8),y+3*Math.sin(j*Math.PI/8));
    q.globalCompositeOperation='source-in';q.fillStyle='white';q.fillRect(0,0,1040,448);
    q.globalCompositeOperation='destination-out';q.drawImage(v,x,y);
    q.globalCompositeOperation='source-over';return matte;
  }
  function cropPanel(canvas,i,n){
    const img=art['m'+n+'-'+i],w=canvas.width,h=canvas.height;
    const q=canvas.getContext('2d');q.clearRect(0,0,w,h);
    const sw=Math.min(img.width,img.height*w/h);
    q.drawImage(img,(img.width-sw)*.5,0,sw,img.height,0,0,w,h);
  }
  const marks=new Map();
  for(let key of ['car','road']){
    const img=art[key],c=canvas(img.width,img.height),g=c.getContext('2d');
    g.drawImage(img,0,0);marks.set(key,{w:img.width,h:img.height,d:g.getImageData(0,0,img.width,img.height).data});
  }
  function actor(x,y,s={}){
    for(let [key,tx,ty,sc] of [['car',960,805,2],['road',452,815,1]]){
      const {w,h,d}=marks.get(key),size=(s.carSize||100)/100,
      xx=key==='car'?(x-1090-(s.carX||0))/size+1090:x,yy=key==='car'?(y-966-(s.carY||0))/size+966:y,
      ix=Math.floor((xx-tx)*sc),iy=Math.floor((yy-ty)*sc);
      if(ix>=0&&iy>=0&&ix<w&&iy<h&&d[(iy*w+ix)*4+3]>70)return key;
    }
    return region(x,y);
  }
  return {photos:photoLayers(art,masks),panelIds:album.panelIds,art,sky,banks:cloudPress(art.panorama,sky),clip,grain,mapFor,mount:(ctx,n)=>mount(ctx,art,n),plate:layerMask,mountains:(ctx,v,patches)=>mountain(ctx,art,v,patches),show:v=>{shown=v},thumb,region,highlight,cropPanel,actor};

}
