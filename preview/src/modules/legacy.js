export const masterId='american-fable-take-6b'
export const recordedFrames=Math.ceil(11179736*24/48000)
export function legacyTest(x){
 if(x.template||[masterId,'demo','starter','american-fable-02-210'].includes(x.id)||x.id.startsWith('edition-'))return false
 const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/\.(wav|mp3|flac|aiff?|m4a|avs)$/,'').replace(/[^a-z0-9]+/g,' ').trim()
 const name=norm(x.name||x.source)
 if(/^(?:02 |2 )?high scalers$/.test(name))return true
 if(/^(?:american fable|the open road) (?:demo|rehearsal|untimed|test)(?: (?:copy )?\d+| copy)?$/.test(name))return true
 if(name==='american fable')return [1056,5040].includes(x.frames)||x.hasAudio===false||/^(02 high scalers|american fable untimed|the open road|road test)$/.test(norm(x.source))
 return name==='the open road'&&x.frames===1056
}
