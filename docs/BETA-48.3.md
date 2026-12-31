# Studio Beta 48.3

Stop the previous Studio server, extract the whole archive to a new folder, then run **Launch Studio.bat**. Use the same browser profile and local address for your existing projects and preferences. Check **v0.2.0-beta.48.3** in Studio. The unchanged launcher still reports its own beta.25 version.

## Studio

The editor and output trim strip use the regular waveform. Existing Player themes stay available in Records. Studio never paints them into the edit timeline. Sleeve patterns, generated artwork and exported colors stay independent.

The waveform icon next to Snap cycles through **Bars → Peak → Bands → Spectra**. Shift-click moves back. Hold or right-click the icon to choose directly. Right-click the timeline itself for editing actions.

Entering Outputs centers the preview at 100%. Switching output thumbnails centers the new format at the current preview scale. Zoom manually to compare details, or use Fit to see the whole image. Changing the active thumbnail leaves framing and the export queue alone.

## Player controls

| Feature | How it works |
| --- | --- |
| 1. Neutral Studio | Return from any Player color with the regular edit waveform. |
| 2. Toolbar | The toolbar slides away on entry. Move to the top edge to bring it back. It stays while hovered and hides 520 ms after leaving. |
| 3. Retrieval indicator | Tap the centered handle to reveal the toolbar for 2.6 seconds. The artwork and timeline stay in place. |
| 4. Quick picker | Hover the waveform icon for six swatches and a gallery button in one row. The first swatch uses the cover. |
| 5. Gallery | Hold or right-click the waveform icon. The header shows the committed appearance. Hover to preview and click to keep. |
| 6. Icon groups | Browse colors, weaves, favorites and collections. Star a look, change the finish or unplayed style, or choose the scope. |
| 7. Suggestions | The row draws on recent looks, a favorite, cover colors and a discovery choice. Unused slots start with curated choices. |
| 8. Shared position | The full gallery grows up and left from the quick picker's bottom-right corner. Playback and seeking remain available. |
| 9. Album scope | **This Album** starts with the project's own setting. **All Albums** has a separate saved choice. Using Album Artwork there follows each cover while retaining weave, finish and unplayed style. |
| 10. Suggest Weave | Use the wand to try another compatible weave. A weave you choose stays selected as you explore compatible colors. |
| 11. Repeat | Click to cycle Off → All → One → Off. Off plays through the remaining records and stops at the end. All wraps the collection. Studio retains its own editing loop. |
| 12. Repeat One | The repeat icon shows a 1 and the current recording loops. |
| 13. W | Toggle Standard and the previous theme. First activation uses Album Artwork. |
| 14. G | Open or close the gallery. Escape dismisses it. |

The mosaics jump straight to each collection. The selected group brightens briefly. The gallery remembers each section's scroll position. Recent choices are independent of starred looks. Hover Finish or Unplayed to compare options without saving. Move off the preview to restore the committed look.

New projects start with **Standard**. Themed defaults are **Glaze** and **Trace**. Other finishes are Overprint, Etch and Classic. Other unplayed options are Tonal, Accent, Dither and Carbon. Skin uses the original Salmonid pigment in the same bar envelope as the other treatments. Both light and dark retain Studio's production colors.

Use Space to play or pause, Left or Right to seek two seconds, Shift with Left or Right to switch tracks, B for Browse, I for immersive view, and Escape to return from immersive view. Drag the disc in either direction to hear the recording at the speed of your hand. Release it to coast. Drag the waveform for a precise seek.

## Timing and performance

The full master supplies the timeline from the first sample through the final tail. Both views use the browser's audio output timestamp when available, with a latency estimate as fallback. Studio keeps its 24 fps editing grid and existing snapping behavior. Turn off Snap for a direct comparison against the pointer.

Compact and Tide retain the approved settings. Both waveform styles use 10.5% of the Player height, subject to the small-screen minimum. The toolbar overlays the sleeve. The screen transitions keep their own timing. Theme changes do not recreate the playing voice.

The compositor handles steady record rotation. Idle Player rendering sleeps and the hidden editor stops repainting after its transition. Slow artwork draws yield time to controls in Adaptive mode. Studio Auto adjusts preview workload. Audio and export settings stay independent. Use **Help → Performance** in Studio or **D** in Player to inspect playback. These counters cannot measure downstream speaker or Bluetooth latency.
