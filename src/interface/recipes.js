// The panel and the offline handbook use this same catalog.
// [section, title, search phrases, inspector, anchor, steps, check]
const entries=[
['Projects','Add a Song','add music audio track import recording new song mp3 wav start project', 'projects','projectMenu',[
 'Choose Open File, or open the folder in the top bar if you are already editing.',
 'Select audio for a new project, or open a collected AVS or ZIP project.',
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
['Projects','Start From an Example','example demo copy design starting point first time explore examples album artwork welcome','projects','projectMenu',[
 'Open Project Library and choose Examples.',
 'Open a design you like and choose Duplicate in Project Library.',
 'Give the copy a name. Save an .avs when you want a portable backup.'
],'Use How it’s made to learn the technique or start a separate project with your own song.'],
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
 'Select Paper, Signal or Accent. Paste a hex code with or without # and click outside the picker.',
 'Play the song and adjust Audio Response.'
],'The reset beside the color row restores the original palette.'],
['Color','Sample and Reuse a Color','eyedropper pick hex copy paste rgb hsl recent swatches','type','ink-typeFill',[
 'Open a color swatch. Use the eyedropper to sample a color or enter a value in HEX, RGB or HSL.',
 'The copy icon copies the hex value. Paste 3 or 6 hex digits with or without #.',
 'Click outside to keep it. Open another swatch and select the saved circle under Recent Colors.'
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
 'Use the color fields to adjust the built-in design. Check the label on the current record.'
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
],'If local storage was cleared, use Open to load your last downloaded .avs.'],
["Lyrics", "Turn Lyrics Back On in Studio", "turn lyrics back on after player off missing disappeared hidden hide show restore eye invisible enable disable can't see bring back", "type", "typeEye", ["Find Lyrics on the left of the timeline. Click the crossed-out eye beside it.", "Or open Compose → Type and click the eye near the top. Both buttons control the same layer as Player.", "Move the playhead into a timed line. In Records Player, press L to show or hide it again."], "If the timeline eye is disabled, check that Lyrics contains timed lines and choose Motion or Fixed in Type. In Studio, L toggles looping."],
["Lyrics", "Restore the Default Lyric Look", "reset default fixed cream white active word e2dabd thin outlines no black words darkened", "type", "restoreLyrics", ["Select a timed line and open Compose → Type.", "Choose Reset Lyric Style. This sets Hold with Fill → Active and matches the stroke and active color to #E2DABD.", "Play the line and check the words before and after the vocal. Both should be outlines."], "This keeps your lyric text and timing. Undo to restore the previous style."],
["Lyrics", "Switch Between Fixed and Moving Lyrics", "only title static text no song words source", "type", "typeSource", ["Open Compose → Type. Check the source at the top.", "Choose Fixed to hold the current line in place. Choose Motion to return to a moving treatment.", "Enable the eye and move the playhead inside the line you want to inspect."], "Both choices use your timed sheet. Older projects can also have a standalone title."],
["Lyrics", "Choose How Lines Move", "lyric motion hold fixed scroll marquee crawl ball bouncing karaoke press words step", "type", "letterFlow", ["Open Type and seek to a line with several words.", "Use Hold for a fixed line, Scroll for rolling lines or Marquee for continuous travel.", "Choose Words for successive words, Ball for a bouncing marker or Press for a fitted print effect. Play the sample."], "Motion and Word Highlight can be changed separately. Try Hold with Fill to focus on a single word."],
["Lyrics", "Hide Words Behind the Sun", "american fable arc reveal occlusion disappear show hide mask", "type", "typePlace", ["Choose a composition with a sun and select Arc in Type.", "Try Hold, Words, Press, Ball or Marquee over a timed line.", "Use the eye while the line is visible to see it tuck behind the sun. Click again to bring it back."], "Flat layouts and scrolling rows use a clean cut. Visibility leaves the words and their timing intact."],
["Lyrics", "Keep Fast Phrases Readable", "adaptive precise anticipation steady relaxed hold recover flow normalized speed timing", "type", "openFlow47", ["Choose a dense phrase in Lyrics. In Type, enable Normalize and open Lyric Flow.", "Start with Adaptive. Compare Precise for close word following or Steady for smoother travel.", "Try Anticipation before a fast entrance or Hold & Recover across a pause. Compare the preceding and following lines."], "Use timing controls in Lyrics to correct a missed beat. Flow adjusts the movement within the existing timing."],
["Lyrics", "Check a Short Reading Warning", "review orange amber dot fast lyric short duration split confirm", "lyrics", "review", ["Choose Review in Lyrics and select the flagged line.", "Loop it and listen to the first and last word. Correct the start or end only if it misses the vocal.", "Confirm the line if the timing is intentional. Split at a natural vocal pause if needed."], "A fast line can be correct. Avoid stretching it into the next phrase."],
["Lyrics", "Replace a Lyric Sheet Safely", "paste update import lrc edit words lost text", "lyrics", "paste", ["Save a copy before replacing a timed sheet.", "Open Lyrics and compare the pasted lines with the current sheet before choosing Update.", "Check the opening, a chorus and the final line against the recording."], "If only one word is wrong, edit its line directly to preserve the surrounding timing."],
["Typography", "Choose a Word Highlight", "none color weight invert underline registration letterpress knockout active contrast", "type", "ink-highlightMode", ["In Type, choose Hold so adjacent words remain visible.", "Compare Color and Invert. Try Underline to keep the letter color steady, or Weight with a variable font.", "Use Registration for shifted print layers, Letterpress for an impression or Knockout to see the artwork within the letters."], "Choose None to inspect the base text and stroke on their own."],
["Typography", "Build a Layered Print Treatment", "offset printing paper registration distress overprint textured ink worn poster combine effects", "type", "ink-highlightMode", ["In Surface, add a little Paper and Ink Wear. Check a light patch and a shadow.", "In Type, use a sturdy face and select Registration under Word Highlight. Keep the offset small enough to read counters.", "In Motion, apply Print at a section change. Play from just before the cut and reduce texture if fine letters disappear."], "Keep one strong effect at the cut and let the vocal carry the quieter frames."],
["Typography", "Fit an Outlined Line Around the Sun", "arc curved circle custom baseline tracking fit object glow", "type", "typePlace", ["Choose Arc and use the sun as the fitting object where available.", "Set Hold and Fill → Active. Match the active and stroke colors, then adjust Baseline for a narrow strip of sky below the letters.", "Check the longest line. Reduce Tracking or Size if the endpoints crowd the horizon."], "Use the same line in Compare to check the landscape and portrait crops."],
["Typography", "Make One Word Heavier", "weight variable axis emphasis bold italic tracking", "type", "fontShelf", ["Choose a variable face with a weight axis in Type.", "For every sung word, use Word Highlight → Weight. For a single exception, choose the word in Word Emphasis.", "Raise its weight and replay the line at the smallest output size."], "If the face has a single weight, try Color or Underline instead."],
["Color", "Copy or Paste a Color", "hex rgb hsl clipboard eyedropper paste hash dismiss done cancel recent swatches picker", "type", "ink-typeFill", ["Click a color swatch and choose HEX, RGB or HSL.", "Copy with the icon beside the value, or paste E2DABD or #E2DABD into HEX.", "Click outside to keep the change. Escape cancels. Pick a recent circle to reuse a color."], "Use the eyedropper to sample the artwork when you want type to match the print."],
["Records", "Identify the Playing Record", "spinning vinyl rotating disc current paused orange dot now playing", "records", "recordsOpen", ["Start a track and open Browse.", "Look for the small spinning vinyl on its sleeve. Move the selection to another sleeve without starting it.", "Pause and resume. The disc stops and starts with playback."], "The disc follows playback independently of keyboard focus. Reduced motion keeps it still."],
["Records", "Skip to a Different Track", "next previous swipe clean cover change track restart incoming lyrics", "records", "recordsOpen", ["Open Player and use the previous or next arrow, or swipe the cover.", "Let the new cover settle. The first words follow that recording’s own timing.", "Use the lyric control or L in Player if the words are hidden."], "An instrumental opening can leave the cover clean for several seconds."],
["Records", "Show or Hide Lyrics in Player", "turn lyrics off player keyboard L captions toggle eye", "records", "recordsOpen", ["Open a record with timed lyrics in Player.", "Press L or use the lyric button. Press again to restore it.", "Return to Studio and check the eye on the Lyrics track."], "The setting belongs to the project. In Studio, use the eye because L controls looping."],
["Records", "Choose What Appears in Browse", "add remove album collection include in records library shelf records", "records", "recordsOpen", ["In Project Library, find the project you want to display.", "Use Include in Records on the project tile.", "Open Records → Browse and check the collection. Clear the same setting to take it off the shelf."], "Removing a project from the shelf keeps the project in the library."],
["Records", "Set Up Hands-Free Playback", "immerse after idle automatic orientation rotate fullscreen repeat one repeat all", "records", "recordsOpen", ["Open Records settings and set Immerse After for the delay you want.", "Choose Automatic Orientation if the device should follow rotation.", "In Player, cycle Repeat to pick one record, all records or off. Leave the controls idle to check immersion."], "Tap the artwork to return to the controls."],
["Timeline", "Loop a Passage", "loop range in out repeat section I O L", "looks", "events", ["Move to the beginning of the phrase in Studio and press I.", "Move to its end and press O. Use the loop menu to check the range.", "Press L to enable looping and Space to play. Turn looping off when finished."], "Leave a little room before a transition to see the outgoing Look."],
["Timeline", "Zoom In on a Selection", "fit timeline shortcuts shift 0 magnify zoom out", "looks", "events", ["Select the block you want to work on.", "Press Shift 0 to fit the selection. Use the zoom slider for finer framing.", "Press 0 to see the full timeline again."], "Timeline zoom leaves the output framing unchanged."],
["Timeline", "Move Edits Together or Keep Them Fixed", "snap S ripple pin linked clips magnet trim", "looks", "events", ["Enable Ripple to move following clips with an edit. Pin the first block that should stay put.", "Enable Snap for alignment or hold Alt while trimming to release the guides temporarily.", "Drag an edge and check the first pinned block and the ending."], "Undo if a neighboring section shifted unexpectedly."],
["Timeline", "Perform Look Changes Live", "record live take keyboard pads auto edit", "looks", "events", ["Choose Perform in the timeline toolbar and prepare the Looks you want to use.", "Start a take and choose a Look on each change as the track plays.", "Stop the take, return to Edit and trim any early or late changes."], "Save a copy before trying another arrangement."],
["Motion", "Compare Transition Styles", "cut stagger pixel tear torn paper ink spatter dry loaded roller print etch burn brush engraving film", "motion", "cutType", ["Select a Look block and open Motion.", "Hover over a transition to inspect its movement. Click to apply it to the selection.", "Use Cut for an instant switch, Tear or Stagger for layers, or Ink and Spatter for a spreading edge."], "Try Dry, Loaded or Roller for different brush coverage. Print, Etch, Pixel and Burn each have a different edge."],
["Motion", "Keep a Favorite Transition for New Edits", "set as default duration alignment centered start at cut end at cut randomize", "motion", "cutType", ["Choose a block and apply a transition in Motion.", "Set its duration and align the effect relative to the cut.", "Choose Set as Default. Add a new change and check its placement."], "Use a multi-selection to update existing blocks together."],
["Motion", "Balance Movement in a Landscape", "sky wind el camino car road mountain wiggle frequency amplitude scene speed", "motion", "movement", ["Choose a landscape Look and open Motion → Artwork Elements.", "Check Sky and Road separately, then adjust the car against the road. Keep the mountain amplitude low for a distant horizon.", "Play a wide shot and a close crop. Reduce Scene Speed if the whole composition feels rushed."], "Changing scene movement leaves the song and cue times alone."],
["Looks", "Layer a Visualizer Over Artwork", "collage contours oscilloscope vinyl grooves stereo halftone dot waterfall pulsar wireframe audio response", "looks", "visualizers", ["Play a passage with both quiet and loud sounds. Open Looks → Visualizers.", "Compare a line treatment with Halftone or Dot Waterfall. Set Paper, Signal and Accent to colors from the artwork.", "Raise Audio Response gradually. Check that quiet passages still show the cover."], "Use a subtle Surface treatment if the signal already contains fine detail."],
["Surface", "Change the Rhythm of Printed Texture", "print fps film grain white flecks ink wear paper flicker cadence", "surface", "textures", ["Open Surface and choose a texture to inspect.", "Set Amount for visibility and Scale for particle size. Keep Master low while comparing materials.", "Compare 6, 8, 12 and 24 under Print FPS during playback."], "Lower rates hold the texture longer. The recording and lyric timing stay unchanged."],
["Outputs", "Check a Portrait Crop Before Export", "canvas compare youtube aspect ratio vertical horizontal framing safe guides", "outputs", "outputs", ["Choose Compare above the artwork.", "Open Outputs and select the portrait format. Check its framing and guides.", "Play the widest lyric line and a transition before adding the output to the queue."], "Review the selected format’s own text visibility and crop."],
["Projects", "Move a Project to Another Computer", "share send transfer avs backup private window missing saved file", "projects", "projectMenu", ["Save a project file and keep the downloaded .avs.", "On the other computer open Studio and choose Open from Project Library. Select the downloaded file.", "Check artwork, audio and a timed line before editing."], "A link opens Studio. Local projects need their project file, especially in a private window."],
["Typography", "Set Stroke Opacity", "outline transparency fade opacity stroke thickness", "type", "outlineDials-keyAlpha", ["Choose Stroke Color and set Width above zero.", "Adjust Opacity under Stroke. Try 70% for a lighter outline.", "Play through a word change to check the edge."], "Text Fill has its own Opacity slider."],
["Typography", "Set Text Fill Opacity", "type opacity fill transparency translucent background", "type", "bodyDials-typeOpacity", ["In Text Fill, choose Fill Color.", "Adjust Opacity under Text Fill.", "Play a line against a light and a dark Look."], "If the active word still appears solid, check Word Highlight and its Intensity."],
["Typography", "Style Just One Word", "word emphasis individual word scale color weight size", "type", "emphasis23", ["Select a timed lyric on the timeline.", "In Word Emphasis, choose a word instead of All.", "Change its color, scale or weight and check the line again."], "The override belongs to the selected word."],
["Lyrics", "Match a Highlight to the Outline", "stroke active color same cream current word filled", "type", "ink-accentInk", ["Open Stroke Color. Use the copy icon beside HEX.", "Choose Fill under Word Highlight and Active under Fill Behavior.", "Paste the copied value into Active Color. Click outside to apply."], "Try #E2DABD for the American Fable cream."],
["Color", "Read a Full Color Field", "full color C inherited auto chip background contrast swatch hex", "type", "ink-typeFill", ["The whole field shows the current color. Click anywhere inside to edit.", "Inherited follows the source color. Choose Auto to restore that relationship.", "Click outside to keep the new color. Reopen the field to see its recent swatches."], "The lettering on the field adjusts for readability. It does not change your artwork."],
["Color", "Undo a Color Change", "cancel picker original previous restore recent history escape", "type", "ink-keyInk", ["Open a color field and try a new shade.", "Click the previous color to compare, or press Escape to cancel.", "Reopen the field and select a recent color to reuse it."], "After clicking outside, use Undo to reverse the committed change."],
["Controls", "Adjust a Slider With the Wheel", "increment scroll nudge steps step keyboard arrows shift drag", "type", "outlineDials-keyWidth", ["Hover over a slider and scroll up to increase or down to decrease.", "Hold Shift for larger steps. Focus the slider and press the arrow keys for exact edits.", "Move off the slider and scroll to reach other settings."], "Move off the slider to scroll the panel. Fractional controls retain precision where needed."],
["Guides", "Find a Setting by Name", "search show me focus highlight missing control navigation", "studio", "tourOpen", ["Open Show Me and search for a setting such as Stroke Opacity.", "Select a Control Reference result to reveal its location.", "Change the highlighted setting, or open Show Me again to search for another control."], "A brief highlight surrounds the control. Search for the section name to distinguish similar controls."],
["Surface", "Layer Print Texture and Active Lyrics", "combine layered looks distressed print texture outline tint fps", "type", "ink-highlightMode", ["Set Word Highlight to Fill.", "Choose Active to leave surrounding words outlined.", "In Surface, choose a subtle Surface Tint and reduce Master until the line stays readable.", "Try 8 Print FPS and compare it with 24 during playback."], "Print FPS affects texture cadence. Vocal timing stays unchanged."],
["Records", "Change the Record Label Colors", "vinyl paper accent ink customize label stock", "records", "labelColor0", ["In Record Settings, choose a built-in label.", "Select Paper, Ink or Accent. Adjust the color and click outside the picker.", "Check the result on the label preview before closing Record Settings."], "Custom images supply their own colors."],
["Records", "Switch Tracks in Player", "skip back next previous swipe album original cover clean opening", "records", "next", ["Use Previous or Next in Player, or Shift and the left or right arrow.", "You can skip again during a flip. The latest destination takes priority.", "Use the spacebar to pause or resume the destination track."], "The incoming jacket uses the opening cover before timed artwork and lyrics begin."],
["Records", "Choose a Record Flip", "gatefold slide sleeve circle settings transition movement", "records", "swaps", ["Open Record Settings and find Record Flips.", "Choose a flip, close Settings and switch to another record.", "Switch back to compare the reverse direction."], "Browse Motion controls how the collection moves."],
["Outputs", "Resolve an Export Warning", "validation missing output errors blocked export safe area opening", "outputs", "outputDock", ["Choose the output with a warning. Click its warning text.", "Review the opening frame or safe areas, then correct the reported issue.", "Return to Export to check whether the warning cleared."], "Blocking issues must be resolved before rendering."],
["Typography", "Edit Lyrics on the Artwork", "direct editing on canvas click type retype text change lyrics song inline illustrator path", "type", "typeEye", ["Show lyrics and move the playhead to the line you want to change.", "Click between letters on the artwork. The cursor follows the shape of the line.", "Type, then press Enter or click away to keep your changes. Escape restores the original."], "Playback pauses while you type and resumes if it was playing. Clearing the entire field leaves the original line intact."],
["Typography", "Select and Replace Words", "double click select line drag triple click shift copy paste undo redo cursor keyboard", "type", "line", ["Double-click a word on the artwork. Triple-click to select the entire lyric.", "Drag across letters or hold Shift and click to extend the selection. Type or paste your replacement.", "Use Ctrl or Command with Z to undo. Once confirmed, the entire edit becomes one Studio undo step."], "Use the arrow keys for precise cursor placement. Cut, copy and paste use your usual shortcuts."],
["Typography", "Switch Between Arc and Flat", "straight curve arced text switch shape baseline lettering", "type", "typePlace", ["Choose Arc to follow the sun or Flat for a straight baseline.", "If Scroll is active, choose Hold first. Scroll uses straight rows.", "In Fitting choose Left, Center or Right. Check the alignment against the available space."], "The same lyric is used in both arrangements."],
["Typography", "Move or Resize a Text Path", "drag handle guide baseline adjust radius line length arc length available width", "type", "typePlace", ["Click the lettering to reveal its baseline and the two end handles.", "Drag an end inward to narrow the fitting area. Use Arc Length or Line Width for precise changes.", "Drag the guide up or down to move the baseline. Press Enter to keep the change."], "A short line may already fit. Narrow the available space further to reduce its type size."],
["Typography", "Keep Word Timing When Editing", "preserve lyrics timing corrections insert delete spelling emphasis sync timestamps", "type", "line", ["Click a timed lyric. Correct a spelling or punctuation error in place.", "Add or remove words as needed. Studio preserves matching word starts and fits new words between them.", "Confirm, play the phrase and listen for new syllables. For exact adjustments open the line in Lyrics and expand Word Timing."], "A new opening word needs time before the original first word. Studio may move that first onset if it starts at zero."],
["Typography", "Choose Stroke Alignment", "inside outside center inner outer contour hollow stroke width clean joins", "type", "outlineDials", ["Start with a narrow stroke and zoom into a letter with a counter, such as A.", "Inside uses the letter’s interior. Center straddles its edge. Outside expands into the surrounding space.", "Choose Round, Bevel or Miter for the corners. Check the smallest letter openings at delivery size."], "Reduce Width if a heavy stroke closes a small opening."],
["Typography", "Make Hollow Lettering", "hollow transparent interior outline only empty fill", "type", "ink-highlightMode", ["Choose None under Word Highlight.", "Set Text Fill Opacity to zero.", "Raise Stroke Width above zero and set Stroke Opacity to 100%."], "Use Outside for light typefaces with narrow stems."],
["Typography", "Build a Luminous Outline", "glow soft halo around outlined words lyric glow active layered effects", "type", "ink-keyInk", ["Choose a pale stroke that separates the lyric from its background.", "Raise Glow gradually and compare the edges against light and dark scenes.", "Choose Fill under Word Highlight and Active under Fill Behavior. Match Active Color to the stroke."], "Check the glow on a paused line as well as in motion."],
["Typography", "Recreate the American Fable Lettering", "cream active current word hollow sun american fable look", "type", "typePlace", ["Choose Arc and center the line in Fitting.", "Choose Hold and turn on the lyric eye.", "Set Stroke Color to #E2DABD. Start with a narrow centered stroke.", "Choose Fill in Word Highlight and Active in Fill Behavior.", "Set Active Color to #E2DABD and Intensity to 100%."], "The spoken word fills while earlier and upcoming words stay outlined."],
["Typography", "Emphasize a Word in Motion", "individual word scale color weight stress combine scroll ball press", "type", "lyricMotion", ["Select the lyric and choose a motion mode. Try Press to reveal the words in sequence.", "In Word Emphasis select a specific word and adjust its scale or weight.", "Play the line and check the spacing beside the emphasized word."], "Use a small weight change when you want emphasis without crowding adjacent letters."],
]
export const destinations={
 "Emphasize a Word in Motion": "lyricMotion emphasis23 emphasis23",
 "Recreate the American Fable Lettering": "typePlace lyricMotion ink-keyInk ink-fillMethod ink-accentInk",
 "Build a Luminous Outline": "ink-keyInk outlineDials ink-highlightMode",
 "Make Hollow Lettering": "ink-highlightMode bodyDials-typeOpacity outlineDials-keyWidth",
 "Choose Stroke Alignment": "outlineDials ink-keySide ink-keyJoin",
 "Keep Word Timing When Editing": "line line lyricMotion",
 "Move or Resize a Text Path": "typePlace pathLimits sizeDials",
 "Switch Between Arc and Flat": "typePlace typePlace ink-typeAlign",
 "Select and Replace Words": "line line line",
 "Edit Lyrics on the Artwork": "typeEye typePlace line",
 "Add a Song": "importMedia importMedia songTitle",
 "Import a Cover": "importMedia importMedia importMedia",
 "Change or Import a Font": "line fontShelf importFont",
 "Change the Timeline Waveform": "waveCycle waveCycle waveCycle",
 "Start From an Example": "openProject duplicateProject saveProject",
 "Fill Only the Current Word": "lyricMotion ink-fillMethod ink-accentInk play",
 "Keep Finished Words Filled": "ink-typeFill ink-fillMethod highlightDials-hitAmount",
 "Fill Words Gradually": "ink-highlightMode ink-fillMethod ink-accentInk",
 "Outline Text": "ink-keyInk ink-keySide ink-highlightMode",
 "Fit Lyrics to a Cover": "lyricMotion ink-fitMode fitDials",
 "Wrap Text Around an Object": "typePlace ink-fitMode fitDials",
 "Emphasize One Word": "line emphasis23 emphasis23",
 "Reveal Artwork Through a Word": "ink-highlightMode ink-knockInk knockDials",
 "Add and Align Lyrics": "paste paste align",
 "Correct a Word’s Timing": "lyricHead lineEdit lyricList",
 "Change Lyric Pacing": "lyricMotion openFlow47 flow47",
 "Place a Look on a Lyric": "lineTrack pads events",
 "Store a Custom Look": "pads saveLook lookGroups",
 "Change a Visualizer’s Colors": "visualizers signalColors mainDials",
 "Sample and Reuse a Color": "ink-typeFill ink-typeFill ink-typeFill",
 "Apply One Transition to Multiple Blocks": "events cutType cutAlignment",
 "Use Different Transitions in One Song": "events cutType events",
 "Place a Transition on the Beat": "events cutAlignment durationPanel",
 "Distress One Artwork Piece": "materials screens materials",
 "Create an Aged Screen Print": "masterDial materialDials scaleDials",
 "Change the Size of a Texture": "textures materialDials masterDial",
 "Customize a Vinyl Label": "stockChoices stockChoices labelColor0",
 "Change Browsing and Record Flips": "designs moods swaps",
 "Move or Copy a Look": "events events events",
 "Match Artwork to a Chorus": "parts mapSong parts",
 "Adjust One Format Independently": "outputDock outputDock outputDock",
 "Export a YouTube Video": "outputDock outputDock exportOpen",
 "Make a Spotify Canvas Loop": "outputDock auditionOutput exportOpen",
 "Open a Saved Project": "openProject openProject songTitle",
 "Save or Duplicate a Project": "duplicateProject saveProject collect",
 "Restore a Project or Version": "showVersions showVersions showVersions",
 "Turn Lyrics Back On in Studio": "quickLyrics typeEye lineTrack",
 "Restore the Default Lyric Look": "line restoreLyrics play",
 "Switch Between Fixed and Moving Lyrics": "typeSource lyricMotion typeEye",
 "Choose How Lines Move": "line lyricMotion lyricMotion",
 "Hide Words Behind the Sun": "typePlace lyricMotion typeEye",
 "Keep Fast Phrases Readable": "openFlow47 flow47 flow47",
 "Check a Short Reading Warning": "review lyricList review",
 "Replace a Lyric Sheet Safely": "collect paste lineTrack",
 "Choose a Word Highlight": "lyricMotion ink-highlightMode ink-highlightMode",
 "Build a Layered Print Treatment": "materialDials fontShelf cutType",
 "Fit an Outlined Line Around the Sun": "typePlace ink-fillMethod fitDials",
 "Make One Word Heavier": "fontShelf ink-highlightMode emphasis23",
 "Copy or Paste a Color": "ink-typeFill ink-typeFill ink-typeFill",
 "Identify the Playing Record": "browse browse play",
 "Skip to a Different Track": "next jacket lyrics",
 "Show or Hide Lyrics in Player": "jacket lyrics typeEye",
 "Choose What Appears in Browse": "openProject projectMenu browse",
 "Set Up Hands-Free Playback": "idle auto repeat",
 "Loop a Passage": "range range loop",
 "Zoom In on a Selection": "events fit fit",
 "Move Edits Together or Keep Them Fixed": "ripple snap events",
 "Perform Look Changes Live": "perform pads edit",
 "Compare Transition Styles": "events cutType cutType",
 "Keep a Favorite Transition for New Edits": "cutType durationPanel setTransition",
 "Balance Movement in a Landscape": "movement inspectOpen play",
 "Layer a Visualizer Over Artwork": "visualizers bank mainDials",
 "Change the Rhythm of Printed Texture": "textures materialDials exposure",
 "Check a Portrait Crop Before Export": "formats outputDock play",
 "Move a Project to Another Computer": "collect openProject play",
 "Set Stroke Opacity": "ink-keyInk outlineDials-keyAlpha play",
 "Set Text Fill Opacity": "ink-typeFill bodyDials-typeOpacity play",
 "Style Just One Word": "lyricMotion emphasis23 emphasis23",
 "Match a Highlight to the Outline": "ink-keyInk ink-highlightMode ink-accentInk",
 "Read a Full Color Field": "ink-typeFill ink-typeFill ink-typeFill",
 "Undo a Color Change": "ink-keyInk ink-keyInk undo",
 "Adjust a Slider With the Wheel": "outlineDials-keyWidth outlineDials-keyWidth outlineDials-keyWidth",
 "Find a Setting by Name": "tourOpen tourOpen tourOpen",
 "Layer Print Texture and Active Lyrics": "ink-highlightMode ink-fillMethod surfaceColors exposure",
 "Change the Record Label Colors": "stockChoices labelColor0 proof",
 "Switch Tracks in Player": "next next play",
 "Choose a Record Flip": "swaps swaps prev",
 "Resolve an Export Warning": "outputDock outputDock exportOpen"
}
export const recipes=entries.map(([section,title,tags,panel,anchor,steps,tip])=>({id:anchor+"-"+title.toLowerCase().replace(/[^a-z0-9]+/g,"-"),section,title,tags,panel,anchor,steps,tip}))
// Technique links are also readable in the offline handbook.
const printGuides=[["press-01", "Last Stop, Nevada", "Shrikhand", "americana desert country vintage film faded family photograph", "Leave the neon sign clear. Shift the light leak across the sky."], ["press-02", "Sunday Service", "League Gothic", "gospel soul jazz documentary monochrome portrait silver gelatin", "Condensed ink runs vertically beside the singer. Lower motion for a still print."], ["press-03", "Municipal Swimming Pool", "Archivo", "ambient institutional photography swimming 1980s", "Crop the lanes into an institutional book jacket. Use Accent for the accession strip."], ["press-04", "The House Was Empty", "Special Elite", "dark ambient horror flash domestic photography", "Understate the imprint and flicker the lamp against the dark hall."], ["press-05", "Contact Sheet", "Martian Mono", "post punk contact sheet grease pencil negatives", "Turn the contact print under a strip of masking tape. Accent recolors the marked frame."], ["press-06", "The Orchard Keeper", "Cormorant Garamond", "classical still life orchard oil painting antique old masters", "Float spaced lettering in the shadow of the fruit. Depth warms the varnish."], ["press-07", "Black River Hymnal", "Pirata One", "folk old country record woodcut letterpress vintage distressed lettering heavy ink", "Set the woodcut into a blackletter broadside. Drop the ink for a two-color reprint."], ["press-08", "Hotel Imperial", "Limelight", "jazz art nouveau gold foil peacocks 1920s metallic", "Keep gilt type inside the arch. Sweep a narrow reflection across the gold."], ["press-09", "Field Recordings Vol. III", "Special Elite", "archival old country record 1970s folk typewriter vintage faded family photograph", "Set a field photo on aged stock. The catalog strip borrows its ink from Accent."], ["press-10", "A Study of Birds", "Instrument Serif", "chamber music birds historical natural history etching ornithology", "Offset two engraved birds with scientific plate numbering on ivory paper."], ["press-11", "Loose Threads", "Fredoka", "indie handmade embroidery denim stitch fabric", "Frame the embroidered snake in stitched type and let a glint travel over the weave."], ["press-12", "Dead Letter Office", "Special Elite", "blues postmark distressed lettering tape torn paper stamps", "Overprint a diagonal cancellation and let the address line sit on torn paper."], ["press-13", "Kitchen Table", "Grandstander", "naive handmade collage illustration crayon garage rock", "Set each word on a separate paper scrap. Animate the loose edges with Motion."], ["press-14", "Wet Cement", "Big Shoulders", "industrial concrete embossed lettering minimal tactile", "Cut the name into concrete with opposed light and shadow offsets."], ["press-15", "Butter Knife", "Young Serif", "impasto paint experimental tactile brush oil", "Let the paint carry the entire front. The small imprint keeps a field of thick paint visible."], ["press-16", "PUBLIC NUISANCE", "Dela Gothic One", "photocopied punk flyer xerox grunge distressed lettering print garage torn", "Put a torn highlighter strip over the xerox and move the two type lines separately."], ["press-17", "Cheap Meat", "Shrikhand", "pop surreal vulgar supermarket packaging comic cheap magazine printing", "Price-sticker ink and a hard offset shadow turn the pack into a grocery ad."], ["press-18", "Customer Satisfaction", "DM Sans", "corporate satire muzak 1990s digital", "Use the clean insurance-company footer to sharpen the absurdity of the portrait."], ["press-19", "Rotten Flowers", "Sinistre", "shoegaze dark gothic flowers emulsion chemical film damaged paper", "Use the damaged negative as a field. Bring the thin lettering out with a second exposure."], ["press-20", "100% Satisfaction Guaranteed", "Archivo", "maximalist supermarket discount cheap magazine printing noise", "Layer an impact headline, a sale band and microtype above the flying groceries."], ["press-21", "Mercury Bath", "Syne", "ambient chrome typography mercury reflective liquid metal 3d", "Light a chrome surface with a moving gradient. A small imprint leaves the reflection open."], ["press-22", "Soft Machinery", "Bricolage Grotesque", "techno inflatable floating objects industrial packaging 3d", "Pair a technical part number with a floating soft assembly. Use Audio for a restrained pulse."], ["press-23", "Specimen 04", "Martian Mono", "biology organism experimental refraction microscopic glass 3d", "Overlay a live reticle and scale bar on a transparent specimen. Depth changes the glint."], ["press-24", "Heavy Air", "Newsreader", "cinematic brutalism architecture fog ambient spatial 3d", "Build scale by spacing out the title above tiny steps. Keep the atmospheric shift slow."], ["press-25", "Plastic Religion", "Righteous", "industrial packaging blister pack plastic pop toy surreal 3d", "Keep the product window clear and register the label to the white card."], ["press-26", "SCREEN SAVER", "Chakra Petch", "early digital 1990s computer chrome nostalgia vaporwave 3d", "Float a period dialog on a dithered seascape. Slow the window drift using Motion."], ["press-27", "Channel 00", "Orbitron", "CRT distortion analog broadcast tracking lines obsolete video VHS", "Paint a rolling line field and a sync break over the CRT plate. Adjust Cycles for playback."], ["press-28", "Second Surface", "Urbanist", "holographic lenticular foil optical iridescent reflective electronic", "Use moving slats and a light sweep to simulate a lenticular print."], ["press-29", "Nothing Further", "Libre Baskerville", "minimalism blind emboss embossed lettering paper still classical", "No bitmap. The title casts a hairline relief in two inks on paper. Depth sets the press."], ["press-30", "The Complete Index", "Martian Mono", "maximalist information typography experimental catalog Swiss industrial", "Build a live index from the other titles. The active row follows the cycle."]]
for(const [press,name,face,tags,method] of printGuides){
 const title='Inside '+name
 recipes.push({id:'guide-'+press,title,section:'Examples',tags:tags+' '+face,panel:'projects',anchor:'projectMenu',press,
  steps:['Open '+name+' in Examples.','In Artwork, open How it’s made. Toggle Typography or Illustration to isolate each layer.',method],
  tip:'The title uses '+face+'. Choose Use with My Song to create a separate project.'})
 destinations[title]='projectMenu editionTools editionTools'
}
const tokens=q=>[...new Set(q.toLowerCase().match(/[a-z0-9]+/g)||[])].filter(w=>!['how','do','can','the','with','to','my','a','is','i','and','for','an','of','it','in','on','get','make'].includes(w))
export function findRecipes(query){
 const keys=tokens(query).map(w=>({lyrcs:'lyrics',lyics:'lyrics',lyricss:'lyrics',transistion:'transition',colours:'color',colour:'color',subtitles:'lyrics',typeface:'font',fonts:'font',unhide:'show',reenable:'show',marque:'marquee',waveforms:'waveform'}[w]||w))
 return recipes.map(r=>{
  const title=(r.section+' '+r.title).toLowerCase(),index=title+' '+r.tags.toLowerCase(),body=r.steps.join(' ').toLowerCase()
  let hits=0,score=r.title.toLowerCase()===query.trim().toLowerCase()?1000:0
  if(keys.some(k=>k.startsWith('lyric'))&&keys.some(k=>['show','eye','missing','back','hidden','off','enable','disappeared','invisible'].includes(k))&&r.anchor==='typeEye')return [r,score+70]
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

// Regenerate with node tools/guide-index.mjs after UI changes.
export const controls=[["Studio","Project library · Open, save or duplicate","projectMenu"],["Studio","Save a project copy · Ctrl S","collect"],["Studio","Undo · Ctrl Z","undo"],["Studio","Redo · Ctrl Shift Z","redo"],["Studio","Playback and renderer details","information"],["Studio","Open Records","recordsOpen"],["Records","Browse · Toggle Browse and Player · B","recBrowse"],["Records","Player · Toggle Browse and Player · B","recPlayer"],["Records","Record Settings","recPrefs"],["Records","Rotate display · 90° clockwise · R","recRotate"],["Studio","Switch theme","theme"],["Studio","Fullscreen","window36"],["Studio","Song Map","mapSong"],["Studio","Review","issues"],["Studio","Help · Show me","tourOpen"],["Studio","Keyboard shortcuts · ?","help"],["Studio","Toggle inspector","sideToggle"],["Studio","Export movie or frames","exportOpen"],["Studio","Return to previous playback position · Esc","previewExit"],["Studio","Zoom out · Ctrl −","viewMinus"],["Studio","Center at 100% · Num 0","viewScale"],["Studio","Zoom in · Ctrl +","viewPlus"],["Studio","Fit viewer · Ctrl 0","backFit"],["Studio","Placement guides · G · Preview only","guides"],["Studio","Guide Settings","guideMenu"],["Studio","Full screen · F","full"],["Studio","Reset texture seed","undoSeed"],["Studio","Shuffle texture","randomize"],["Studio","Pin panel position","pin36"],["Studio","Zoom to this selection","inspect"],["Studio","Close · Esc","dismiss"],["Studio","Exit full screen · Esc","escape"],["Studio","Compose · Shift C","compose"],["Studio","Outputs · Shift O","outputs"],["Looks","Save current arrangement · Custom","saveLook"],["Looks","Invert visualizer paper","inkTheme"],["Studio","Reset botanical controls","resetBloom"],["Studio","Reset scene movement, including road and car","resetMotion"],["Studio","Reset wiggle on all panels","resetWiggle"],["Surface","Reset textures and print rate","resetSurface"],["Surface","Click a collage piece to adjust its texture separately","modeText"],["Surface","Reset print rate","rateReset"],["Type","Show or hide the type layer","typeEye"],["Type","Text on the sun","line"],["Type","Search typefaces","fontQuery"],["Type","Filter typefaces","fontMenu"],["Type","Show favorite fonts","fontStars"],["Type","Load a local font","importFont"],["Type","Hold the verse and animate the chorus","bloomPhrase"],["Type","Edit Lyric Flow","openFlow47"],["Type","Keep words in time and smooth motion through short cues","normalizeLyrics"],["Type","Review estimated word timing","wordAlert"],["Type","Reset lyric motion","resetWords"],["Lyrics","Scan English vocals locally","scan"],["Lyrics","Import a lyric sheet","sheetOpen"],["Lyrics","Copy current lines into the lyric sheet","copyLines"],["Lyrics","Apply wording or heading edits with existing timing","applySheet"],["Lyrics","Match supplied words to the recording · Ctrl Enter","align"],["Lyrics","Cancel processing","scanCancel"],["Lyrics","Follow the vocal while playing","followWords"],["Lyrics","Edit active line","lineEdit"],["Timeline","Auto · Generate sequence","auto"],["Timeline","Perform · Record looks as you play · R","perform"],["Timeline","Edit · Pause and edit cues","edit"],["Timeline","Split at playhead · Ctrl K","splitClip"],["Timeline","Place current look · Enter","insert"],["Timeline","Timing Link · Align a Look to a lyric, word, marker or beat","timingShortcut"],["Timeline","Pin the selected look · P","pin"],["Timeline","Remove selected cue · Delete","remove"],["Timeline","Beginning","songStart"],["Timeline","Previous frame","back"],["Timeline","Play · Space","play"],["Timeline","Next frame","ahead"],["Timeline","End","songEnd"],["Timeline","Loop · L","loop"],["Timeline","Loop range and section presets · I and O","range"],["Timeline","Ripple · Move following clips until a pin","ripple"],["Timeline","Snap · S · Hold Alt during a drag to release","snap"],["Timeline","Waveform style","waveCycle"],["Timeline","Zoom out · −","zoomOut"],["Timeline","Timeline zoom","zoom"],["Timeline","Zoom in · +","zoomIn"],["Timeline","Fit Selection · Shift 0","fitPicked"],["Timeline","Fit timeline · 0","fit"],["Timeline","Toggle timeline","deckToggle"],["Timeline","Play output range · Shift A","rangeTitle"],["Timeline","New section · Shift M","newSection"],["Timeline","Define a song section","addSection"],["Timeline","Mark this moment · M","addMarker"],["Timeline","Client Note","addNote"],["Timeline","Open audio or drop it anywhere","audioOpen"],["Timeline","Import Audio","browse"],["Timeline","Open Looks","looksOpen"],["Timeline","Restore Looks · Undo to reverse","restore"],["Timeline","Clear changes and keep first look · Undo to restore","clear"],["Timeline","Show Lyrics on Artwork","quickLyrics"],["Timeline","Add lyric here","plusLyric"],["Records","Browse records (B)","browse"],["Records","Change theme (T)","theme"],["Records","Settings","prefs"],["Records","Rotate 90° (R)","rotate"],["Records","Fullscreen (F)","full"],["Records","Drag the record to scrub, tap to play or pause","disc"],["Records","Immerse or swipe to change record","jacket"],["Records","Previous Record","left"],["Records","Play Record","load"],["Records","Next Record","right"],["Records","Previous Track (Shift + ←)","prev"],["Records","Play or pause (Space)","play"],["Records","Next Track (Shift + →)","next"],["Records","Repeat one or play collection","repeat"],["Records","Mute (M)","mute"],["Records","Volume","volume"],["Records","Timeline Appearance","appearance"],["Records","Lyrics (L)","lyrics"],["Records","Immerse (I)","immerse"],["Records","Import a square record label · PNG, JPEG or WebP","chooseStock"],["Records","Enter Immerse after this much idle playback","idle"],["Records","Cycle Adaptive, Native and Light preview quality","quality"],["Records","Example count","mockCount"]]
export function findControls(query,catalog=controls){
 const keys=tokens(query)
 if(!keys.length)return []
 return catalog.filter(([section,name])=>keys.every(k=>(section+' '+name).toLowerCase().includes(k)))
  .sort((a,b)=>a[1].length-b[1].length)
}
