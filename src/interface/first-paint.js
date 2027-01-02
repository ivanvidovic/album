// This small entry and the editor share one module registry. The chrome can
// finish while the browser is still fetching the editor and artwork fonts.
import {initFacesForUI} from '../../assets/fonts/library.js'
import {initIcons} from './icons.js'

const root=document.documentElement
const uiFaces=initFacesForUI()
let shortcuts
export function connectShortcuts(keys){shortcuts=keys}
export function enableProjectControls(enabled){
 for(const el of document.querySelectorAll('main>aside,#deck,#stage>:not(#startStudio),#collect,#undo,#redo,#recordsOpen,#mapSong,#exportOpen,#information,#sideToggle'))el.inert=!enabled
}

enableProjectControls(false)
if(root.dataset.theme==='light')document.getElementById('theme').dataset.icon='moon'
initIcons(el=>shortcuts?.hint(el))
const output=document.querySelector('.bar .outputCommands')
const bar=output.closest('.bar')
const align=()=>bar.style.setProperty('--out-width',output.offsetWidth+'px')
new ResizeObserver(align).observe(output)
// Let the browser finish matching the actual page text before measuring
// the toolbar. This does not wait for album media or optional design faces.
uiFaces.then(()=>document.fonts.ready).then(()=>{
 align()
 root.removeAttribute('data-typesetting')
})
