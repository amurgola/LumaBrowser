# CardHead

`core/llm-server/ui/js/setup-ui/CardHead.js`

The head of a Setup card (LLM, Server Info, Visual grounding, Image, Music) as a ResonantView over its markup in llm-tab.html: the status pill's words and tone, and on a card that saves, the "Saved." note beside the pill that shows for a moment after a save.

## Markup it binds

Every card pill in llm-tab.html is marked this one way (the Image and Music cards' former CardPill marking is gone): the pill carries `res="pillText" res-style="pillTone"` and keeps its `luma-badge accent` classes; the note is `<span class="defaults-saved" id="…SaveNote" role="status" res-display="saved" style="display: none">Saved.</span>` just before it. The view mounts on the pill's parent (`.card-head`) the first time it is used.

## Methods

- `new CardHead(doc, pillId)`.
- `pill(text, tone = '')`: tone `''` or `accent` (the pill's own look, written in the page), `ok`, `warn`, `bad`, `muted` or `danger`, added as a class beside `luma-badge accent` (the card head's CSS colours `warn` and `bad`).
- `flashSaved()`: shows "Saved." for `SAVED_MS` (4 s); a second save starts the wait again. `hideSaved()`.
- `flush()`: the head shows every write made so far (tests).

## Globals

None.
