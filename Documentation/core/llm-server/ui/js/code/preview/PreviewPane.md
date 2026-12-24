# PreviewPane

`core/llm-server/ui/js/code/preview/PreviewPane.js`

The live preview beside the editor, a
[ResonantView](../../resonant/ResonantView.md) of its own in the surface's
`.ce-preview` place: an address box with Reload, Developer tools, Open in a
tab and Close preview, over the place the project's browser tab is parked in.

That tab is a native view drawn by the main process over the page
([CodePreviewService](../../../../../code-preview/CodePreviewService.md),
[TabPreviewManager](../../../../../browser/TabPreviewManager.md)), so the pane
only reserves the place (`.ce-preview-slot`) and reports where it is, through
the chat's [PreviewSlot](../../chat/turns/PreviewSlot.md) pointed at the
surface's preview API.

## Stepping aside

A native view covers whatever the page draws under it. So while something of
the page must show there, the pane reports its place as not visible and the
view hides:

- quick open ([CodeTools](../CodeTools.md) calls `setCovered('quickopen', on)`);
- one of the app's dialogs (`.lm-overlay` on `<body>`, watched here: rename,
  delete and unsaved-changes confirms).

## Methods

- `new PreviewPane(host, { preview, alsoObserve, handlers })`: `preview` needs
  `rect(rect)`; `alsoObserve` are elements whose resizing moves the pane
  without resizing it (the editor beside it); `handlers` are `go(address)`
  (Enter in the address box), `reload()`, `devtools()`, `popOut()`, `close()`.
- `show()`, `hide()`: the tab is parked in the pane, or its view is hidden.
- `setCovered(reason, on)`.
- `setAddress(address)` (left alone while the user is typing in the box),
  `setLoading(loading)`, `setNote(note)` (a line shown where the tab would be:
  a preview that could not start).

## Markup

`.ce-preview-bar` (`.ce-preview-address`, `.ce-actions`) over
`.ce-preview-stage` (`.ce-preview-note`, `.ce-preview-slot`).
