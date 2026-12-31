# Verification and releases

## Beta 48.12

Run node tests/library4812.cjs with Playwright. This exercises live elements in a temporary profile with local fixtures, including narrow viewports, reload, saved zero values, isolated preview storage, reduced motion and rapid switches. See [the release notes](BETA-48.12.md).

## Beta 48.9

Run the 48.8 checks and the following with Playwright and CHROMIUM_PATH.

- Run node tests/wall489.cjs against the local server. It samples all Grid layout pairs, the first and last frame of each trip, mid-flight stacking order, retargeting, rotated displays, scrolled tiles, duplicate sleeves and reduced motion. It also checks clean Studio focus and three animated sample prints.
- Run node tests/grid485.cjs and node tests/sleeve.cjs for live playback, interactive controls and cover continuity. Compare Grid's top and bottom rows just before and after switching from a scrolled Grid to Top and Horizon.
- Run node tests/launch489.cjs on Unix to test the Mac recovery command in a directory containing spaces, quotes and shell punctuation with simulated Intel and Apple Silicon processes. Verify the extracted ZIP retains the Unix executable bits. Test the actual Finder launch separately on a Mac.

## Beta 48.8

Use a local server with a fresh Chromium profile. Set CHROMIUM_PATH and optionally STUDIO_URL. Run large media suites individually. Use a scratch directory with ample space for the browser profile and local encoder.

- Run `node --test tests/*.test.mjs` and `node tools/schemas.mjs --check`. Check project structure with `node tools/studio.mjs inspect American-Fable.avs`.
- Run `node tests/sky488.cjs` and `node tests/plates486.cjs`. Check source alignment, master and short loops at reversed, stopped and positive wind, worker output, seeks, seed and offset. Inspect the first clouds left of the sun. Run `node tests/export46.cjs` against the local launcher for two short encodes.
- Run `node tests/tactile488.cjs`. Check the Sky slider with touch, wheel, Shift, typing, rapid changes and reset. Check both sides of the switch, interruption, keyboard, reduced motion, view sizes, layer order, Original Skin, album scope, repeat and rotation. Set AVS_SHOTS to an existing folder for local screenshots.
- Repeat the previous Grid, transport, artwork, immersion, preview and project upgrade tests. For the upgrade run, AVS_ARCHIVES may point to folders b47, b48 and b482 through b487 containing the original portable projects. Verify the saved lines, sections and Looks after each import.

## Beta 48.7

Use a fresh local profile and run large browser tests sequentially. The launcher runs at 127.0.0.1 on port 51842. CHROMIUM_PATH selects the browser. AVS_SHOTS can point to an existing temporary directory for inspection.

