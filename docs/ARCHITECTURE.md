# System map

Read [the agent entry point](../AGENTS.md) first. Paths below are relative to the root. All runtime code is local ES modules. The same index and assets work on a local origin or a static repository subpath. The Go launcher and FFmpeg add local encoding. No npm packages or cloud account are required for normal editing.

## Lifetimes and ownership

| Owner | Persistent data | Live or derived data |
| --- | --- | --- |
| Album adapter | Artwork, catalog, defaults, identity table | Loaded bitmaps, masks, cached mountain arrangements and sky |
| Song state in `src/main.js` | Cues, sections, settings, recipe, lyrics, word anchors, work area, delivery profiles | Preview-only overrides, current pick, gesture, hovered layer and audition |
| `src/engine/audio.js` | Media via IndexedDB | Decoded audio, source node, offset, epoch, loop cycles, detected attacks |
| Editor workspace | View, zoom, selection, sidebar offsets, paused frame, timeline and panel layout | Pointer capture, transition precaching and transient popovers |
| Delivery | Output queue and per-format size, content, trim, links and codec | Renderer instances, export progress, temporary encoder jobs, download URLs |

## Startup and replacement

1. `index.html` applies the saved theme before paint and imports `src/main.js`. Module initialization creates a Transport, default state, recovery helper and initial output profiles. `detect()` checks the optional loopback renderer.
2. `init` installs icons and keyboard hints, reads the last track, loads album artwork and cached media, initializes faces, creates the scene, sets up the timeline, controls, viewer, gestures, ranges and project I/O. `setupBeta` contains later editor features despite its historical name.
3. `setSong` decodes the supplied song or the bundled demo, analyzes it and builds the beat grid. A monotonically increasing request counter protects the active song during asynchronous work. It recalls media and the recovery record, saves the outgoing desk, cancels the previous scan and switches identity. The file-derived ID, demo ID and fresh collected-project ID have separate workspaces.
4. State comes from an explicit project, an existing local record or fresh defaults. `prepare` in `src/modules/outputs.js` normalizes profiles. Missing older controls are migrated and cues beyond the audio are removed. Imported project history starts separately. `applyDesk` restores the view after layout. A fresh song without supplied lines can start a local vocal scan. The demo contains example timing and a test instrumental.
5. `loop` requests animation frames. `display` and `render` act on one transport position, current preview state and dirty flag. `mark` requests a repaint. A paused project can update without starting playback.

## Editing paths

- The authoritative timeline is `state.cues`. Each cue contains six ordered panel choices and an incoming transition. Resolve the active cue with `levelAt`. A cue holds until the next cue or track end. The first starts at zero. `picked` tracks a range or multi-selection separately from the playhead. A pin protects the cue from generated and grouped edits.
- `dispatch` receives arrangements from artwork clicks and number keys. Perform calls `place` at the current frame. Multiple selected cues receive edits on unpinned targets. Ordinary playback can audition a live arrangement. A paused single edit changes the selected or current cue. A future MIDI adapter can dispatch the same choices after converting device values to catalog indices.
- `src/interface/timeline.js` owns track rendering and pointer gestures. `src/modules/edit.js` handles selection, clip bounds, movement, ripple planning, copies, variations and snap candidates. `src/interface/output-range.js` owns the separate delivery band, its snapping, trim and commit/cancel. `state.range` is the work area. Output trim is stored on the profile.
- `src/modules/sequence.js` merges the baseline recipe with section behavior. `chooseSection` splits overlaps. `sequence` keeps protected and out-of-range cues, then walks section and pin boundaries. Pace, repeat cooldown, changes, weights and seed determine image choices. Nearby detected attacks may attract a cue. Direction sampling has its own random stream. The section's mix can change surface intensity at render time.
- A normal edit takes a snapshot with `before` at gesture start, updates state while dragging, marks frames dirty and commits with `save`. Use `done` or the matching selection/refresh path to update clip icons and visible controls. `history` replaces the state object, so reacquire profile and cue references. Rebuild the output inspector if a referenced profile changes. One agent plan also creates one undo boundary.
- `src/modules/creative.js` validates allowlisted operations on a structured clone. The editor supplies decoded duration and attack times. CLI editing operates on the archive and preserves media. See [Extensions](EXTENSIONS.md) for the difference between these environments.

### Arranging from beta.25

- `src/modules/blocks.js` projects ordered cuts into half-open intervals. `packed` rejects overlaps and verifies each pin including its end. It creates holds for openings. `gap:true` means writable time. Its frame displays the preceding panel choices or cover at zero. `auto:true` identifies generated choices. The Generated bin is derived. Custom names and value arrays live in `state.savedLooks`.
- `src/interface/timeline.js` snapshots a pointer gesture once. All subsequent drop previews derive from that snapshot. `applyBlock` commits only on release. `src/interface/score.js` uses the same frame scale and magnet for song sections and point or interval markers. A selection is local to one lane. An insert never extends the audio.
- `src/modules/structure.js` owns section ranges, stable IDs, bracketed headings and timing links. `identify` migrates existing material. `retimeText` maps a corrected sheet to retained anchors. `sheetText` projects current rows and labels to editable plain text. An explicit draft takes priority. `structureFromSheet` retains existing musical offsets when the heading stays with the same passage. Musical and vocal onsets are independent.
- `updateSong` resolves targets on commit and refreshes holds before writing the journal. A missing target or protected boundary sets `link.issue`. A manual placement releases the moved link. Section copies generate new lyric IDs. A link to a beat stores the chosen analysis frame. Marker and lyric links use stable IDs. Word indices are local to a line.
- `sequence` plans writable ranges before generating. Split each range on section boundaries. Keep manual decisions in Fill mode, always preserving pins and links. Selection can also pass a set of explicit clip indices. Repeat samples the first chorus, Variation reuses its settings, Independent uses the later section. These are generation rules. No background process overwrites subsequent manual choices. The album adapter supplies panel count, image identities and names.

