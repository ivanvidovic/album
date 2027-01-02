import {analyze} from './analysis.js'
self.onmessage=async({data:{channels,sampleRate,duration}})=>{
 try{
  const features=await analyze({numberOfChannels:channels.length,getChannelData:i=>channels[i],sampleRate,duration})
  const {xy,bands,levels}=features
  self.postMessage(features,[xy.buffer,bands.buffer,levels.buffer])
 }catch{self.postMessage({})}
}
