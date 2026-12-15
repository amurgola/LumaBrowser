# DigView

`core/palette/ui/js/DigView.js`

The palette's "Dig deeper" pane: the question, the model's answer streaming in,
the places it looked at, and the "Continue in chat" and "Back to results"
buttons. Fed by [DigDeeper](../../DigDeeper.md) events through
`paletteAPI.onDigEvent`. It writes the dig variables of [PaletteApp](PaletteApp.md)'s
view; the pane's markup (`#dig` in [palette.html](../palette.md)) binds them.

## Methods

- `new DigView({ api, onOpen, onBack })`, `attach(view)`.
- `DigView.initialState()`: `digging`, `digQuery`, `answer`, `answerState`, `sources`.
- `handlers()`: `cite`, `digChat`, `digBack`, registered on the palette's view.
- `start(query)`: shows the pane with a waiting line and calls `api.dig(query)`.
- `stop()`: hides the pane and calls `api.digAbort()`.
- `handle(payload)`: `context` stores the chips by tag and lists them under
  "Places it looked at" (rows from [PaletteTemplates](PaletteTemplates.md));
  `delta` and `done` redraw the answer; `error` shows the message, or, with
  `noModel`, explains that no chat model is set up yet.
- `openSource(row)`: opens a listed place through `onOpen`.

## Why

The answer is a list of parts: runs of text (bound as text) and, for an `[S1]` or
`[C2]` tag with a known place, a small "open" arrow button titled "Open <name>",
so model output never becomes markup. Documentation tags (`[D1]`) have nothing to
open and are dropped as they stream. Any other tag with no chip stays as typed
while streaming (it may be half written) and is removed from the finished answer.
Parts are keyed by position, so a streamed delta rewrites the text that grew.
