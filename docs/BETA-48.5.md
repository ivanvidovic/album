# Album Visualizer Studio · Beta 48.5

Extract the entire Windows ZIP to its own folder. Close the previous local server and run **Launch Studio.bat**. Check for **v0.2.0-beta.48.5** in the editor. The console has a separate launcher version. Keep this release within the project team.

## Song Map

Open **Song Map** in Studio. Playback pauses and the section containing the playhead opens. The left column shows start times, section names and linked Looks. The right column shows the selected section's lyrics. On a narrow phone the section list sits above the lyrics. The lists scroll independently.

| Click | Result |
| --- | --- |
| Section name | Read that section's lyrics without moving the playhead. |
| Time or lyric | Return to the timeline at the exact frame. Hover for the frame time. |
| A Look or **+ Look** | Replace the toolbar with small artwork previews. Hover to identify a Look. Choose one to link it to the section or line. |
| **Clear** | Remove the selected link and leave a gap. |
| Back arrow or Escape | Dismiss the Look choices. A second Escape closes Song Map. |

A linked Look follows its section or lyric when timing changes. A pin protects a position. If another link already occupies the same starting frame, edit that link first.

Use **American Fable**, **Rehearsal** or **Demo** to switch recordings. The three icons on the right attach audio to a new copy, fill unassigned gaps and switch between solid and outlined section labels. Hover for details. The original project remains in Projects when attaching a recording.

## Records

- Choose **Records settings → Grid**. Hover to lift a cover and tilt it gently toward the pointer. Click or tap once to play. The surrounding sleeves collect behind the chosen one on the way into Player. Return to Browse to spread them back into the wall.
- Use the arrow keys to select a sleeve. Up and down move by row in Grid. Press Enter to play. Previous, Play and Next sit between the title and artist in Browse and Player. **B** switches views.
- Choose **Slide** to move both prints inside the same cover while the vinyl retracts and returns. A cancelled swipe restores the original sleeve. The title fades in place a little ahead of the artist.
- Enter immersion with **I**. Escape returns to Player. The toolbar stays tucked away through the transition. To reveal it in Browse or Player, move toward the top edge or tap the short handle. The top 24 pixels respond, so the pointer can stop below the browser's fullscreen controls. The browser owns its fullscreen exit button.
- In **Appearance** (**G**), pick a collection. Its swatches remain bright while the others stay dimmed and usable. Choose any swatch to clear that highlight. **W** toggles the timeline theme.
- Drag the waveform to hear the recording follow the direction and speed of the gesture. Pausing the gesture silences the scratch. Mute applies to both the record and the waveform.

The Studio graph stays neutral. The Player retains the standard and themed transitions from [48.4](BETA-48.4.md). Studio output thumbnails still return to the centered 100% preview. Alt-click the zoom percentage to inspect native pixels.

## Playback

Adaptive rendering can simplify the moving sky on a busy machine. Native keeps full sampling. The lyric animation follows the audio clock, with reusable measurements between frames. Exports keep their original timing and rendering path. Use **Help → Performance** for frame times and audio interruptions on the playback machine.
