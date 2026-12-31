# Studio Beta 48.1

Stop the old Studio server. Extract this release to a fresh folder and run **Launch Studio.bat**. Check **v0.2.0-beta.48.1** beside the project title. The unchanged local launcher still prints beta.25. Use the same browser profile and local address to keep access to the existing project library. No browser reset is needed.

## American Fable and Existing Projects

- The supplied project has eight sections, eight artwork cues and 45 synchronized lines. Chorus 1 and Poppies continue through the pickup to Verse 2 and Motel. Wing + Hand remains available in Looks.
- An upgrade recognizes the obsolete generated break around 1:24 in the old master, portable project copies and undo history. Custom artwork, protected cues, explicitly edited sections and unrelated timing edits remain available. Studio leaves the original portable file on disk untouched.
- Unmarked vocal rests stay inside the section. Explicit short passages are allowed. Auto avoids trailing slivers when it chooses an artwork cut near a boundary.
- Projects starts with American Fable. On first launch, Studio moves recognized legacy test cards, including High Scalers and the old demo copies, to Trash. Restore any wanted copy there. Newly created projects, templates and versions remain available. Rehearsal and Demo are accessible through Song Map.
- **Examples** includes Undertow by Basalt Choir, a new editable sleeve with a 40-second original instrumental. It replaces Halos in the example catalog. Existing independent copies retain their saved designs and music.

## Editing

- **Snap** uses cuts, transition edges and centers, lyric boundaries, sections, markers and work-area endpoints. Ruler marks and detected beats are visual references. Hold Alt to release the magnet while seeking. Fast drags pass through targets. Release near an edit to settle there.
- Hover Looks and use Ctrl+A or Cmd+A to select the layer. In **Compose → Motion**, drag Duration to **Max**. Each selected transition takes its own available duration. Centered transitions share the intervening clip, with unused room available to the other side. Pinned looks stay protected. Hard cuts have no duration.
- Scrub without dropping a selection. **Fit Selection** or Shift+0 zooms to the selected clips. Double-click a transition edge to reach its controls. Click a numeric value to type it, hold Shift while dragging for fine adjustment, or press Escape during a dial drag to cancel. A completed group edit is one undo step.

## Timeline Appearance

The initial timeline uses the plain static waveform without a lyric strip. Click the waveform icon to enable Album Artwork. Click again to return to the plain timeline.

Hover for six quick choices. Hover a tile to preview it and click to apply it and close the shortcut panel. Open **All Colors & Weaves**, hold or right-click the icon, or press Down with the icon focused for the gallery. It stays open as you compare. Escape closes it.

- **Colors** sets the palette. **Weaves** changes the pattern. The circular arrow restores the suggested weave, including Natural for salmonids. The star saves a combination to **Favorites**.
- **Finish** offers Glaze by default, Overprint, Etch and Classic. Classic preserves the previous played colors. All four work in Light and Dark.
- **Unplayed** offers Trace by default, Tonal, Accent, Dither and Carbon. These keep the pattern visible ahead of the playhead. A saved Tonal or Accent selection is retained.
- **Original** restores the regular timeline. Appearance settings leave the calibrated scrub motion, song timing and rendered video unchanged.

## Playback Checks

Visualizer thumbnails are static during playback. Hover a tile while paused to preview it. Only active previews should animate. Rotating vinyl keeps the drag, sound and coast without decorative motion lines. Auto quality adapts preview rendering separately from audio and exports.

Open **Help → Performance** for a live Studio reading. Copy Diagnostics includes renderer, frame timings, audio context state, sample rate and observed suspensions while the panel is open. This cannot detect every audible dropout at the output device. The monitor stops when the panel closes.
