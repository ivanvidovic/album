// The panel and the offline handbook use this same catalog.
// [section, title, search phrases, inspector, anchor, steps, check]
const entries=[
['Projects','Add a Song','add music audio track import recording new song mp3 wav start project', 'projects','projectMenu',[
 'Open the folder in the top bar. Save the current project first if you want to keep a separate backup.',
 'In Project Library choose Import → Song. Pick the recording and follow the import prompts.',
 'Check the title and duration, then play a few seconds before adding timed lyrics.'
],'You can also drag an audio file into Studio.'],
['Projects','Import a Cover','artwork load image picture jpeg png album art photo change background','projects','projectMenu',[
 'Open Project Library → Import → Cover.',
 'Choose a PNG, JPEG or WebP image. Check the composition in Compare.',
 'Use Restore Artwork in the Import menu to return to the original artwork.'
],'A flat image does not contain separate collage pieces. Per Piece is available only for compatible artwork.'],
['Typography','Change or Import a Font','change typeface choose font install ttf otf woff','type','fontShelf',[
 'Open Type and select a lyric to use as your sample.',
 'Scroll the Typefaces list. Select a font to see the current line in the new face.',
 'For a local font, click the plus beside Typefaces and choose a TTF, OTF, WOFF or WOFF2 file.'
],'Check the longest line again after changing the font. Each face has different letter widths.'],
['Timeline','Change the Timeline Waveform','audio waveform style sound bars rms spectrogram bands','looks','waveCycle',[
 'Find the waveform style button in the timeline toolbar.',
 'Click to cycle styles or hold the button to see the available choices.',
 'Try Peak for a quick reading of the peaks or Spectrogram for frequency detail.'
],'Shift-click steps backward. This changes how you read the audio track.'],
['Projects','Start From an Example','example demo night bloom copy design starting point first time','projects','projectMenu',[
 'Open Project Library and choose Examples.',
 'Open a design you like and choose Duplicate in Project Library.',
 'Give the copy a name. Save an .avs when you want a portable backup.'
],'Choose Projects to find your own copies.'],
['Lyrics','Fill Only the Current Word','outlined keep completed words outlined lyrics with only the current word filled karaoke sung outline finished words dark previous hollow active','type','ink-highlightMode',[
 'In Compose → Type, keep your existing Arc, Stroke and Lyric Motion settings. For a complete stationary line, choose Hold.',
 'Under Word Highlight, choose Fill. Set Fill Behavior to Active.',
 'Match Active Color to Stroke Color. Set Intensity to 100%.',
 'Play a timed lyric. Each word returns to its outline as the next word fills.'
],'If earlier words stay dark, check that Active is selected. Words and Press reveal text progressively. Use Hold to see the whole line.'],
['Lyrics','Keep Finished Words Filled','completed previous words stay solid cream dark change color','type','ink-typeFill',[
 'In Type → Text Fill, set Fill Color to your final text color and Opacity to 100%.',
 'Under Word Highlight, select Fill → Word.',
 'Use the same Active Color and set Intensity to 100%.'
],'Future words stay outlined. A different Text Fill color changes the words already sung.'],
['Lyrics','Fill Words Gradually','sweep lyrics progressive left to right paint ink letter karaoke','type','ink-fillMethod',[
 'Select a timed line and open Type → Word Highlight.',
 'Choose Fill, then Sweep under Fill Behavior.',
 'Set Active Color and play the line. Try Letter for stepped fills or Ink for a textured edge.'
],'The fill follows word timing. Edit the word times in Lyrics if the vocal moves ahead.'],
['Typography','Outline Text','font stroke thickness border inner outer alignment center','type','ink-keyInk',[
 'Open Type → Stroke. Set Stroke Color and start with Width at 2 px.',
 'Choose Inside, Center or Outside under Alignment. Try Round corners for tight curves.',
 'For plain hollow letters choose None under Word Highlight, then lower Text Fill opacity to 0%.'
],'Keep Stroke opacity above zero. Restore Text Fill opacity before using the Fill highlight.'],
['Typography','Fit Lyrics to a Cover','type too wide spilling off screen fixed font smaller fit long lines cover bounds size','type','ink-fitMode',[
 'In Type, choose Hold for fixed lyrics.',
 'Under Fitting, choose Cover. Start with Max Width at 90%.',
 'Check the longest line. Reduce Max Width or increase Padding to move the edges inward.'
],'Use Section under Size Limit to keep a steadier scale across lines.'],
['Typography','Wrap Text Around an Object','circle sun curved text lyrics arc radius object','type','typePlace',[
 'In Compose → Type, choose Arc.',
 'Under Fitting choose Object and pick an available target. For the collage sun, choose Sun.',
 'Adjust Max Width, then Baseline to move the lettering away from the edge.'
],'Available geometry depends on the artwork. Check the result in both output shapes.'],
['Typography','Emphasize One Word','individual word style color bigger weight emphasis','type','ink-highlightMode',[
 'Select a timed line, then open Type → Word Emphasis.',
 'Select the word in the list. Choose its color and adjust its size or weight.',
 'Click Apply and play through the line. Reset removes that word’s override.'
],'Try 115% for a small size increase. The recording and lyric timing stay intact.'],
['Typography','Reveal Artwork Through a Word','negative space knockout cut out letters','type','ink-highlightMode',[
 'Choose Knockout in Type → Word Highlight.',
 'In Knockout choose Background and adjust Padding.',
 'Check a word with punctuation at the edge of the arc.'
],'The letters show the image beneath the backing shape.'],
['Lyrics','Add and Align Lyrics','import paste sync song vocal audio recording sheet timestamps','lyrics','paste',[
 'Load the recording. In Compose → Lyrics paste one phrase per line.',
 'Place section headings such as [Chorus] on separate lines and click Update.',
 'Choose Align. When analysis finishes, review flagged lines against the recording.'
],'Check the recording and lyric sheet before aligning. Save a copy before replacing manual timing.'],
['Lyrics','Correct a Word’s Timing','fix sync early late line timing out of sync edit words review line','lyrics','lyricHead',[
 'Open Lyrics and use the pencil beside the line.',
 'Check Start and End. Open Word Timing to adjust individual words.',
 'Use Loop Line to listen, then Confirm.'
],'Motion speed changes the animation. Change timing here to match the vocal.'],
['Lyrics','Change Lyric Pacing','flow speed marquee slow fast words pacing normalize','type','letterFlow',[
 'Select a line and choose a Lyric Motion style in Type.',
 'Turn on Normalize and open Lyric Flow.',
 'Start with Adaptive. Try Relaxed for gentler motion or Precise for closer tracking.'
],'Compare the active lyric in the preview. Changing flow keeps your lyric timestamps.'],
['Looks','Place a Look on a Lyric','time visual moment artwork lyric sync drop cue timeline','looks','pads',[
 'Find the lyric on the timeline and stop at its first word.',
 'Open Compose → Looks. Drag the desired thumbnail onto the Looks track.',
 'Align the placement guide with the lyric start and release. Play back from just before it.'
],'Clicking a thumbnail applies it. Dragging places it at a chosen time.'],
['Looks','Store a Custom Look','save a custom look store variation original generated artwork saved looks plus','looks','lookGroups',[
 'Stop on the arrangement you want to keep.',
 'Click the plus beside the album title and save the Look.',
 'Open Custom to reuse it. Drag it to the Looks track.'
],'Originals keeps the supplied designs. Generated lists variations made by Auto.'],
['Looks','Change a Visualizer’s Colors','waveform signal background paper accent oscilloscope audio response','looks','visualizers',[
 'Open Looks → Visualizers and choose a visualizer.',
 'Select Paper, Signal or Accent. Paste a hex code with or without # and choose Done.',
 'Play the song and adjust Audio Response.'
],'The reset beside the color row restores the original palette.'],
['Color','Sample and Reuse a Color','eyedropper pick hex copy paste rgb hsl recent swatches','type','ink-typeFill',[
 'Open a color swatch. Use the eyedropper to sample a color or enter a value in HEX, RGB or HSL.',
 'The copy icon copies the hex value. Paste 3 or 6 hex digits with or without #.',
 'Choose Done. Open another swatch and select the saved circle under Recent Colors.'
],'Escape cancels the change. In browsers without screen sampling, pick from a visible artwork canvas.'],
['Motion','Apply One Transition to Multiple Blocks','all transitions select all batch looks cuts many blocks same effect','motion','cutType',[
 'On the timeline, right-click a Look and choose Select all looks, or select a smaller group of Look blocks.',
 'In Compose → Motion, hover over a transition to preview it. Click to apply.',
 'Choose the placement and adjust Duration. Play across several cuts.'
],'The first Look has no incoming cut. Check the selected count before applying.'],
['Motion','Use Different Transitions in One Song','set duration single cut change individual transition mix brush burn stagger','motion','cutType',[
 'Select one Look after the opening shot. Its transition leads into that block.',
 'Hover to preview, then click the transition and set Duration.',
 'Select another block and choose a different effect.'
],'Set as Default is for new transitions. Select the actual cut to change an existing one.'],
['Motion','Place a Transition on the Beat','start at cut centered end alignment timing transition','motion','cutType',[
 'Move a Look boundary to the beat and select the incoming block.',
 'Choose Start at Cut to begin on the beat, Centered to straddle it or End at Cut to finish there.',
 'Adjust Duration and replay from just before the boundary.'
],'Changing duration leaves the Look boundary in place.'],
['Surface','Distress One Artwork Piece','individual distressed per piece independent texture wear mountain collage','surface','materials',[
 'On a layered collage choose Surface → Per Piece.',
 'Click the piece on the canvas and adjust its local Ink Wear, White Flecks or Paper.',
 'Select another piece to compare. Whole Artwork returns to the shared treatment.'
],'This selector appears only for artwork with separate editable texture regions.'],
['Surface','Create an Aged Screen Print','look screen printed distressed vintage paper aged print texture grain flecks ink screenprint','surface','textures',[
 'In Surface start with Master Amount at 65%.',
 'Try White Flecks 20%, Ink Wear 35%, Paper 30% and Film Grain 10%.',
 'Start each Scale at 100%. Try Print FPS at 8 for stepped texture changes.'
],'These are starting values. Lower Ink Wear if fine letters or small details become hard to read.'],
['Surface','Change the Size of a Texture','scale paper grain flecks amount bigger intensity strength','surface','textures',[
 'Choose a texture tile to focus its Amount slider.',
 'Adjust Amount to control how visible it is. Under Scale adjust the matching material to change its size.',
 'Use Master Amount for the overall result.'
],'You can use several textures together. Choosing a tile does not disable the others.'],
['Records','Customize a Vinyl Label','record center sticker custom image import label colors','records','recordsOpen',[
 'Open Records and use the settings button.',
 'Under Record Label, choose a design or use Import for a custom label.',
 'Use the color circles to adjust the built-in design. Check the label on the current record.'
],'Save your project to carry the design with it.'],
['Records','Change Browsing and Record Flips','collection grid rail slide sleeve gatefold torque browse motion','records','recordsOpen',[
 'Open Records → Settings. Choose Grid or another layout under Collection.',
 'Choose Browse Motion to change how records move while browsing.',
 'Under Record Flips choose an effect. Use the preview arrows to compare directions.'
],'Record Flips affect the collection. The song’s Look transitions are edited under Motion.'],
['Timeline','Move or Copy a Look','drag duplicate timeline block alt copy reposition','looks','events',[
 'Select an unlocked block in the Looks track.',
 'Drag its center to move it. Hold Alt or Option while dragging to make a copy.',
 'Release at the desired guide and play across the edit.'
],'Drag the body of the block to avoid trimming its edge.'],
['Timeline','Match Artwork to a Chorus','song map link section repeat chorus change artwork','map','mapSong',[
 'Mark the chorus in Sections or put [Chorus] in the lyric sheet before its first line and choose Update.',
 'Open Song Map. Find the chorus and use the button beside it to choose artwork.',
 'Check the section boundaries against the song.'
],'A linked Look follows the section as its timing changes.'],
['Outputs','Adjust One Format Independently','unlink chain format independent output different vertical landscape compare','outputs','outputs',[
 'Open Outputs and select the format. Use Compare to see it beside YouTube.',
 'In Compose use the chain next to the setting to unlink it for the selected format.',
 'Adjust the value and check the other format.'
],'Relinking restores the shared value. Check which format is active before you edit.'],
['Export','Export a YouTube Video','render landscape youtube video download widescreen','outputs','outputs',[
 'In Outputs select YouTube. Check its framing, lyric visibility and range.',
 'Check the YouTube tile for export and clear any unwanted output selections.',
 'Open Export, review the format and file name, then choose Export.'
],'Keep the tab open until the download finishes.'],
['Export','Make a Spotify Canvas Loop','portrait vertical canvas silent looping spotify short export','outputs','outputs',[
 'In Outputs select Canvas. Choose a start and a length of 3 to 8 seconds.',
 'Preview the loop and compare the last frame with the first.',
 'Check the corner of the Canvas tile, open Export and review the queue.'
],'Spotify Canvas is silent. Remove other checked formats if you only want the loop.'],
['Projects','Open a Saved Project','import avs reopen project file load backup','projects','projectMenu',[
 'Click the folder in the top bar to open Project Library.',
 'Choose Open and select your .avs file.',
 'Check the title and first Look before starting playback.'
],'Extract a zipped backup before choosing the .avs inside it.'],
['Projects','Save or Duplicate a Project','save as portable backup avs local copy duplicate version','projects','projectMenu',[
 'Open Project Library. Use Duplicate for a separate working copy.',
 'Name the copy and confirm. Choose Save to download an .avs.',
 'Keep the downloaded file somewhere safe before clearing browser storage.'
],'Local autosaves and versions belong to this browser. Use a downloaded copy outside a private session.'],
['Projects','Restore a Project or Version','deleted trash recover history restore old previous','projects','projectMenu',[
 'Open Project Library. To recover a deleted project, open Trash, select it and choose Restore.',
 'For an earlier edit, open the project and choose Versions.',
 'Open the desired saved version as a separate copy and check it before saving.'
],'If local storage was cleared, use Open to load your last downloaded .avs.']
]
export const recipes=entries.map(([section,title,tags,panel,anchor,steps,tip])=>({section,title,tags,panel,anchor,steps,tip}))
const tokens=q=>[...new Set(q.toLowerCase().match(/[a-z0-9]+/g)||[])].filter(w=>!['how','do','can','the','with','to','my','a','is','i','and','for','an','of','it','in','on','get','make'].includes(w))
export function findRecipes(query){
 const keys=tokens(query)
 return recipes.map(r=>{
  const title=(r.section+' '+r.title).toLowerCase(),index=title+' '+r.tags,body=r.steps.join(' ').toLowerCase()
  let hits=0,score=0
  const phrase=keys.join(' ')
  if(phrase&&r.title.toLowerCase().startsWith(phrase))score+=6
  if(keys.length>1&&index.includes(phrase))score+=10
  for(const k of keys){
   const weight=title.includes(k)?5:index.includes(k)?3:body.includes(k)?1:0
   if(weight){hits++;score+=weight}
  }
  return [r,hits>=Math.ceil(keys.length*.6)?score:0]
 }).filter(([,score])=>!keys.length||score).sort((a,b)=>b[1]-a[1]).map(([r])=>r)
}
export function example(r){
 const kind=r.title.startsWith('Fill Only')?'active':r.title.startsWith('Keep Finished')?'word':r.title.startsWith('Fill Words')?'sweep':r.title==='Outline Text'?'outline':''
 if(!kind)return ''
 const prior=['word','sweep'].includes(kind)
 return '<div class="example21 '+kind+'" role="img" aria-label="'+(kind==='outline'?'All words outlined':(prior?'First word filled, ':'First word outlined, ')+(kind==='sweep'?'middle word partly filled':'middle word filled')+', final word outlined')+'"><span>FIRST</span> <span>NOW</span> <span>NEXT</span></div>'
}
