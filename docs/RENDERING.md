# Frame and delivery reference

## Sky registration · Beta 48.8

The panoramic print is 1,431 pixels wide after its photographic margins are joined. At the default wind the 5,590-frame master travels 4,332.08 pixels. Layering adjacent generations of clouds would repeat an edge 39.08 pixels away. When the mismatch is small, sample a single moving print over an integer number of turns. This corrects the master to 4,293 pixels of travel across the entire song. Evolution changes the opacity of cloud banks on a periodic envelope. The opening frame retains the source pixels.

The correction is symmetric under wind reversal. It has a smooth shoulder and a bounded relative range. Zero wind, journeys well away from a complete turn and the default short Canvas loops keep their previous path. Sample the same panorama, seed and time in the worker and immediate paths. A new source or length invalidates the look-ahead by the existing cache key. The actual audio, export interval and output resolution stay independent of cloud placement.

## Studio Auto and Player color · Beta 48.7

Auto measures both canvases independently at display density. It applies the same limits during playback and editing. The long edge is bounded at 2,560 pixels and area at approximately 3.69 million pixels per view. Full keeps its larger zoom allowance. When frame cost rises, Auto can thin cloud sampling and skip intermediate letter updates. The song clock still selects the current artwork and lyrics.

Visible Studio playback can use the same three-frame sky queue and ten-impression transition queue used by immersion. Each result must match its frame and settings. The sky is shared when both views request the same phase. The software preview can reuse a fitted print while artwork and text advance. An output change, crop, cue or material change invalidates it. Offline encoding uses the original rendering path.

Player presets use the cover sampler's OKLCH lightness targets with separate treatment for each thread. Preserve Album Artwork's sampled colors, custom ink, and Standard. Skin has its own full-color and quiet bitmap pair. A separate correction for small thumbnail art lifts midtones and reduces thread shadow. Pass the preview flag only from the appearance gallery. Generated panel textures use the original print grade.

## Live immersion in Beta 48.6

The 24 fps song clock selects each due frame. The renderer avoids a second cost-based delay while immersed. Adaptive chooses one backing budget at entry. The software path budgets 409,600 pixels on slower machines and 786,432 otherwise. Hardware WebGL budgets up to 2,073,600. Native retains the previous upper limit. The display aperture follows the screen independently. Under sustained load Adaptive skips extra between-frame compositing and samples the lyrics at fractional audio time on each artwork frame. Extra updates return once render time recovers.

The sky queue samples up to three future frames. A second queue handles up to ten foreground impressions for a nearby placed Tear, Ink or Brush. The queue uses the actual boundary and existing field, including tuning and seed. Each result is valid for one frame. Missing data takes the ordinary immediate path. Unused workers expire, and the renderer releases pending foreground work on resize. Presentation never waits for a worker.

Live WebGL reads the opaque artwork directly in the final pass. The top-down upload is addressed in the opposite Y direction from a framebuffer. Offscreen output retains the two-pass path. CPU export and source-frame calculations remain independent of live preview quality.

## Live playback in Beta 48.5

Cache glyph metrics by context and font, and discard stale measurements when fonts finish loading. Limit live letter compositing to the affected artwork region. The audio position remains the source of the fractional letter frame. Hiding lyrics should stop those updates.

Adaptive playback can reduce cloud sampling when the measured rendering cost stays high. The noise coordinates and animation phase are shared across sampling densities. Native inspection, travel and export retain full sampling. Check frame intervals separately from audio interruption counts.

## Live lettering in Beta 48.4

The interactive crawl and scroll may sample fractional source time between artwork ticks. The viewer uses a bounded background and foreground cache for the sky clip and landscape occlusion. Release those layers when the canvas changes or a full draw disables live lettering. The CPU preview can reuse its print treatment while playing at Auto or Light. Export, capture, static inspection and stored edit points use their existing authored timings. The existing passage clock owns transitions between workspaces.

## Coordinate systems

| Space | Units | Owner |
| --- | --- | --- |
| Source time | 24 integer frames per second. End excluded. | `Transport` in `src/engine/audio.js` |
| Main artwork | 1920 × 1080 | `albums/american-fable/project.js` and the scene adapter |
| Tall mount | 1080 × 1920, landscape origin shifted by (−420, 426) for shared elements | `framing` and tall layout in `src/modules/renderer.js` |
| Output | Profile pixels, crop rectangle, frame zoom and horizontal/vertical position | `board`, `resolved` and `localFrame` in `src/modules/outputs.js` |
| Viewer | Fitted CSS rectangles with a common translate and scale | `src/interface/viewport.js` |
| Encode time | 24 or 30 fps as chosen by the profile | `renderFilm` in `src/modules/export.js` |

`board` chooses the tall mount for aspect ratios below 0.9. It computes an inscribed area and offsets. `framing` applies scale around a pivot defined by X/Y. At 100% output scale the translations have no effect. Use this same inverse transform in `artwork.hit`, drag logic, guides and type targets. The responsive viewer transform is outside this coordinate system. Never sample the transformed DOM for delivery.

