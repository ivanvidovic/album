# Creative operations and extensions

The supported authoring interface is local and versioned. An agent needs access to this folder or to the loaded page. There is no remote listener for arbitrary edits or paid image service. A collected .avs file holds data and media. It never registers plugins.

## Edit an archive offline

Run the following in the application root with Node 20 or newer. The artist can continue to use the Windows launcher without Node. Collect a demo copy as input.avs to try this example.

```sh
node tools/studio.mjs catalog
node tools/studio.mjs inspect input.avs
node tools/studio.mjs preview input.avs tools/example.json
node tools/studio.mjs apply input.avs tools/example.json variation.avs
```

The CLI prints JSON. Preview and apply report changed cue frames, protected frames and resulting control values. Apply creates a new .avs with exclusive creation and keeps media bytes. Drag that copy into Studio to play it. The CLI works with version 1, surface revision 2, the current album, a 24 fps timebase and the standard project entries. Collect older projects once in Studio to migrate. When an older file omits duration, inspection reports null and edits cannot extend beyond the final known cue. Beta.22 adds frames on collection. The offline tool limits decompressed entries to below 650 MB each, metadata to 32 MB and total content to 800 MB.

## Work in the running editor

With the app loaded, import the same ES module as the page. The API is for trusted automation in that page's origin. For a browser automation driver run this within the page context. Preserve the current document base when deployed in a subfolder.

```js
const {studio} = await import(new URL('./src/main.js', document.baseURI))
const current = studio.inspect()
const plan = {
  version: 1,
  album: current.album,
  ops: [
    {op: 'settings', values: {texture: 62, grain: 9, wiggle: 25/3, wiggleHz: 10}},
    {op: 'frame', id: 'canvas', scale: 108, y: -8},
    {op: 'queue', ids: ['youtube', 'canvas']}
  ]
}
const proposal = studio.preview(plan)
console.log(proposal.changedFrames, proposal.result.framesByOutput)
```

Once the intended change is authorized, call `studio.apply(plan)`. It validates again, pauses playback on change, commits the result with one undo snapshot and refreshes the active inspector, clips and previews. An invalid operation leaves the source alone. The editor rejects applies during conflicting gestures, recording, modal review and export. A preview holds no reservation. Reinspect after any intervening edit. No call starts export or sends media.

### Plan protocol

Use [the plan schema](../tools/plan.schema.json), [the example](../tools/example.json) and `studio.catalog()`. One plan has version 1, the current album ID and 1–256 operations evaluated in order. Frames are integers. UI names and saved transition IDs can differ.

| op | Inputs | Semantics |
| --- | --- | --- |
| look | frame, one of name or values, optional transition parameters and pin | Insert or edit a cue. Six indices in slot order, each 0–4. The opening cue has no incoming transition. |
| transition | frame and the fields to change | Modify an existing unpinned cue at that exact frame. Preserve omitted controls. |
| generate | from, to, seed, optional pace in seconds, changes, cut, span | Regenerate cue starts in [from,to). Preserve opener, pins, out-of-range cues and section rules. Maximum one hour per operation. |
| settings | values object | Apply allowlisted shared values. Existing output overrides still take precedence. A wiggle value of 25/3 represents 0.25 px. |
| visual | id | Select a built-in or registered visualizer. Zero returns to layered collage. This also deselects an imported cover. |
| frame | id, any of scale, x, y | Set supplied axes locally for one format, even if previously linked. Scale 100–240, offsets −100 to 100. |
| queue | ids | Replace the checked formats in catalog order, pairing Apple crops. Empty returns to the active output. |

A transition can use cut, span (2 frames up to the song length, with visible extents constrained by adjacent blocks), seed and strength. Strength uses that preset's units and limits. For tear, set tearMix from 0 for strips to 100 for scraps. Brush, loaded and roller accept angle 0–359 and spread 0–180 in degrees. The authoring helper stores the sampled offset. Pinned cues cannot be overwritten by another operation. Existing Peel cues can still be read.

The generator uses the same sequencing code as Auto. Inside Studio it uses detected attacks. An offline .avs has no attack cache, so the CLI uses the seed and recipe without attraction to attacks. Compare and apply in the same environment. A held look continues until the next cue. When a section must return to a specific image, place or pin that cue at the end. Use `visual` with id 0 when authoring looks over an active imported cover or visualizer.

