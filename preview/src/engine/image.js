// One failed plate must not require restarting the editor. Preserve the
// decoded layers and retry only the failed static asset on GitHub Pages.
export async function studioImage(url){
 const decode=async src=>{
  const image=new Image()
  image.src=src.href
  await image.decode()
  return image
 }
 try{return await decode(url)}
 catch(error){
  if(!location.hostname.endsWith('.github.io')||url.origin!==location.origin||
     !['EncodingError','NetworkError','AbortError'].includes(error.name))throw error
  await new Promise(resolve=>setTimeout(resolve,320))
  const retry=new URL(url)
  retry.searchParams.set('retry','1')
  return decode(retry)
 }
}
