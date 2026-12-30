# MainColumn

`core/llm-server/ui/js/chat/main/MainColumn.js`

The chat column: the top bar (the conversation title, which opens its menu, and
the conversation-scoped Artifacts button), the message scroller with its
auto-follow, and the "New text" pill that re-pins it after the user scrolls up
mid-stream.

The top bar is a ResonantView (`TOP_BAR`: title button shown by `titleShown`,
text `titleText`, the Artifacts button with its `data-cm-art-count`), and the
"New text" pill a markup-less view (`jumpShown`). No view wraps the scroller:
the chat-wide Resonant owns the streaming answer inside it.

## Methods

- `build()`: also installs the [CodeBlockBar](CodeBlockBar.md) and
  [ReplyTables](../tables/ReplyTables.md) (reply tables drawn as grids) and routes
  scroller clicks to [TableSort](../turns/TableSort.md) (the turns' own buttons
  are bound in their views); scrolling and window
  resizes poke the [PreviewSlot](../turns/PreviewSlot.md).
- `titleText()`, `setTitle(text)`, `showTitle(text)`, `hideTitle()`.
- `showArtifactsButton(shown)`, `showArtifactsCount(count)` (zero hides the
  button), `markArtifactsOpen(open)` (the pressed look): the Artifacts
  button's state (`artifactsShown`, `artifactsCount`, `artifactsActive`).
- `showStaticView(title)`: a full-pane view with no composer or artifacts
  button (task and trigger runs, mode setup).
- `clearComposerBar()`, `syncActiveTitle()`.
- `pinBottom()`, `maybeScroll()`, `updateJumpPill()`.
- `revealMessage(messageId)` -> whether the turn is in the thread: scrolls it to the
  middle, smoothly (the strip's "1 ready" and the results line's "shown earlier" link).

A task's or trigger's runs view has no conversation, so its title opens that
row's menu instead.