## One frame

1. `display` samples the audio clock, determines whether a repaint is due, then gives the same frame to both renderers. `viewState` derives each profile. Previewing a work area can override the sky period on an untrimmed board. An output audition temporarily sets range, silence and looping, then restores the former position and playback state.
2. `output(dest, scene, tall, forceCPU)` allocates the drawing surface, material mask, drive, registration and impression caches for one destination. Its `draw` wrapper warms the raster path on the first invocation. Preview canvases can be replaced when quality or profile changes. Release the old instance. A thumbnail or export can be offscreen.
3. `sample` in `src/engine/cycle.js` resolves the cue and its predecessor. The first cue has no incoming animation. The time available for an incoming transition is limited by the next cue and end. `poseAt` resolves stagger directly. Other treatments produce patches using `impressions` and `transfer`. A live choice can substitute a value vector in preview or a quick take.
4. The artist's scene loads preprocessed paper, panorama, sun, masks, photo tiles, road, car and print resources. The renderer mounts the background and clips the moving sky, draws rear type, places masked mountain impressions with registration jitter, then draws the road and vehicle. Tall uses its own mount and mountain stretch around the horizon. The fast poster path preserves the opening cover under its eligible conditions.
5. Imported flat artwork fills the board with a proportional cover crop. A selected visualizer calls `plot` instead of drawing layered mountains. `loopFeatures` wraps its history for loop outputs. Foreground lettering, when enabled, follows the appropriate board layout.
6. `style` in the frame renderer resolves surface values from settings, cue overrides, local style and section intensity. On a loop return these can interpolate toward the opening treatment. The surface stage receives the frame, period and visible panel IDs.
7. `src/engine/compositor.js` runs the WebGL 2 path. `cpuSurface` in `surface.js` supplies the fallback. A lost or unavailable GPU can trigger a CPU rebuild. Keep exposure math consistent across both. Preview quality changes sample resolution. Export allocates at the requested output dimensions.

## Transition and surface ownership

| Module under src/engine | Responsibility |
| --- | --- |
| scene.js | Cue lookup, seeded hash, identity mapping, bit mask of changing slots and stagger timing |
| techniques.js | Canonical 12 presets, tuning limits, seed variants, tear mix and the old Peel reader |
| transfer.js | Changed panel jobs, bounds, cached reveal fields, ink front and pixel mixing |
| paint.js and direction.js | Dry brush, loaded brush and roller. Store angle, spread, signed offset and roll on authoring. |
| tear.js | Strips through scraps from paper geometry. Roughness and tearMix are separate. |
| imprint.js and organic.js | Overprint, engraving, burn, paper sampling and organic field sources |
| field-worker.js | Precompute eligible upcoming fields. The synchronous path also works on a seek. |
| turn.js and turn-worker.js | Coalesce live rotation updates. Final values and renders use the resolved direction. |
| registration.js | Repeatable subpixel movement inside fixed cutouts. Smooth cyclic sampling and legacy stepped motion. |
| surface.js | Print and film cadence, square material coordinates, panel seed offsets and CPU treatment |

`identity.js` maps image indices that use identical source material. In the bundled album the Cover → Cliffs change mask is 42, which means slots 1, 3 and 5. Bits are zero-based. Never burn, wipe or re-seed an unchanged photo just because a cue changed. The return blend must also account for an opening or ending cue already in transition. Preserve the mask silhouettes and use the material's reveal geometry.

Print refresh uses an integer number of impressions over a cycle. Film samples the edit frame. Both use the same physical clock across preview and delivery. Each mountain can add part-specific texture, wiggle and seed overrides. Preserve square paper units when changing crops, output resolution or mask sampling. Portrait output should never squeeze flecks.

## Shared master

The original paper, sky, sun, mountain plates, road and truck supply every American Fable format. The portrait layout extends the paper and crops the sky uniformly. The land, sun and truck preserve master proportions. The orientation change samples one camera path with per-format controls. The type layer remains in the editor and in outputs that opt in. Records has a separate lyric switch tied to the current project. A pinned still is only used for static renders. Keep the live preview cache out of exported frames.

## Loop behavior

- The renderer samples the half-open interval [start, start + count). It writes exactly count source frames at 24 fps. The final displayed frame is one sample before the seam. Appending frame zero adds a visible hold.
- Canvas can hold the opening look or follow cuts. With cuts enabled, `closing` computes a bounded return window from cue spacing, transition length and duration. A Cut or Stagger uses ink for the closing impression. The first sampled state may itself be mid-transition. Full song edits keep their authored cuts.
- `sky.js` finds a low-contrast connected seam in the photograph. `cloudPress` uses phase, travel, offset, seed and evolution to vary the moving panorama. A zero travel rate holds the strip. Changing duration must preserve cloud proportions and spatial variation.
- `drive.js` and `ink.js` control road perspective, stroke variation and rigid car pose. `setDrive` compensates phase when speed or spacing changes during interaction. `roadTravel` and `loopPose` handle wrap. `registration.js` cycles the independent panel jitter. The stored wiggle amount converts to pixels at 0.03 px per unit.
- `marqueeRuns` spaces phrases along a common strip, pacing their center crossings from cue timing. The renderer supplies the full export interval so entry and exit use the correct horizon gates. Draw behind the mountain silhouette. Type bounding geometry is published only to the interactive overlay.

