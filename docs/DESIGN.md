# Interaction and layout rules

## Project Library and Records preferences

Preserve the existing layout and transition IDs. The fresh choices are Grid (7) and Slide (3). The Records selection and playback must use the same transition. Keep the library title, tab controls, search and footer stationary within each viewport. Reserve a stable scroll gutter and square preview space. Only results dissolve. See [Beta 48.12](BETA-48.12.md).

## Grid layout changes · Beta 48.9

Capture the visible position of each sleeve, including a partially completed arrangement. The source and destination can each contain more sleeves than the other. Tuck at the missing endpoint for each individual sleeve. The selected cover stays in front. Keep the full stage available during the move. Use fractional coordinates and release hover tilt from its current pose. Wait for a rotating display to settle before measuring.

Keep pointer focus clear of halos and automatic underlines. Preserve keyboard navigation, native text editing and existing active states.

## Tactile controls · Beta 48.8

- The two view buttons share a single face in the parent toolbar. The destination controls its direction, including on keyboard activation or a reversed passage. A mouse hover leads by 1.5 px. A press compresses by 1 px. The face moves for 240 ms and honors reduced motion.
- The selected sleeve stays above the Browse formation. Resolve the final overlap order once, following the non-grid layout with a stable tie break. Surplus covers travel beneath the stack. Keep the reversible Player trip separate.
- Editing ranges use the existing input, change and undo transactions. Slow pulls use local precision. Fast passes release stops. Preserve the independent behavior of the timeline, zoom and directional controls. The visual follow is capped at four pixels and ends within 106 ms of release. Shift and direct numeric input skip the effect.
- Colors and Collections use the original fish thumbnail. The active heading and waveform show the applied treatment. Preserve the chosen weave within the album or shared scope. Weaves starts with Original Skin only for a fish.

## Grid and Player · Beta 48.7

Grid routes use 1,400 ms. The other screen transitions retain 1,040 ms. Calculate the vinyl center from the live jacket pose and the measured fully exposed offset. The same normalized clock runs in reverse. On return, the disc moves inside first. The jacket begins travelling while that action is under way. At the halfway point the disc is centered inside the jacket. Other covers fan out underneath. The visible tile takes over at its measured scroll position.

Choosing a collection or its motion from Player stores the setting and leaves the active screen alone. Browse can demonstrate the layout while it is visible. Mute changes the gain immediately. The fill and thumb then follow one 280 ms ease, reversible from the displayed position. A manual volume change takes over immediately. Reduced motion skips the ease.

Restore project layout, editor selection and timeline zoom when opening a project. Keep the new transport paused at zero with the first frame visible. View changes retain the current audio position.

## Full-screen Grid · Beta 48.6

Grid owns the whole Browse area. Its transport is hidden and inert with zero layout height. In other layouts the centered transport continues to move the selected cover and open it in Player. The toolbar is an overlay.

Hover moves the canvas inside the stationary button. The print rises 12 px, grows to 105 percent and tips toward the pointer within gentle limits. Use 380 ms to lift, 110 ms for directional tracking and 520 ms to return. Keep the incoming and outgoing surfaces independent. Carry the actual interpolated transform into Player on the existing travel curve. Use keyboard selection feedback and leave touch scrolling native.

## Browse, Player and Song Map · Beta 48.5

The selected sleeve anchors the Grid movement. Use the visible rectangles of the covers, including the scrolled position and any hover pose. Keep the chosen print opaque and in front while the others collect underneath it. The return uses the same travel clock in reverse. Ignore a scroll as a playback request. Respect reduced motion.

Player and Browse share the centered transport and Compact typography. The regular title fade takes 270 ms out and 420 ms in, with the artist following by 85 ms. A short swipe can shorten the outgoing fade to fit. Keep Slide clipped to the jacket and move the disc independently. The toolbar overlays the artwork and stays hidden through both halves of immersion.

Song Map has a fixed header and separate scrolling regions for sections and lyrics. A selection changes only the lyric pane. A timestamp or lyric commits a seek. Swap the toolbar in place to choose a Look. Keep cue IDs, frame precision, pin checks, undo and the guided chorus action intact.

## Player · Beta 48.4

