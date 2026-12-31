# Album Visualizer Studio

This is the editable release of v0.2.0-beta.48.13 for the Dustin Kensrue American Fable Visualizers project. Open this directory as the project root. For Records changes see docs/DESIGN.md and run tests/sleeve.cjs. Preserve the albumCover identifier independently of export selections. Keep this guide and the docs beside the source when handing off the project. There is no build step for the browser app.

## Beta 48.13

- Find Night Bloom at the top of Examples. Personal duplicates stay in Projects.
- Preview the current lyric in Type. Adjust linked values on aligned scales across the inspectors.
- Pick Looks visually in Song Map. Open Timing Link from the timeline or Song Map.
- Compare motion curves in Records. Circle keeps the saved transition ID. Interface grain uses Fine.
- Keep the record inside the sleeve while Grid covers gather or spread.

## Beta 48.12

Keep valid Records IDs including zero. New profiles use Grid and Slide. Keep the library shell stable across tabs and view sizes. See docs/BETA-48.12.md and tests/library4812.cjs.

## Beta 48.11

See docs/BETA-48.11.md. Keep the lettering outside the artwork masks. Practice must use an isolated copy of Night Bloom. Preserve the private master and the independent example library.

## Beta 48.10

See docs/BETA-48.10.md. Preserve the standalone Night Bloom project, the private import path and the thirty existing Records examples. Check the preview before promoting to the live root.

## Beta 48.9

Read docs/BETA-48.9.md. Keep the example print renderer independent of American Fable photography. Verify both sides of each layout boundary with tests/wall489.cjs. The Mac recovery test uses fixtures and requires no actual permission changes to the installation.

## Beta 48.8

See [interaction notes](docs/BETA-48.8.md) and [verification](docs/TESTING.md). Use the input handler for parameter changes. The visual offset on the handle must never become part of the saved value. Keep the Browse layout stack independent of the sleeve transition to Player.

## Beta 48.7

Read [Studio playback and Records](docs/BETA-48.7.md). Keep the Studio display raster stable across transport changes. Use a single forward clock and its reverse for the sleeve and disc. The preview ink grade belongs exclusively to Player. Preserve the original pattern plate and export paths. Check [the release tests](docs/TESTING.md) with isolated browser profiles.

## Beta 48.6

Read [the Records notes](docs/BETA-48.6.md) and [playback checks](docs/TESTING.md). Keep Grid controls out of the layout. Preserve the shared clock for cover motion and the actual audio position for lyric and artwork timing. The live caches are optional and bounded. Exports continue through the original offline path.

## Beta 48.5

Read [Song Map and Records](docs/BETA-48.5.md) and [verification](docs/TESTING.md). Keep the reversible movement in src/records.html coupled to the existing parent clock. The Song Map view in src/main.js navigates original frame IDs and reuses the cue linking and pin rules.

## Choose the shortest path

| Task | Read first | Entry point |
| --- | --- | --- |
| Make looks, animate panels or set output crops | [Creative operations](docs/EXTENSIONS.md) | `tools/studio.mjs` or the `studio` export of `src/main.js` |
| Edit blocks, section tags or timing links | [Architecture](docs/ARCHITECTURE.md) | `src/modules/blocks.js`, `src/modules/structure.js`, `src/modules/sequence.js`, `tests/arrange.cjs` |
| Trace a song, a selection or a saved edit | [Architecture](docs/ARCHITECTURE.md) | `src/main.js`, `src/modules/recovery.js` |
| Change playback, a material, a transition or an encoder | [Rendering](docs/RENDERING.md) | `src/modules/renderer.js`, `src/engine/` |
| Adjust an interaction or layout | [Interaction rules](docs/DESIGN.md) | `index.html`, `src/interface/` |
| Add a visualizer or prepare generated artwork | [Extensions](docs/EXTENSIONS.md) | `src/extensions/index.js`, `src/modules/extensions.js` |
| Inspect a portable project | [Project schema](SCHEMA.json) | `project.json` inside the .avs ZIP |
| Check a proposal | [Plan schema](tools/plan.schema.json) | `tools/example.json`, `studio.preview` |
| Verify a change or cut a build | [Testing](docs/TESTING.md) | `node --test tests/studio.test.mjs tests/resin.test.mjs tests/master46.test.mjs` |