`inspect` returns copies of parameters, current cues, a changed-panel bit mask, section boundaries, queue, effective crops and lyric count. It omits audio samples, actual lyric text, credentials and binary assets. A bit at index i means the slot's physical image changed from the previous cue. The first cue has a zero mask. The programmatic controls deliberately cover a subset of editing. Use the normal editor for lyric review and encoding.

## Add an audio-driven visualizer

Create a trusted ES module under `src/extensions/`. For example, save this as meter.js.

```js
export const meter = {
  id: 1042, name: 'Paper levels',
  draw({ctx, width, height, theme, level, band}) {
    const pitch = width / 42
    ctx.fillStyle = theme.main
    for (let i = 0; i < 40; i++) {
      const h = height * (0.01 + 0.62 * band(i * 2) + 0.06 * level(1))
      ctx.fillRect((i + 1.14) * pitch, (height - h) / 2, pitch * 0.72, h)
    }
  }
}
```

Import it into `src/extensions/index.js` and include it in the exported visuals array.

```js
import {meter} from './meter.js'
export const visuals = [meter]
```

Choose a unique permanent integer of at least 1000. Reordering files leaves registered IDs intact. The module also loads in Node for the catalog, so defer DOM access until draw. Reload Studio and regenerate both schemas with `node tools/schemas.mjs`. Looks, thumbnail rendering, both compositions, the creative API and export use the same registry.

Drawing is synchronous and trusted. The context is a Canvas 2D drawing surface with a theme background and caller transform. Save and restore any nested transforms, close paths and avoid changing the canvas dimensions. Use the provided width, height, frame, frames, theme, level(index, age) and band(index, age). Age is a nonnegative number of edit frames. Level indices 0–4 represent peak, RMS and three bands. Band indices are 0–79. Gain and loop history are resolved by the host. Derive motion from frame, never wall time, network access or mutable frame order. A missing ID keeps the original setting, previews with Contours and blocks normal export until resolved.

## Artwork provider boundary

`createArtSession` in `src/modules/extensions.js` is an adapter contract. No external provider or paid request is wired in. The adapter implements `quote(request, signal)` returning an integer maximum USD cost in cents and `generate(request, {maxCents, signal})` returning a Blob. The request is limited to a prompt, width and height. A quote should have no charge. The default session budget is zero.

1. Run a future paid adapter inside a trusted service. Keep vendor credentials in its secret store. Supply only the authorized prompt and dimensions. Any media transfer needs separate, explicit authorization.
2. Ask the service for an estimate. Present the provider, quantity, total maximum cost and purpose to the artist. Associate approval with that exact request.
3. After approval, call the returned quote's generate method with approved set to true and the cancellation signal. The session reserves cost before awaiting and prevents quote reuse. An ambiguous failure consumes the reservation. A production service must enforce a durable budget, identity, request deduplication and cancellation independently. The in-memory guard covers one process only.
4. Decode and verify the returned PNG, JPEG or WebP before use. The helper checks the declared type and a 64 MiB size limit. Review the result before replacing artwork. Keep the result in a new file with provider, license and provenance recorded separately. Import it through the folder action as a flat cover. A new panel plate requires the matching silhouette, artboard alignment, color treatment and identity mapping. Keep generated assets local after import.

## A different layered album

Start with a new directory under albums. Provide catalog and defaults, source art, geometry, masks, canonical identities, thumbnails, hit tests and movement. The current scene exposes art, sky, banks, clip, grain, mapFor, mount, plate, mountains, show, thumb, region, highlight, cropPanel and actor. Review `src/main.js`, `src/modules/renderer.js`, `src/modules/creative.js`, the schema generator, transfer bounds, sequence slot counts, drive rows, text arc, palette placement and project import validation. These still include American Fable assumptions. Give a new album its own ID and storage namespace. The optional inspection bounds hook can supply per-object framing. Use the visual registry for a full-frame style that only needs audio features.

## Lyric display setting

The boolean `normalizeLyrics` defaults to true. It is a presentation setting in the live catalog. Preserve `lines`, their relative word starts, confirmed flags and the supplied source sheet when changing a motion style. Keep project history and media cache keys outside composition plans.

### Inspecting arrangements

The inspector also returns holds, generated flags, named Looks, timing links, section tags, notes, markers and saved arrangements. Use the stable section and line IDs for references. To manipulate a collected project beyond the plan vocabulary, use the pure modules described in Architecture and verify a separate local copy. Existing plans use the same pin protection as the editor. Keep plan changes allowlisted in both the validator and schema. Preserve all unrecognized project metadata.
