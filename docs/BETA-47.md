# Beta 47 • Lyric Flow

Extract the folder into a new location. Stop the earlier Studio server and launch **Launch Studio.bat**. Check **beta.47** in the editor. The server's banner retains its earlier version. This is a private build containing the supplied recording, lyrics and artwork.

## First Listen

Open **Compose → Lyrics → Lyric Flow**. Click **Find Difficult Passages** and listen to the first fast verse. Choose **Compare**, then **Precise** to compare the two passes on one cover. Hold **Shift** to isolate the reference. Choose **Adaptive** again to return to the initial treatment.

The saved workspace can reopen a previous project. For the clean Beta 47 arrangement, use **Ctrl O** to open the included **American-Fable.avs** as a new copy. Existing projects keep saved motion until you choose a flow preset. New masters start with Adaptive. Selecting a preset turns on scrolling lyrics for the project. Individual output switches still apply. Spotify Canvas stays silent and lyric-free.

## Choosing a Preset

| Preset | What to listen for |
| --- | --- |
| Adaptive | A gentle change of pace at the pickup into a fast verse and the return to a held note. |
| Relaxed | A wider reading window that spreads changes in speed over more of the phrase. |
| Precise | Words passing closer to the center as they are sung. Fast phrases can travel faster. |
| Steady | Less speed variation within a phrase while retaining the vocal timing. |
| Anticipation | More of the next phrase visible ahead of a quick entrance. |
| Hold & Recover | Longer holds on the ends of phrases with movement during available pauses. |

The planner uses measured glyph widths, individual word positions and the space between lines. It computes a forward path in half-frame steps and samples that same path for playback, scrubbing and export. Each starting preset keeps the master typography. **Timing** adjusts Sync Window, Look Ahead, Smoothing, Reading Hold and Pause Recovery. **Type Adjustments** is optional extra relief for dense passages. Tighten Tracking starts at zero, Minimum Scale at 100%. The existing master fit still applies.

Changes stay with each preset in the current scope. Reset restores the active preset. The master applies everywhere unless a format has its own choice. A section takes priority within its time span and eases into the adjacent timing. Relink clears that local choice. Selecting a format moves preview focus while preserving the export queue. Ctrl S collects settings with the song.

## Reviewing a Passage

- Use the arrows for the previous or next warning. Warnings use phrase density, duration, overlap, travel speed, changes in speed, word position and available recovery time. They are suggestions for listening. The timing map is still an editable first pass.
- The loop includes 1.5 seconds on either side where available. The rate button cycles through 1×, 0.85×, 0.75×, 0.5× and 1.25×. The preview changes pitch along with speed. Done restores the preceding transport position, loop range and zoom.
- **Set Reference** takes a snapshot of the current flow. Choose a different preset or adjust the timing to see both on one frame. Onion Skin sets the reference opacity. **Hold to View** or **Shift** shows only the reference. Word Marker tracks the current word. Peak indicates the fastest sampled speed at word anchors, expressed as angular travel on the sun arc. The reference, markers and inspection speed stay out of exports.
- To fix an actual timing error, open the line itself and adjust the word anchors. Changing a preset keeps the lyric text, word times and audio intact. Line review opens beside its trigger and can be dragged by its header. Double-click the header to restore placement.

## Transition Placement

Use **Compose → Motion → Transitions** or click a transition symbol on the timeline. **Centered** splits new transitions across both clips. A 32-frame transition uses 16 frames on each side. **Start at Cut** places the entire transition after the boundary. **End at Cut** places it before the boundary. The frame readout shows the available time. Adjacent transitions share a short clip and leave the cut in place. A straight cut has no blend. The opening clip controls the default for future transitions. Previously saved cues without placement keep their start alignment.

The listening timeline remains monochrome and static on new projects, with the optional appearance controls available separately. See [Beta 46](BETA-46.md) for recording and asset notes.
