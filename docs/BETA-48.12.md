# Beta 48.12

## Records

First-time listeners get Grid in Browse and Slide for track changes. Records still opens in Player. Choose a different layout or transition in Records settings at any time. Each setting is read independently, including Rail and Gatefold. Existing preferences keep their original IDs. Playback position and open popovers are temporary.

Settings are local to a browser profile and site. The test site, practice session and live Studio keep separate keys. Editing one album preserves the others' appearance and label choices.

## Project Library

The dialog keeps one size at a given viewport. Projects, Examples and Trash share the same tab strip, result bounds, search position, controls and footer. Switching tabs dissolves the previous results over 180 ms. Reduced motion switches immediately. Sort and thumbnail size apply across the library. Each tab has its own scroll position. Searches and filters stay with their tab while the library is open.

Use Versions to inspect earlier saves in the same area. Save As, Duplicate and Template temporarily use the name row. Select reveals batch actions beside Import. On narrow screens scroll along the actions to reach additional commands. Undo stays in the footer. The list reserves space for square artwork before it loads.

## Verification

Run npm test and node tools/schemas.mjs --check. With Playwright installed, run node tests/library4812.cjs using a fresh browser. Run the existing project recovery, sleeve and Grid route checks on localhost. Test Preview before promotion, then verify the same browser files on the live site. Keep local master audio, project copies and native launchers in the private bundle.