## Audio, lyrics and type

- `Transport.decode` derives peaks and transients. `analyze` in `src/modules/analysis.js` creates N edit-frame records with 240 stereo trace values, 80 frequency bands and five level values per frame. `waveform` draws the timeline's bars, peak plus RMS, three bands or spectrogram. `plot` draws a selected visualizer in the artwork. These are independent selectors.
- `src/modules/lyrics.js` extracts supplied text, reads timed sheets and document text, extracts scan lines and settles each line between neighbors. A line's frame and end are absolute frames. Its word starts are relative fractions. Scan words use seconds. Missing word timing falls back to text weights.
- `startScan` and `cancelScan` in main own the job identity. `listen` prepares audio for `src/modules/voice.js`. This worker runs the local quantized Whisper model in `models/` using Transformers and WASM in `lib/`. It processes overlapping chunks, then returns words. A new scan supersedes stale worker messages. Preserve user corrections and retain amber review flags for uncertain timing.
- `src/modules/alignment.js` pairs normalized tokens in order to anchor repeats, protects confirmed lines, and runs supplied tokens through the local decoder. Each overlapping window uses cross-attention heads, temporal median filtering and a monotone alignment path. Unreliable intervals fall back to guide times and retain review flags. Preserve original display strings. Reuse stored words when matching revised text. Timed imports can bypass inference entirely.
- `src/interface/scan-view.js` paints stage progress and an ETA once a chunk completes. The duration estimate is per stage. Cancel terminates the worker. Project changes and edits made during a job take precedence over stale results. `src/modules/audition.js` plays a limited region of the existing audio buffer with short gain ramps. The review player stops on close or transport playback.
- `assets/fonts/library.js` owns the catalog, axes, cases and local face. `letter-motion.js` under `src/modules/` measures glyphs and draws the selected behavior. `reading.js` owns normalized movement and review density. `marquee.js` provides the earlier travel plan when normalization is disabled. The renderer records hit geometry for `src/interface/type-target.js`. Reuse the same transformed baseline and measured letters for selection and playback.

## Recovery and portability

| Location | Contents and recovery |
| --- | --- |
| localStorage | Album prefix `studio.beta2.american-fable.`, current `track`, recent list, `song:<id>` journal and `desk:<id>` workspace. Theme and shortcut map use `studio.theme` and `studio.shortcuts.v1`. |
| IndexedDB | `motion-studio-media`, object store `media`. Audio, imported artwork and fonts, recovery record and fallback desk keyed by the same album prefix. |
| .avs | ZIP containing project.json, song, optional art and font. Built-in layered art, undo history and private workspace layout stay in the installation or browser. |

`src/modules/recovery.js` writes the synchronous song journal immediately and coalesces IndexedDB recovery writes after 220 ms. History in memory has a 120-entry undo limit. The recovery copy retains up to 20 entries per stack within a size limit and reuses those stacks only when project data matches. A failed journal write marks the recovery record as fallback. `saveDesk` coalesces workspace changes, handles typed drafts, saves periodically during playback and attempts a flush on hide or page exit. A different browser profile, hostname or port creates another storage origin. Keep a collected copy for handoff.

The project browser in `src/interface/projects.js` delegates file actions to `main.js`. Each working project has an ID and one audio source. Template, starter, duplicate and snapshot openings allocate a fresh working ID. `src/modules/versions.js` serializes writes per ID and keeps twelve entries under `versions:<id>`, retaining the first. Rapid saves coalesce within 30 seconds. Entries include art and font references. A version can recover a lost edit while its source audio is still present. Versions and templates use local browser storage and are separate from portable files.

`packProject` writes version 1, surfaceRevision 2, album, state, rate, optional decoded frame count and file metadata. Byte entries have fixed names. `openProject` validates the opening cue, ordered frames and panel vector before loading. Older pre-revision projects migrate the historical Ink name, visualizer index and stock texture settings. Beta.22 adds the optional frames field. Audio length after decode still determines editor duration. [SCHEMA.json](../SCHEMA.json) describes revision 2. Preserve unrecognized additive fields when working offline.

## Outputs and delivery

`setView` selects wide, both or tall. `delivery.other` names the second board, even for a square or landscape custom format. `focusSide` and `activeId` identify the inspected board. `delivery.queue` lists checked files. Empty means the active output or pair. `paired` keeps both Apple crops together. `syncScope` refreshes size labels, focus, scope and the range. `cardBank` reuses visible renders and schedules small background thumbnails. `outputPanel` rebuilds per-profile controls when focus changes.

`prepare` initializes profiles. Each local framing axis is numeric or null, with null inheriting `delivery.shared`. Numeric actor or type overrides live in `profile.own`. `actorSettings` routes writes. `resolved` creates the board-specific render state, including crop, caption permission, timing and loop policy. `validate` reports warnings and blocking issues. `job` creates the file specification. `exportPanel` reviews jobs and `renderSet` executes them. See [Rendering](RENDERING.md) for frame mapping and encoding.
