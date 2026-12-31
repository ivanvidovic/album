# Album Visualizer Studio · Beta 48.4

Extract the complete ZIP into a separate directory. Close the previous Studio server first, then run **Launch Studio.bat**. The editor displays **v0.2.0-beta.48.4**. The local launcher keeps its separate beta.25 banner. Keep this package private.

## Preview an output

Open **Outputs** and click the image on a format tile. The preview returns to **100%** in the center of the usable stage. Clicking the percentage or double-clicking empty background gives you the same view. The checkbox next to the image still controls the export queue.

At 100%, the regular portrait and square formats share one height. Compare keeps a 14 px gap next to YouTube and centers the pair. A very wide Stage or Custom output can reduce the common height when width runs out. Switching between a 1080 px square and a 3840 px square leaves the frame edges in the same place. Repeated rapid selections settle on the last format.

Wheel, pinch, pan or use Z for closer inspection. **Alt-click the percentage** to center the active board at one output pixel per device pixel. The live preview still has a raster budget. Use a full-resolution export for final pixel inspection. The Scale and Horizontal / Vertical controls in Outputs change the crop independently.

## Browse and Player

Move to the top edge for the toolbar. It stays visible under the pointer and retracts 520 ms after leaving. Tap the centered handle for 2.6 seconds of access. The controls overlay the artwork. Press **B** to switch between Browse and Player.

The settings icon opens the same **Records** panel in both views. A collection or motion preview uses Browse. Transition previews use Player and leave the current recording playing. Close the panel or press Escape to finish a preview.

| Group | Controls |
| --- | --- |
| Collection | Rail, Loupe, Top, Bottom, Steps, Horizon, Lens, Grid |
| Motion | Classic, Torque, Elastic, Flywheel. Each layout remembers its choice. |
| Transition | Gatefold, Iris, Sleeve, Slide |
| Record Label | Heritage, Catalog, Imprint, Split, Orbit and a custom image per record |
| Playback | Immerse After and Automatic Orientation on supported touch devices |
| Advanced | Interface Grain, Example Projects and count, Rendering Quality, diagnostics, touch and sensor information |

In **Grid**, scroll or use the arrow keys. Click a sleeve to select it. Click the selection again, press Enter or use Play Record to open it. The selected title appears below the wall. A dot indicates the playing record. Return to Browse to find that record in the collection. Brackets cycle layouts. Shift with brackets changes the motion preset.

**Slide** moves adjacent prints horizontally within the cover. The jacket stays put and the disc stays exposed. Drag back toward the start to cancel. A button change takes about 650 ms. A swipe uses the distance already covered and release speed. Track and artist fade in place on a track change. The title keeps its original weight.

## Waveform and playback

| Player change | Behavior |
| --- | --- |
| Standard to Standard | All bars ease down to the centerline and back together over 600 ms. |
| Standard to themed, themed to Standard, themed to themed | Tide, with the existing 2,200 ms timing and swipe response |
| W or the appearance toggle | Tide between Standard and the remembered theme |
| Scrub Standard | Damped playhead with stationary bars |
| Scrub themed | Damped playhead with responsive bars. Salmonid Skin travels with the stems. |

Both appearances use the same 10.5% timeline and production colors. Press **G** for the full appearance gallery. The seven quick tiles and gallery retain the same lower-right anchor. Studio and output trims stay neutral. Use the icon beside snapping to cycle the four Studio graph styles.

Player scrubbing blends short samples from the recording with directional vinyl sound. Faster movement increases the vinyl contribution. Holding still lets the sound fade. Releasing resumes the previous play state. Dragging the disc still uses the vinyl control.

The live lyric crawl and scroll sample the audio clock between picture frames. The renderer reuses the artwork behind and in front of the letters when possible. Source frames, word anchors, cues, audio duration and export timing are unchanged. This release has no project schema migration.
