# Beta 48.10

## Night Bloom by Soft Relay

Open [Night Bloom](https://ivanvidovic.github.io/album/?demo) and press Space. This original 40-second instrumental starts with a botanical print. The 96 BPM score drives the movement of the flower and its spectrum. The lyrics are original text timed to the instrumental.

- At 0:05, the bass enters. The glass petals open and the first complete line lights up one word at a time.
- At 0:10, the warm Ember print takes over. Try adjusting Outer petals and Heart under Motion, or change the texture in Surface.
- At 0:15, Pollen combines six layer choices. The gap in the lyric track is intentional.
- At 0:20, Iris introduces the chorus. Motion on chorus switches to a moving word marker. Turn that option off to direct the lyric treatment yourself.
- At 0:25, Lumen opens. At 0:30, the earlier palette returns. The last five seconds resolve to the opening Look.

Open Song Map to select a section or lyric. The eight Look cues, four markers and ten lyric lines are editable. Compare YouTube and Canvas in Outputs. Use Brand to control the artist and title for each format. Open Records to see the square sleeve, play the track and enter immersion. In Browse, enable Example Projects to hear the existing collection.

## Projects

A fresh profile opens Night Bloom. Studio keeps a separate project ID for the new demo. Save a copy with Ctrl+S or Command+S before clearing browser storage. Import the .avs on 48.10 or later to work on an independent copy. The art is drawn by the app from the project parameters. The file contains the project and instrumental. There are no American Fable images, stems, lyrics or fonts embedded in the file.

The previous demo is available at [The Open Road](https://ivanvidovic.github.io/album/?legacy-demo). The legacy artwork loads on demand. The private American Fable recording stays outside the public release. Open your own copy through the project picker. The desktop package also supports the master from Song Map.

## Checks

Run npm test and node tools/schemas.mjs --check. With Playwright installed, run node tests/bloom.cjs to check all twelve output formats and the project round trip. Run node tests/pages.cjs with demo, records and rehearsal separately to check startup and switching. Use tests/sleeve.cjs and tests/wall489.cjs on localhost to check Records. The optional tests/bloom-export.cjs needs the desktop server, FFmpeg and ffprobe. STUDIO_URL selects the local port. Use only disposable browser profiles for tests.