## Export path

`validate` checks dimensions, format rules and encoder requirements before dispatch. `job` builds a name with track, output, dimensions, fps, codec, inclusive last source frame and applicable flags. The selected queue is normalized and Apple crops travel together. `renderSet` in `src/modules/batch.js` resolves each output independently and advances per-file and aggregate meters by delivered frames.

`renderFilm` snapshots state and draws an independent output per job. Target count is round(source count × fps / 24). Source index is floor(target index × 24 / fps), capped to the last source frame. Repeated source samples during 24 to 30 conversion are expected. The default single download or batch ZIP starts after rendering. An explicitly chosen folder uses verified per-file writes. The receipt can request a download again.

| Route | Behavior |
| --- | --- |
| Browser | WebCodecs AVC, supported audio encoder and MP4 muxer. PNG uses a lossless ZIP without audio. Large outputs depend on browser memory. |
| Local | `local/studio.go` on loopback. The browser still renders pixels. It sends begin, optional audio, sequential RGBA frames, then finish or cancel. The local process checks the origin and session token for writes and pipes input to FFmpeg. The completed download URL points at a temporary file. |
| Quick take | `src/engine/take.js` captures the wide preview through a separate encoder for up to six seconds and can include live changes. It has its own controls and lifecycle. |

Refer to [Testing](TESTING.md) for decoded-file and seam checks before a release.

## Vocal timing and motion

At 24 fps each line spans [frame, end). Resolve relative word positions against that span. The default `normalizeLyrics` setting shares this clock across Hold, Scroll, Marquee, Words, Ball and Press. Hold can linger briefly in a free gap. Scroll hands focus between nearby vocals. Word-based effects use each onset. The karaoke disc is drawn at the tangent of the active word, using measured cap height and available headroom. The print texture travels with the marker. A line's last word has no further jump.

For Marquee, `readingStrip` builds one measured strip using each glyph's width and overhang. A single scale fits the reading density, down to 80 percent of the measured size. Word anchors define permissible positions near the top of the arc. `readingPath` joins them at near-constant velocity with rounded speed changes. The configured speed is a target. Actual timing, masks and entry and exit gates constrain the result. Delivery trims omit whole words outside their ranges. The cached plan depends on the line data, font load revision, geometry and delivery window. Replace a changed starts array instead of mutating it in place. Keep display normalization out of source and project timing edits.

### Arrangement data

At unassigned cuts the engine holds the preceding image identities or the cover. The editing stripes never enter an output. The renderer samples tags at source time. No lyrics suppresses the lyric layer and Heavy texture multiplies the section treatment. Resolve timing links before export. These are edit decisions, independent of output frame rate.

## Interactive phase

The live view passes motionFrame from elapsed transport frames and a per-song offset to the sky, drive, paper and edition renderer. The motion clock survives the paused entrance to Records. Lettering follows the actual song frame. Play Range, offline output and stills omit motionFrame and use their authored source intervals. Lowdrag Narrow uses face 18. Face 17 remains available for previously imported user fonts.

## Beta 43 artwork

The American Fable adapter prepares barePaper from neighboring paper once at load time. The original PNG stays untouched. brand.js draws the artist and album with measured ink bounds, separate lettering and an anchored emblem. The optional boolean delivery.profiles[id].brand defaults on for YouTube and off elsewhere. Brand is independent of lyric visibility. Arc rise is a display pose, never an export time adjustment.

src/modules/brand.js accepts a font family and line metrics, an SVG path string in d with a uniform scale, or glyphs keyed by character with d and advance. These are developer assets. No SVG document, editor plug-in or executable project content is loaded. The adapter does not create font files.

The optional state.layerMotion map addresses sky, sun, lyrics, landscape, drive and brand in master coordinates. Offsets x and y and relative scale can be static or modulated by an existing peak, rms, bass, mid or high band. The sun carries its arc. Default projects omit the map and retain their authored transforms. src/interface/vinyl.js accepts an immutable base and seed recipe. The color library, stem controls and depth editor are separate future work.

## Beta 48 Canvas

The Canvas renderer resolves the cover sample at coverFrame or zero. The trim drives phase only. Ignore live cue previews, signal overlays and older cut-following flags on this board. The other formats retain their song-time sampler. Natural waveform material is prepared as two opaque, forward-facing plates. Each bar samples its own source coordinate while drawing in the moving frame. Only curved bars subdivide.