Use Compact from Player Study 05, with type and artwork at 100%, spacing 32 px, artwork offset 0 and player offset −20 px. Keep the play button centered and the playhead tip 18 px clear. Both waveform styles take 10.5% of the stage height. On narrow screens the title and artist move together above the transport.

Tide applies only to Player changes that involve a theme. A Standard pair uses a 600 ms simultaneous collapse and rise. Duration is 2200 ms, overlap 100%, impulse and elasticity 150%, recovery 0%, ribbon lag and swipe influence 150%. Keep the original Studio, Browse and immersive transitions independent of Tide.

The artwork is the focal point. Use the existing neutral light and dark palettes, compact geometric icons, visible options and small amber review signals. Follow the controls around the edit. The artist should be able to keep playing while adjusting a material or checking a warning.

## Surfaces

| Where | What belongs here |
| --- | --- |
| Header | File actions, undo, song and renderer information, help, keyboard, theme, panel visibility and Export count |
| Stage | View mode, camera inspection, quality, placement guides and fullscreen playback |
| Inspector head | Compose and Outputs. The switch remains above both scroll surfaces. |
| Compose | Looks for arrangements and visualizers. Motion for transitions, actors and jitter. Surface for tactile treatment. Type for font and animation. Lyrics for source text, alignment and review. |
| Outputs | A live format grid, checked files, dimensions, framing, trim, inclusion switches and audition. Preserve the current time. |
| Timeline | Transport, audio display, look and lyric clips, pins and snapping. Outputs enables the trim band above the shared ruler. |
| Context palette | The selected layer's controls. Place near the target, avoid covering it and allow dragging by the header. |
| Export | Review checked jobs, choose encoding and show progress, errors and the download receipt. |

## Focus and selection

`#workspaces` is a two-button pressed group above `#composeTools` and `#outputDock`. `workspace(show, forceOpen)` switches the inspector and timeline band. Outputs centers the preview at 100% on entry and resets to that centered scale on every thumbnail selection. The comparison gap stays fixed at 14 px. Wider-than-square companions can constrain height. Compose tools retain separate scroll offsets. Outputs retains its own scroll offset. On a narrow screen the inspector sits below the stage with a sticky head and sticky Compose choices.

Click a thumbnail to activate its profile. Click the separate checkbox to queue or remove it. Changing the second format updates the right board of Compare. In Compose and Outputs, clicking the car, road, sky, a mountain panel or type focuses its composition and opens the local controls in the same click. Keep the current sidebar mode. Clicking empty paper focuses the composition and dismisses the palette. Right-clicking a layer also opens its controls. Drag the scaled artwork to position it, or drag the car to reposition the actor. Space-drag and middle mouse always inspect. Double-click lettering in either mode to edit.

The output board title, focus outline, format card, active dials and timeline range must all refer to the same profile. The checkbox state and Export count follow the export queue. With no boxes checked the current format or pair provides a quick export.

## Viewer gestures

| Gesture | Result |
| --- | --- |
| Click zoom percentage, double-click blank stage or empty paper, Numpad 0, Forward thumb, Ctrl+1 if delivered | Center at 100% |
| Alt-click the zoom percentage | Center the active board at native scale |
| Fit icon, Back thumb or Ctrl+0 | Fit all visible boards |
| Numpad decimal | Frame selection or hovered subject. Repeat to restore. |
| F or expand icon | Fullscreen. Esc returns. |
| Wheel, pinch, Z drag, Space drag, middle drag | Inspect without changing output framing |
| Shift+C or Shift+O | Open the matching inspector even if it was hidden |

`viewport.js` measures the unscaled rectangles relative to the transform origin. Actual size uses the active board's native width and device pixel ratio. The center uses the union of all visible rectangles, including their gap, and corrects for asymmetric stage padding. The group may extend outside a small viewer at actual size. Fit shows the whole group. A centered snapshot recomputes after resize. An intentional pan stores the focus-relative position. Never preserve an old mouse anchor on an explicit reset.

`shortcuts.js` owns remapping, conflict handling, keyboard labels and supported mouse buttons. Use the editor's command router, including its editable-target checks. A browser or device driver can reserve a shortcut before the page receives it. Keep a clickable path for every essential action.

## Implementation checks