## First actions

1. For an existing song, inspect a collected .avs copy. Preserve the source. If the ZIP is the entire application, extract it first. The included demo can be collected with Ctrl+S.
2. Run `node tools/studio.mjs catalog` for the live list of actions, tuning limits, slot order, format IDs and visual styles. Run `node tools/studio.mjs inspect input.avs` to see the current structure. Node 20+ is optional developer tooling. The editor runs without Node.
3. Prefer a data plan for an edit the engine already supports. Preview it, check the changed frames, then apply to a new file or record one undoable operation in the editor. Never expect the artist to maintain JSON.
4. For source changes, check the linked documents, inspect the actual modules and test in both workspaces. Update the docs, regenerate schema files if needed and include the tests with the handoff.

## Invariants

- Use integer 24 fps source frames and half-open ranges. Always preserve the first cue at frame zero, strict time order, locked choices and unchanged panel identities.
- Treat the supplied lyric sheet, measured word anchors and display motion as separate data. Keep confirmed edits intact. Use the same reading clock in the viewport and exported frames. Preserve the shared template and starter by opening a project copy.
- Sample one audio position for both compositions. Derive every texture, drift and transition from reproducible time and seeds. Keep the display zoom, guide layers and palette out of exported pixels.
- A single click on a layer opens its controls in Compose and Outputs, even when it also focuses a different composition. Consume the click only after a drag or another explicit gesture. Check both sides of Compare.
- Keep focused format, checked exports and viewport mode distinct. Leave the queue alone when changing focus. Keep output overrides local unless the artist links them.
- Keep the neutral UI independent of album colors. Use the existing compact controls and visible choices, avoid hidden dropdowns and layout movement.
- Preserve older files, media and autosave keys. Keep existing style IDs and the legacy Peel reader. Never embed executable code, credentials or service configuration in a project.
- Keep the artist's files local. Do not upload art, recordings, lyrics or projects or initiate paid generation without explicit authorization. No paid provider ships enabled. A request to generate a proposal or preview carries no permission to spend.
- A second layered album still needs its own scene adapter. Follow the documented dependencies before changing album IDs, panel counts or masks. A new full-frame visualizer has a smaller supported extension point.

Studio renders the owner's supplied assets. Check the intended sharing scope before publishing the repository. Source and media in a static site are retrievable by visitors.

## 02 handoff

Read docs/BUILD-02.md before changing song timing or Records. The 36 supplied lines are local project data. Never infer approved timing from the placeholder waveform or treat a provisional heading as client direction. Keep the rehearsal and demo available. Preserve line and cue IDs through edits. Check both the inspector and player after changing the drawing path.

## Beta 48.4

[Current Records controls, output previews and waveform changes](docs/BETA-48.4.md)

Check the new browser suites in docs/TESTING.md. Keep the master, saved project IDs, Studio waveform and shared screen transition intact.

## Beta 47

[Lyric Flow, passage review and transition placement](docs/BETA-47.md)

Open **Compose → Lyrics → Find Difficult Passages** to hear a fast passage. The clean master uses Adaptive and centered transitions. Open **American-Fable.avs** with Ctrl O for a fresh copy if Studio restored your last edit.

## Beta 46

Read docs/BETA-46.md for the recorded master, source comparison and reusable plate controls. Keep the separate rehearsal ID. Run tests/beta46.cjs and tests/export46.cjs on the extracted release. Regenerate a clean project with node tools/collect-master.mjs followed by a new filename.
