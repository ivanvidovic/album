// Canonical image index per slot, derived from matching the source PNGs.
export const panelIds=[[0,0,2,3,4],[0,1,2,3,4],[0,0,2,3,4],[0,1,2,3,4],[0,0,2,3,4],[0,1,2,3,4]];
import {driveDefaults,driveRows} from './drive-controls.js';
export const album={
  id:'american-fable',title:'American Fable',artist:'Dustin Kensrue',
  size:[1920,1080],fps:24,panelIds,
  // Circle fitted to the exposed edge of the cut-paper sun in artboard units.
  // Leave the original baseline at y=120. The hills begin around y=414.
  typeArc:{x:962,y:471.5,radius:332,clearance:19.5,floor:414},
  audio:new URL('../../assets/audio/road-test.mp3',import.meta.url),
  demoTitle:'The Open Road',
  // The engine stores vectors of layer values. This scene maps them to paper masks.
  slots:['Upper left','Middle left','Lower left','Upper right','Middle right','Lower right'],
  choices:5,
  looks:['Cover','Cliffs','Motel','Butterfly','Poppies','Wing + Hand'].map((name,i)=>({
    name,values:i===5?[1,3,1,1,1,3]:Array(6).fill(i)
  })),
  order:[1,4,3,2,0,5],
  settings:{motion:100,wiggle:25/3,wiggleHz:10,texture:65,sky:5,...driveDefaults,independent:true,grain:10,flecks:44,fiber:18,print:12,fleckSize:100,paperSize:100,inkSize:100,grainSize:100,printFps:8,caption:true,normalizeLyrics:true,lyricMotion:'crawl',lyricSpeed:100,marqueeSpeed:140,marqueeGap:1.3,lyricGap:132,hop:100,ball:100,text:'The open road',face:0,size:56,spacing:2,lift:0,pattern:1,place:'arc',axes:{},signal:0,gain:100,lightInk:false,lyricMode:true,seconds:8,canvasStart:0,wideZoom:100,wideX:0,wideY:0,tallZoom:100,tallX:0,tallY:0},
  scales:[['fleckSize','Flecks',40,180,1,'%'],['inkSize','Ink Wear',40,180,1,'%'],['paperSize','Paper',40,180,1,'%'],['grainSize','Grain',40,180,1,'%']],
  controls:[
    ['motion','Scene Speed',0,200,1,'%'],['texture','Texture',0,150,1,'%'],
    ['sky','Sky Wind',-18,18,.1,''],['wiggle','Wiggle',0,100,1,'%'],...driveRows.road,...driveRows.car,
    ['flecks','White Flecks',0,100,1,'%'],['print','Ink Wear',0,100,1,'%'],['fiber','Paper',0,100,1,'%'],['grain','Film Grain',0,100,1,'%']
  ],
  // Hand-placed test cues. A new song always starts with a single cover cue.
  initial(demo) {
    const list=demo?[[0,0],[120,1],[237,5],[354,3],[470,2],[587,1],[702,4],[819,5],[942,0]]:[[0,0]];
    return list.map(([frame,i],k)=>({frame,values:this.looks[i].values.slice(),cut:k?'step':'cut',placement:'center',span:32,seed:frame}));
  }
};
