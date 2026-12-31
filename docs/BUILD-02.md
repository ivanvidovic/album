# 02 · Prepare and share American Fable

## Start without a recording

Normal launches start in a silent rehearsal. Returning users can open it via Song map → American Fable. The supplied 36 lines are in their original order. The six headings are editorial guesses based on blank lines. Adjust them in Lyrics. The 3:30 duration gives each line a roughly 5.8-second rehearsal slot. No part of that timing has been approved.

Choose + Look beside any section or line. A line inside a section can take over from that section. Use Clear to release an assignment. Fill gaps populates open intervals. P on the timeline pins both ends of a shot. A fixed pin can prevent an assignment following the vocal, so leave flexible assignments unpinned. Inspect warnings after a text or timing change. Ctrl Z undoes an edit.

## Records

Use **Projects → Include in Records** to curate the local shelf. The rehearsal is the only project included at first. The instrumental demo stays in Studio. Browse settings control an independent shelf of 3 to 30 editable example projects. Swipe, wheel or use arrows. Select Play record. Drag the disc to scrub, tap the artwork to immerse, and tap again to return. The sliders icon opens settings. Browse has seven layouts and remembers Classic, Torque, Elastic or Flywheel per layout. Player has Gatefold, Iris and Sleeve. Rotate manually or leave automatic orientation enabled. The controls follow the browser’s viewport and available sensor events. Records uses the local library on this device. Each selected sleeve opens its own project. Save as project duplicates an example. Returning to Studio keeps the selected recording and edits.

## Outputs

Release queues YouTube, Canvas, both Apple frames, Reels and Feed. Social selects six social sizes. Loops selects Canvas and the Apple pair. Packages preserve manual trims. Other outputs use a work range if present. Social sizes then favor a suggested hook. Loop sizes favor a chorus and respect format duration limits. YouTube retains its range. Review crops, platform limits and lengths for each format before export. Presets are starting points. Rehearsal video is silent. Local encoder support depends on hardware and operating system.

## Share and finish

Give Jonny the full extracted app or its ZIP and your latest Ctrl S project copy. Open the .avs via Ctrl O. Autosave is specific to the local browser profile and address. Keep versioned copies. The bundled Untimed.avs opens a clean rehearsal separately. External project copies include the project audio and any custom art or font. Share only with authorized recipients.

03 begins with the actual recording. Save a copy, then use Song map → Attach audio. This opens a separate project and proportionally maps the provisional edit onto the new duration. Review the local recognition pass against the vocal, including repeated lines, entrances, pauses and the final lyric exit. Confirm Jonny’s required lockups before pinning. Check all trims and render a short proof before the master.

## Technical map

src/modules/rehearsal.js builds and retimes the draft. awaitingAudio marks the placeholder. IDs persist in project.json. A mapBound cue references its line or section via link.id. flowMap rebuilds eligible spans around protected work. followLinks reports blocked or missing targets. inspect() includes cue IDs and lineAnchors. src/main.js owns the shared Transport, project library, output packages and Records bridge. src/records.html is an internal view loaded into an embedded document. It samples the shared clock and renderer. Its inactive covers use cached previews. It has no independent project store or music.

## Beta 28 review

Click artwork to inspect. Drag across checkboxes to add or remove formats. Drag from empty grid space for a rectangle. Shift selects a range, Ctrl or Command toggles items. Right-click a format to copy framing, timing or content to the selection. Drag trim ends to resize, the middle to move, and hold Alt to skip snapping.

Click a warning for opening-frame and safe-area previews. Apple formats share timing. Review both crops before approving the pair. Changes to the reviewed settings can reopen an advisory. Blocking errors require correction. The silent rehearsal has one Awaiting audio status until a recording is attached.

Use modified clicks in Projects for batch pinning and in Looks to copy several Looks from the context menu. Help offers task guides on the open project and an isolated Quick Tour. Keep release QA outside the production toolbar.
