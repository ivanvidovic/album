# Beta 48.14

## Player

New projects and the bundled Night Bloom example open with the Standard waveform. Use W to toggle the theme and G to select a palette. Studio keeps your last choice for that record or for all records, depending on the selected scope.

## Project switching

The Looks track refreshes every thumbnail and label when a project opens. Imported projects keep their own appearance, artwork, cue timing, custom Looks and links. A later project selection takes priority over an earlier load.

## Verification

Run npm test and node tools/schemas.mjs --check. The desktop package includes the two additional recording checks. Run the Playwright tests in tests/switch4814.cjs with AVS pointing to a local project for the full round trip, and tests/wave4814.cjs for default, saved and restored waveform choices. The browser fixtures use a temporary profile and intercept network requests locally.
