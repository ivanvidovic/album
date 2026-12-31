# Studio on GitHub Pages

| Link | Purpose |
| --- | --- |
| [Studio](https://ivanvidovic.github.io/album/) | Live release |
| [Preview](https://ivanvidovic.github.io/album/preview/) | Test the next build separately before promotion |
| [Demo](https://ivanvidovic.github.io/album/?demo) | Open Night Bloom, the 40-second demo |
| [Rehearsal](https://ivanvidovic.github.io/album/?rehearsal) | Open the silent 3:30 rehearsal |

The preview is a separate copy of the web app. It begins with the same version as live. Its project library, settings and shortcuts have separate storage keys. Both URLs are public and share one web origin. Keep recordings and private project copies out of the repository.

## Open American Fable

1. Download your private .avs file. Keep it as a single file.
2. In Studio, wait for the demo to finish loading. Drop the file onto the editor or press Command+O on Mac or Ctrl+O on Windows. The first American Fable button in Song Map also opens the project picker.
3. Open the .avs and wait for the artwork, waveform and lyric blocks. Playback starts from frame zero when you press Space.
4. Refresh the normal URL to reopen your last locally stored project on the same device and browser profile. Use the folder icon to reopen a saved project. Reimporting an .avs creates a separate copy.
5. Use Command+S or Ctrl+S to save a portable copy before changing browsers, clearing site data or moving a project between Preview and Studio.

The project includes its audio. The site reads it locally. A link to Studio does not include the file. Automatic recovery depends on available browser storage. The browser version has no native encoder service.

## Test the demo

Use [the preview demo](https://ivanvidovic.github.io/album/preview/?demo) to try the [Night Bloom walkthrough](BETA-48.10.md). The regular link restores local work.

## Test the example albums

Open Records and select Browse. In settings, enable Example Projects and raise Count to 30 to show every example. The released collection uses the Undertow file for example index 28. The silent rehearsal is generated locally.

## Publish a candidate

Keep the root release unchanged while testing. Update the preview directory with the candidate runtime, including index.html and the src, albums, assets, lib, licenses and models directories. Retain relative URLs and the preview storage guard. Use only Night Bloom, the earlier practice instrumental and the 30 approved example MP3s. Never include the American Fable WAV, .avs files, local servers or project archives. Inspect the staged file list and preserve .nojekyll. Push only after checking that main is still at the expected commit.

Once Pages finishes deploying, verify the release number and both URLs in fresh browser profiles. Check playback, artwork, Records, private project import, refresh and isolation. After approval, promote the tested runtime to the root and leave the test link available. Roll back by reverting the deployment commit.

## Run offline checks

Run `npm test` for the web distribution. Two historical desktop fixtures require the earlier private release and are excluded. Use the current private suite separately to verify the recording, word anchors and timing curves.

The Playwright checks run in a disposable browser profile. They serve the local distribution at a simulated Pages address and reject unrecognized requests. With Playwright installed, run these commands from the root.

```sh
node tests/pages.cjs
node tests/pages.cjs records
node tests/pages.cjs rehearsal
```

## Editing lyrics and checking timeline colors

- The bundled lyric sheet includes the missing word at 00:34. An older, unchanged take 6b line receives the same correction on opening. Studio leaves locked lines, alternate wording and custom timing alone.
- Use **Compose → Type → Fixed** for a stationary line at its assigned time. Choose Arc or Flat. Toggle **Highlight word** or the optional four-frame **Crossfade** between adjoining lines. **Motion** recalls the previous animation.
- Double-click a lyric in the artwork. Enter commits, Escape cancels and Undo reverses a change. Select a timeline block and tap Space for transport. Space still types in a text field.
- In Player, press G and move across the swatches. The waveform keeps the last preview in the gaps and blends back to the selected appearance on exit. Clicking commits the selection.