- Run tests/preview487.cjs with Canvas, then with GL=1. At 2048 × 1088, compare the paused and playing edges of the left title, road and car. Check both backing sizes, 100% framing, worker activity, pause and the single audio source. Check manual quality modes independently.
- Run tests/composition487.cjs for a saved late frame with a scrolled timeline, mute reversal and keyboard restore, stored layout choices, all four screen shapes, disc alignment and both gallery themes. Inspect the return sequence and the final handoff.
- Run tests/inks487.cjs and tests/pigments483.cjs. Inspect both played and unplayed detail, especially Trace, pale skin highlights and neutral gradients. Compare the thumbnail print separately.
- Repeat the Grid, Records, immersion, sleeve, passage, continuity, timing, transport, Song Map and output checks below. Set AVS_ARCHIVES to a local folder of prior versions for tests/upgrade481.cjs. The upgrade suite now includes b486.
- Run node --test tests/*.test.mjs and node tools/schemas.mjs --check. Verify the portable master and both test encodes. Compare archive contents and the source tree before handoff.

## Beta 48.6

Use a fresh, private browser profile and the local launcher. Run the timing pass separately from other browsers. Set CHROMIUM_PATH when testing an installed Chromium. Capture screenshots with AVS_SHOTS pointing to an existing temporary folder.

- Run tests/plates486.cjs. Compare the live WebGL output with offscreen output before and after resizing. Compare prepared and immediate Tear, Ink and Brush pixels.
- Run tests/immersion486.cjs. This takes roughly four minutes. It plays American Fable through the last change and into its final second, switching lyrics off at 106 seconds and back on at 204. Check for a single audio source, consistent backing size, forward progress and a clean return. The logs give median, 95th percentile and maximum times in milliseconds. Use GL=1 to exercise software WebGL.
- Run tests/grid485.cjs and tests/records484.cjs. Verify the full Grid height, scroll, keyboard movement, reduced motion, a click during lift, reversal, and both arrow buttons in every other layout. Inspect the actual centered cover as well as the credits.
- Recheck tests/overlay485.cjs, tests/clock484.cjs and tests/passage.cjs. Verify the neutral Studio timeline, the appearance gallery, Slide, the album-specific Looks and saved projects. The upgrade test includes b485 when available.
- On the target machine, compare frame intervals in Adaptive and Native using the same screen size and graphics configuration. Watch the sky and the ridge during the printed changes with lyrics visible and hidden.

## Beta 48.5

Use a separate Chromium profile on the local server. Run the browser suites sequentially when memory is limited. The 48.4 checks below still apply with one click for Grid playback and disc retraction for Slide.

- Run tests/grid485.cjs for all fourteen paths between Grid and other layouts, hover release, reversal, shared playback and responsive transport alignment.
- Run tests/overlay485.cjs for immersion, reverse travel, toolbar retrieval and collection selection.
- Run tests/song-map485.cjs for section selection, seeking, Look assignment and clearing, keyboard dismissal, demo access and both themes. Include tests/beta46.cjs for Rehearsal and portable reopening.
- Set AVS_ARCHIVES to the parent of archived releases for tests/upgrade481.cjs. It checks the available folders through b484.
- On the target computer, check the sound of direction changes and listen through a dense verse while watching frame time. Repeat in Native and Adaptive. Check both pointer and touch, including the browser's fullscreen overlay.

## Beta 48.4

Use a clean browser profile and the local server. Run heavy project imports serially. The Playwright suites accept CHROMIUM_PATH and the new tests accept STUDIO_URL. Keep the 48.3 checks below.

- Use tests/viewport484.cjs to measure board heights, centering, native scale, repeat selections, queue integrity, rapid switching and resizing.
- Use tests/records484.cjs to check the shared menu, reference edges, toolbar, 31 records, scroll return, Slide in both directions, cancellation and narrow layouts.
- Use tests/motion484.cjs to check all four waveform paths, static Standard bars and pigment registration on both sides of the playhead for every Salmonid.
- Use tests/clock484.cjs for lyric updates between picture frames, unchanged voice, muted scrubs, reverse and forward audio nodes, held silence and release. Compare hardware playback on the target output device as a separate listening check.
- Run tests/passage.cjs, tests/sleeve.cjs, tests/compare.cjs and tests/continuity.cjs for shared artwork, reversal and touch checks. Run tests/collection.cjs and tests/labels.cjs for settings and portable custom labels.
- Check tests/listen481.cjs on a complete pass and tests/export46.cjs for recorded and silent exports. Use tests/upgrade481.cjs with AVS_ARCHIVES for older projects.

## Beta 48.3

Use a fresh local browser profile for automated tests. The browser checks need Playwright with Chromium. Set CHROMIUM_PATH for a custom binary. The older release sections below document the UI at each release. The current Player replaces the earlier Studio theme controls.

- Run `node --test tests/*.test.mjs`, `node tools/schemas.mjs --check` and `node tools/studio.mjs inspect American-Fable.avs`.
- Run `node tests/player483.cjs` for output zoom, graph selection, overlay geometry, theme previews, per-album restoration, preferences and shortcuts. Run `node tests/anchors483.cjs` for the exact shared panel corner on six viewports.
- Run `node tests/transport483.cjs` for Studio and Player pointer accuracy, vinyl frame times, forward and backward dragging, repeat and loop independence. In Studio, disable Snap for a direct pointer measurement. Re-enable it to check edit targets.
- Run `node tests/pigments483.cjs` and `node tests/prints481.cjs` for actual pixels, both themes, Skin sheets and finish combinations. AVS_SHOTS can point to a local temporary directory for screenshots.
- Exercise `player481`, `player482`, `passage`, `compare`, `sleeve`, `continuity`, `interaction481`, `listen481` and `export46` in tests with Node. Use the .cjs extension. Check Browse, immersive entry, return and reversal with continuous audio. The steady Player should stop requesting frames after pause and settling.
- Run the prior-project checks below. The portable import test also accepts a b482 folder. Use the same local origin when checking preference persistence.
- Verify hardware output separately on the intended playback device. Browser time, transport, source counts and UI frame intervals cannot establish physical speaker delay or GPU presentation time.

## Beta 48.2

Run the Beta 48.1 checks below and `node tests/player482.cjs` against the bundled server. Check the Compact row at 320–2560 px, then test both waveform styles, Next, swipe, automatic advance and navigation during Tide. Compare both directions of the Studio, Browse and immersive transitions against 48.1. Include a reversal during travel, paused playback and continuous audio.

## Beta 48.1

Run `node --test tests/*.test.mjs`, `node tools/schemas.mjs --check` and `node tools/studio.mjs inspect American-Fable.avs`. Verify eight sections, eight picture changes and unchanged lyric anchors.

With the Studio server running on 51842 and Playwright installed, run each browser script with Node in a fresh test context.

- `tests/interaction481.cjs` covers Max, Escape, history, Favorites and tab geometry.
- `tests/player481.cjs` covers paused swatches, repeat, dragging and audio resumption.
- `tests/prints481.cjs` compares the 80 combinations of finishes, unplayed treatments, themes and material types.
- `tests/listen481.cjs` exercises full-song playback, tracking source continuity and thumbnail activity.
- `tests/upgrade481.cjs` opens Undertow. Set AVS_ARCHIVES to the parent of b47 and b48 release folders to include their original .avs files.
- `tests/saved481.cjs` requires those archives to run the previous UI versions against one temporary browser library before upgrading twice.

## Beta 48

Run `node --test tests/*.test.mjs` and `node tools/schemas.mjs --check`. With the local server running, `node tests/beta48.cjs` covers one-pass auditions, longer durations, hovered tracks, the appearance gallery, imports and local reports. `node tests/art48.cjs` compares actual Canvas pixels across a cue override and changed cover frames, checks the four new print loops, and tests scratch release and Escape. Run `node tests/export46.cjs` with FFmpeg and ffprobe available for real encoded excerpts.

## Records checks

With the local launcher running and Playwright installed, use an isolated browser profile for these checks. Set CHROMIUM_PATH to a local Chromium executable if needed.

- `node tests/beta45.cjs` checks the original pixels, quick toggle, saved overrides, all 20 tuning values, preview rollback, sidebar scrubbing, Player and instrumentals.
- `node tests/touch45.cjs` checks hold, tap, cancel and reactivation at three compact viewport sizes.
- `node tests/scrub44.cjs` checks bidirectional seeking, dragging past both boundaries, running and paused release, color coverage, preset selection and return to Studio.
- `node tests/beta44.cjs` checks guides, brush selection, batch duplication, Trash, timeline previews, a printed cover, scrubbing, color sets, immersion and return. Set REVIEW=1 to capture review images.
- `node tests/guide44.cjs` checks precision framing, release with Alt and both preview overlays across all twelve formats.
- `node tests/wave44.cjs` compares incremental and complete renders after 101 playback steps and checks the woven print.
- `node tests/editions.cjs` checks editable examples, signed-off still frame, PNG size, lyrics availability, playback and portable restore.
- `node tests/collection.cjs` checks the saved shelf, playable examples, direct return, audio source continuity and frame-accurate output handles.
- `node tests/sleeve.cjs` compares the settled square from Canvas and YouTube and reverses the shared color transition. Check the first trip after a cold reload in both themes.
- `node tests/passage.cjs` checks a live canvas round trip and reversal.
- `node tests/continuity.cjs` checks wide, portrait and phone layouts with touch enabled.
- `node tests/density.cjs` checks all formats with reduced motion. Set TEST_DPR=2 for a dense display or GL_TEST=1 to exercise WebGL. Set FORMATS=youtube,canvas to limit the run.
- `node tests/labels.cjs` checks all five designs and reopens a portable custom label in a fresh browser context.

## Automated checks

Normal use requires the extracted application and a browser. These developer checks are optional. From the project root, run the following with Node 20+.

```sh
node --test tests/studio.test.mjs tests/resin.test.mjs tests/master46.test.mjs
node tools/schemas.mjs --check
node tools/studio.mjs catalog
```

The tests cover schema freshness, deterministic generation, atomic rejection, pins, paint direction, tear mix, image identities, cyclic textures, framing independence, paired delivery, duplicate extension IDs, a mock art budget and archive round trips. They use synthetic media bytes for archive integrity. No paid service or audio download is used. If controls change, edit the source catalog and schema generator, run `node tools/schemas.mjs`, inspect both JSON files and rerun the checks.

For browser checks, launch Studio and use a development environment with Playwright and Chromium. Run `node tests/browser.cjs`. It starts a fresh browser context at http://127.0.0.1:51842/ by default. Set STUDIO_URL to the local launcher address if different. CHROMIUM_PATH optionally points to a compatible executable. The script checks single-click car, road and sky controls on both sides of Compare in each workspace, both themes, 325–1520 px layouts, focus vs queue, separate crops, scroll restoration, centered actual pixels after pan and resize, refresh, Fit and fullscreen. It uses Canvas 2D. Repeat the visual tests without the canvas query on a WebGL machine.

Run `node tests/projects.cjs` with the same local server and browser setup. Its fresh browser contexts cover phrase and word audition, thumbnail loading, favorites, templates, project copies, versions, portable round trips, recovery after loss of both current records, narrow layouts and theme changes. It uses only the demo. The Node suite also covers repeated lyrics, alignment path recovery, short cues, word onsets, marquee trims, karaoke landing poses and version retention.

## Release checks

| Exercise | Expected result |
| --- | --- |
| Drop a recording, paste matching words while scanning and change tabs. Cancel a second pass. | The view updates in the background, preserves spelling and confirms a cached match. Cancelling leaves the previous timeline intact. |
| Check a held vowel and a fast line in all six modes. Use Loop line, listen to one word and confirm. | The active line follows the vocal. A karaoke hop arrives with the next word. The last word rests. A later alignment respects the confirmed change. |
| Trim across a line in Marquee. | Only intersecting words are on the strip. Check the two clear horizon frames and the direction of travel. |
| Extract into a fresh folder containing spaces. Start the included launcher. | Project, fonts and song load locally. Version and launcher agree. No missing source, worker or art files. |
| Change the inspector, scroll, switch modes twice, hide and reopen it. | The switch stays still. Each mode resumes its scroll position. The same playhead and chosen view remain. |
| Compare with either output active. Middle-drag far off center, click the percentage, pan again and double-click blank paper or stage. | Both board bounds are centered as a group. Readout is 100% for the active output. Fit restores visibility without changing crops. |
| In both sidebar modes, click each layer on the other side of Compare and then click empty paper. Repeat during playback. Drag the car, then drag the sky with output scale above 100%. | One click opens controls for the clicked layer and board. Empty paper dismisses them. The sidebar mode and queue stay put. Dragging moves the car or the crop with no extra click. |
| Select a car, sky, road or panel. Press Numpad decimal twice. Double-click type. Press F and Esc. | Selection frames and returns, text enters editing and fullscreen remains independently accessible. |
| Drag a slider outside a palette, wheel it and reset it. Switch between fonts with different axes. | Pointer capture survives. There is one undo step per gesture. No slipping targets or stray tooltips. |
| Check one format and click another. Adjust the Canvas crop, select the other board, then return. | Checked state, active card, crop and range are independent. Selecting either Apple crop for delivery queues the pair. |
| Edit an older .avs, add media, change a shortcut, save a draft and refresh. | Pins, lyrics, art, font, shortcut, timeline and desk survive. Test recovery by removing the primary journal only in a throwaway test context. |
| Run the example plan on an unpinned copy of the demo. Reject an invalid final operation. | Preview leaves the song intact. Applying valid changes in the editor takes one undo. CLI refuses to overwrite the source. |
| Play a short Canvas loop with a non-divisible frame count, slowly moving clouds, car and one pinned look. | Test several passes. Verify the wrap in motion, compare seam movement with adjacent frames, check print cadence and grain at 100%. |
| Export a short H.264 file with audio, then PNG and a multi-output job. | Progress is per file. One download starts after the render. File names describe the formats. Download again works. PNG contains one image per target frame. |
| Test a 30 fps social output and a large master where the target system supports them. | Source lyric timing and track length remain stable. Check orientation and grain scale, codec, audio and duration. |

Use ffprobe on downloaded movies to check dimensions, frame rate, count, codec and streams. A silent three-second default Canvas has 72 displayed source frames at 24 fps. For a batch, also inspect each nested ZIP. Decode several frames. Validate at least one distant sky detail, a masked panel edge, moving specks and the first and last lyric gates. For visual comparisons use matching print settings, seeds, timeline, delivery size, viewer quality and display scale. The browser or driver may enhance video outside Studio.

## Packaging

1. Update the displayed build in index.html and local/studio.go, package.json, README, changelog and AGENTS.md. Use the next semantic prerelease identifier. Keep persisted data keys independent of the build number.
2. If the Go launcher changes, use gofmt and compile local/studio.go with CGO_ENABLED=0, GOOS set to windows, darwin or linux and GOARCH set to amd64 or arm64. Output to local/studio-OS-ARCH with .exe on Windows. Use `go build -trimpath -ldflags="-s -w -buildid="` with the corresponding -o path. Keep the Windows FFmpeg binary and license notices.
3. Zip one versioned root directory. Include dotfiles, all media, fonts, masks, licenses, models, portable launchers, agent docs, schemas and tests. Exclude working copies and credentials. Extract and compare every member, then run the packaged launcher and tests.
4. For a static repository deployment, retain index.html, .nojekyll, albums, assets, src, models, lib and licenses. The agent and test files may remain in a private development repository. The supplied .gitignore excludes the desktop binaries, launchers and local projects. Keep all paths relative and review permissions for the distributed art and fonts. Test the actual repository subpath before sharing a URL.

### Arrange regression

Run `node tests/arrange.cjs` with the same local server as the other browser checks. The test covers drag, replacement, reorder, open holds, free trim, range pinning, split, lyric edits, section resize, markers, Fill gaps, a custom Look, timing links, undo and restored project state. For a separate long-form test use an authorized local song. Verify headings never appear on screen, corrections survive realignment and the start and end frames of a pinned Look survive generation.

For the Sleeve transition run `node tests/passage.cjs` with a local server running and Playwright installed. Run `node tests/compare.cjs` to measure both zoomed exits and `node tests/help.cjs` to complete the guided practice tour on a disposable demo. Try a fast reversal during active playback and check the shared header in portrait and landscape on real hardware.

Run node tests/beta42.cjs on the local server for the Lowdrag rehearsal, range gestures, live sky sampling, lyric sync, Gatefold reversal and Browse shortcuts. The cloud check reads the uncropped texture. Display timing and color management still depend on the machine.

## Beta 43 release checks

Run node tests/beta43.cjs with the local server active. Repeat with GL_TEST=1 for the browser graphics backend. This checks both sidebar themes, per-format brand overrides, audio and canvas identity, mid-move reversal, desktop, phone and ultrawide apertures, a mock edition, Browse and Studio return. Set REVIEW=1 to save diagnostic screenshots in the test machine's /tmp directory. Use tests/beta42.cjs for the cloud, lyrics, trim and Gatefold regression cases.

## Beta 46

Run npm test and node tools/schemas.mjs --check. With the Studio server running, use node tests/beta46.cjs to exercise the master, physical plate controls, undo, save, reopen, cover export, editable sleeves and proof palettes. Use node tests/export46.cjs with local FFmpeg and ffprobe to verify short YouTube and Canvas outputs. Keep the recording local.

## Beta 47

Run node --test tests/*.test.mjs and node tools/schemas.mjs --check. Against a local launch, run tests/beta47.cjs with Playwright and CHROMIUM_PATH set to a compatible browser. Run tests/beta46.cjs, tests/export46.cjs, tests/sleeve.cjs and tests/beta45.cjs on the extracted build. Check the supplied recording and the clean .avs separately. The project changes include only flow and transition settings.

See [GitHub Pages checks](GITHUB-PAGES.md) for public playback and swatch tests. Verify private imports in a separate browser profile and keep the project files outside the repository.
