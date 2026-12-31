# Beta 48.15

## Preset selection

Hover or focus a Motion or Transition preset with the keyboard to see one short demonstration in its icon. Moving away lets it settle. Reduced motion keeps the icons still. Touch selects directly.

In Records, the chosen transition plays on the next record change. Motion still belongs to each collection layout. Picking a preset leaves the current view, sleeve, selection and playback alone.

In Studio, choosing a transition edits the selected Looks or the default. To hear a boundary in context, use the audition button or press A. Exit the preview to return to the previous playhead.

## Records settings

All eight collection choices, four motion presets, four transitions, record labels, playback controls and example controls fit together. Short landscape windows use two columns.

## Checks

Run npm test and node tools/schemas.mjs --check. With Playwright installed, run node tests/presets4815.cjs to check silent selection, icon gestures, transport, panel bounds, reduced motion and real track changes. Use tests/records484.cjs with a local Studio server to check direct manipulation.
