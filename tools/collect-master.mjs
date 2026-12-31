// Generate a clean take 6b without opening or touching a user's browser library.
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {strToU8,zipSync} from '../lib/zip.js'
import {album} from '../albums/american-fable/project.js'
import {master,recordedFrames} from '../albums/american-fable/master.js'
import {baseline} from '../src/modules/sequence.js'
import {prepare} from '../src/modules/outputs.js'
const song=await readFile(new URL('../albums/american-fable/master.wav',import.meta.url))
if(createHash('sha256').update(song).digest('hex')!=='8203502663ab486e55d0f0b41ac5248b9645c54e8bee4db644b6b3b527e6d1f9')throw Error('The timing map requires take 6b.')
const state=master({settings:structuredClone(album.settings),range:null,markers:[],savedLooks:[],recipe:structuredClone(baseline)})
prepare(state,recordedFrames)
const project={version:1,surfaceRevision:2,album:album.id,state,rate:24,frames:recordedFrames,files:{song:{name:'American Fable.wav',type:'audio/wav',modified:0}}}
await writeFile(process.argv[2]||'American-Fable.avs',zipSync({'project.json':strToU8(JSON.stringify(project)),song},{level:0}),{flag:'wx'})
