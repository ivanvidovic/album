import {visuals} from '../extensions/index.js';

// Style numbers survive reorderings. 0..999 belong to Studio.
export function makeVisualRegistry(list){
 const byId=new Map();
 for(const style of list){
  const {id,name,draw}=style;
  if(!Number.isSafeInteger(id)||id<1000||byId.has(id)||typeof name!=='string'||!name.trim()||typeof draw!=='function')
   throw new TypeError('Invalid or repeated visualizer '+id);
  byId.set(id,Object.freeze({id,name,draw}))
 }
 return Object.freeze({
  entries:[...byId.values()].map(({id,name})=>({id,name})),
  get:id=>byId.get(id)
 })
}
export const visualRegistry=makeVisualRegistry(visuals);

// A provider returns an image, never code or a project edit. The host (a
// separate local process for a paid service) owns the budget and secrets.
// Quoting and generating are separate. Generating is opt-in per quote.
export function createArtSession(adapter,{limitCents=0}={}){
 if(!Number.isSafeInteger(limitCents)||limitCents<0||typeof adapter?.quote!=='function'||typeof adapter.generate!=='function')
  throw new TypeError('Expected an adapter and a nonnegative USD budget in cents');
 let remaining=limitCents;
 return Object.freeze({
  remaining:()=>remaining,
  async quote({prompt,width,height},signal){
   if(typeof prompt!=='string'||!prompt.trim()||prompt.length>8000||
      ![width,height].every(n=>Number.isInteger(n)&&n>=1&&n<=8192)||width*height>35389440)
    throw new TypeError('Check the prompt and image dimensions');
   const request=Object.freeze({prompt,width,height});
   signal?.throwIfAborted();
   const cents=await adapter.quote(request,signal);
   if(!Number.isSafeInteger(cents)||cents<0||cents>remaining)throw new Error('Quote exceeds budget or is invalid');
   let used=false;
   return Object.freeze({request,cents,async generate({approved=false,signal}={}){
    signal?.throwIfAborted();
    if(used||approved!==true||cents>remaining)throw new Error('Approval, unused quote and available budget required');
    used=true;remaining-=cents; // Reserve before awaiting, including ambiguous provider failures.
    const blob=await adapter.generate(request,{maxCents:cents,signal});
    if(!(blob instanceof Blob)||!['image/png','image/webp','image/jpeg'].includes(blob.type)||!blob.size||blob.size>67108864)
     throw new Error('Expected a PNG, JPEG or WebP up to 64 MiB');
    return blob
   }})
  }
 })
}