- Look at the cascade in order. `src/interface/style.css`, `workspace.css`, `outputs.css`, `studio.css`, `direction.css` and `shortcuts.css` load from index.html. Inspect computed styles at desktop and mobile widths. Use theme variables such as --fg, --bg, --well, --on, --edge and --warn.
- Reuse `icons.js` for glyphs and hints. `choices.js` supplies compact preset symbols. Hover hints use the shared tooltip and need to appear over dialogs. Prefer visible segmented options or thumbnail grids. A context menu is a shortcut to controls already discoverable elsewhere.
- Reserve width for units, digits and reset icons. Keep values tabular. Vary the contents of stable rows when font axes, transition controls or output modes change. Keep group order and slider targets still. Check both high and low values.
- Use `context-range.js` for captured slider gestures, `wheel.js` for wheel changes and `wiggle.js` for the nonlinear subpixel scale. Protect ongoing adjustments from selection, dismissal and drag handlers. Handle pointerup, cancel and loss of capture.
- `palette-placement.js` handles the click anchor, subject and viewport collision. `loupe.js` owns magnified detail. `type-target.js` paints hover and selection outlines. `tools.js` owns guides and context actions. None of these editor surfaces belongs on a movie canvas.
- Keep visible focus feedback, keyboard activation, stateful ARIA attributes, adequate hit areas and reduced-motion behavior. Avoid interrupting playback for a recoverable warning.

## Lyric review and project safety

Keep the single Normalize switch in the Motion row of Type. The active style changes how it uses the same timing. The waveform rail and Lyrics tab show scan activity while other editing stays available. Amber review marks uncertain matches and tight reading intervals. The phrase loop plays a short lead and tail around the editable interval. Each word is also a listen button. Stop this audio on dialog closure and transport start.

The folder opens a visual collection with a separate protected starter. Keep working copies, templates and portable downloads distinct. Restoring an earlier snapshot always creates a working copy.

### Score and clip gestures

Keep the Sections and Markers rows on the same horizontal coordinate system as the audio. Use understated section tones and an amber review indicator. The Looks lane must remain a direct drop target. Show Place, Replace, Insert, Copy, Trim or Reorder with start and duration before committing. Keep a conflicting drop reversible. Vertical scroll in Lyrics suspends vocal following until the flag is re-enabled.

## Transport
Home and End select frame zero and the last renderable frame. Horizontal arrows step one frame, Shift steps ten, Alt nudges a selection. Up and Down follow Look cuts or lyric starts when editing lyrics or working without cuts. I and O keep the active workspace range behavior. Time entry accepts MM:SS:FF, M:SS or seconds. Drag horizontally for one frame per pixel. Hold Shift for finer movement. Escape cancels entry. The shortcut editor persists bindings.
The transport uses symmetric tracks around Play. Sequence and clip tools sit to the left, with snapping and zoom to the right. Below 821 CSS pixels the tool groups move to a second row.
Shared command dimensions, icon sizing, hover and pressed states live in src/interface/controls.css. Use the compact scale in dense groups and avoid moving a control on press. Preserve specialty shapes for artwork, section pills and timeline blocks.
Beta 32 uses standard 32px, compact 28px and utility 24px controls, with larger coarse pointer targets. Commands share a 16px icon column. Playback follows Home, End and edit jumps. Timecode drag restores running state. Frame step deliberately pauses. Active loop bounds apply during playback.
Studio ↔ Records uses src/interface/passage.js. The parent drives one reversible clock. Leave a layout slot in Studio and mount the selected live canvas in the actual Player jacket. Animate that jacket from the slot bounds while compensating for its changing aspect ratio on the canvas. Restore the original node, style and ID when travel back finishes. Release the canvas before switching to a different record. Clicking the moving cover, pressing Escape or toggling the fixed center button reverses travel. Measure the other previews against the full window, compensate for preview zoom and carry the inspector background with the panel. Inspect window.lastPassage for frame intervals.

src/interface/pixels.js converts logical display bounds to physical preview pixels. The long edge is limited to 6,144 pixels and the target area to roughly 12 megapixels to protect memory. Do not apply these limits to file encoding. The Studio view uses a settled resize observer. Travel reserves both source and destination bounds, including the hidden portions of the source under the square crop. src/modules/renderer.js and src/engine/compositor.js resize the original surface and its GL attachments together. Resize and draw in the same task. Never show a cleared buffer. Immersion uses a separate target for the full composition. Release it when returning to Player. Nearby browse covers can request new prints from the saved project.

