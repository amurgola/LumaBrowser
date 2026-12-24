# Transcript

`ide/webview/ui/Transcript.js`

The conversation column: the page view's keyed list `blocks` in `#transcript` (drawn by kind from
[TranscriptTemplates](TranscriptTemplates.md)), kept pinned to the bottom unless the user scrolled more than 40px
away, the one-shot blocks and the live status line (`liveStatus` in `#live`, zero or one row, so `#live:empty`
hides it).

## Methods

- `Transcript.initialState()`, `Transcript.handlers(page)`: `openFile`, `stepAction`, `toggleReasoning` and
  `scrolled` (the scroller's `res-onscroll`).
- `new Transcript(view, el, grammar)`: `el.scroller` is the scrolling element.
- `push(row)`: adds a block row (gives it its `key`) and returns the live row; writes to it redraw that block only.
  `remove(row)`, `elementOf(row)` (draws, then finds the block's element by `data-block`, for layout work),
  `autoscroll()` (once per animation frame, after a draw), `hasBlocks()`, `clear()`, `trackScroll()`.
- `user(text, context)`, `error(message)`, `note(text, level)`, `artifact(title, type)`,
  `summary({ aborted, iterations, tokens, secs, tps })`: each pushes its row and returns it.
- `setStatus(text)`: the spinner line; `null` clears it. `status` holds the current text.

## Globals

Reads `requestAnimationFrame`.

## What was said (2026-12-24)

`messages`: `[{ role: 'user' | 'assistant', content }]`, oldest first, added by `user()` and `answered(text)`
([AssistantBlock](AssistantBlock.md) on seal) and emptied by `clear()`. The prompt box's editor reads it as context
([PageChatContext](PageChatContext.md)).
