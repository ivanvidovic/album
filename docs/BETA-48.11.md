# Studio 48.11

## Try Night Bloom

[Open the 40-second demo](https://ivanvidovic.github.io/album/?demo) or [start a disposable practice session](https://ivanvidovic.github.io/album/?practice=quick).

1. Compare YouTube with square and portrait formats in Outputs. Watch the title split into two lines, the artist move to the corner and the stars travel along the edge. Change direction before the movement finishes.
2. Open Records from either output, then enter Immerse and return. The same letters move with the jacket. The Typography dial sets the ink strength. The animation leaves that value alone.
3. In Help, open Quick Tour. Try the flower controls, surface, visualizers and Song Map. Start at the chorus to compare a fixed line with its moving marker. Practice runs separately from the working project. Save an .avs before closing the practice tab to keep those changes.

The demo and tour use Night Bloom exclusively. Reserved factory entries are hidden from the library and Records. Independent saves, the local master, the silent rehearsal and the 30 example records keep their identities. Export uses the settled composition at each size and stays independent of the editor animation.

## Verification

Run `npm test` and `node tools/schemas.mjs --check`. With Playwright and Chromium installed, run `node tests/bloom.cjs` and `node tests/tour4811.cjs`, then `node tests/pages.cjs demo`, `node tests/pages.cjs records` and `node tests/pages.cjs rehearsal`. For a local server, set STUDIO_URL and run `node tests/sleeve.cjs` and `node tests/wall489.cjs`. Use the preview URL for testing before publishing the main site. Private audio and project archives stay out of both deployments.