The albumCover property stores a format ID. Resolve with coverId, defaulting to youtube. The active preview determines the starting position. It never writes the master. The bridge in src/main.js derives sleevePose from passage progress for the renderer. sleeveCamera maps two artboards into a common square, including local pan and zoom. Never persist the transient pose, use it for video export or overwrite the source profile to make a move. The software path reuses a print separation during travel and Records playback. The Studio return, a resize or a normal preview draw releases it. The hardware path updates its panel mask when changing orientation.

Browse can return directly to Studio. The active sleeve takes the live jacket position. All other visible covers travel away on the same clock. Keep the disc and playback bar hidden during this path. Gallery settings and silhouettes live in src/interface/collection.css and src/records.html. The two inspector tabs share src/interface/panels.css.

The parent owns the reversible themeClock in src/interface/theme.js. Studio initializes the Records document with the active scheme and connects it before showing the player. Shared colors read --night. The arrival animation blends the workspace background against that same clock. Keep cover opacity constant.

src/interface/commands.css is shared by both documents. Use its 32 px command, 16 px icon and 6 px corner radius for ordinary controls. Keep Browse and Player in one group and expose active state with aria-pressed. During travel, the inspector extends underneath the deck. Its extra scroll padding keeps the previous scroll position valid as it expands.

src/interface/record-label.js draws the vinyl label when artwork or settings change. Measure type within the circle and leave space for the spindle. Treat the project name and its rehearsal suffix separately from the printed album title. Keep recordLabel.style and the local asset reference with the project. The portable archive maps this reference to files.label and rekeys the image on import.

Help lives in src/interface/show-me.js. Keep plans in guidePlan and connect action completion to setupHelp36 in src/main.js. Use real state and wait for meaningful changes. The practice query uses an in-memory journal and media map. Never write practice edits to the project database. For placement, use float.js for clicks, anchors and viewport clamping. Use palette-placement.js for subject bounds. Never move a panel while its control owns the pointer.

## Beta 43

Both documents load commands.css. Keep shared well, hover, selected and radius values there. Tile and segment layout belongs in panels.css. A specialty layout must leave background values to the shared system. Preserve button names on the sleeve and disc without native title attributes.

The Records footer uses playerTracks in passage.js. It samples the same normalized tracks during Studio travel and the reversible shelf animation. Song changes use a vertical mask and a directional offset. The waveform caches a pixel envelope. Its playhead is a separate, always-interactive layer. wave.js provides the Studio reveal without altering its canvas contents.

Immersion borrows the mounted canvas from the jacket and moves it to the cinema aperture. Both the crop and toolbar are driven by travelTime. Restore its parent and native raster on exit. Keep browser fullscreen independent of immersion.

## Timeline Interaction

Use the waveform icon as both a toggle and a settings anchor. The shared gesture handler is in `src/interface/configurable.js`. Keep the pressed state tied to the committed project choice. A temporary preview never writes to that project. Use the parent viewport to position controls triggered from Records.

Standard and themed Player timelines share playhead damping. Only themed bars respond to dragging. Studio and Outputs always request neutral waveforms. Keep This Album and All Albums settings separate. Keep the transport authoritative for playback, snaps, selections and release. Use `src/interface/resin.js` for the visual response. Region bounds come from audio peaks and stay independent of zoom. Keep each end fixed and preserve the existing screen-specific bar widths. See [Beta 45](BETA-45.md).

## Beta 46

Album Artwork follows a frozen master proof. Use it on first styled activation. Never infer a style change from the existence of lyrics. Keep visual edits on the physical plate ID. Use the same jacket renderer for Examples, the live player and export. Preserve saved pre-46 illustrations with design zero.

## Beta 48

The temporary waveform shortcuts commit and dismiss. Expanded Colors, Weaves and Favorites stay available during comparison. Keep the project choice independent of hover and audio state. Preserve the static default, the preset catalog and the stored motion values. Put cover printing with Artwork. Avoid tooltips over swatches. Render assets at their own aspect ratio and attach material coordinates to the moving stem.
