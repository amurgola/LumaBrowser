# StreamView

`core/llm-server/ui/js/chat/stream/StreamView.js`

The live turn on screen. Its answer body is bound to the `liveAnswer` scalar of
the live turn's own [TurnView](../turns/TurnView.md) and fed by a stream sink (55 ms throttle, markdown with the
choices fence cut, selection guard: all in ResonantJs) whose flushes are
written by [HtmlPatcher](../../dom/HtmlPatcher.md) (the sink's `patch`
option), so settled blocks keep their DOM nodes and only the changed tail is
rebuilt. While the sink runs the
markdown is rendered with `{ streaming: true }` (see
[StreamingMarkdown](../../markdown/StreamingMarkdown.md)). A MutationObserver on
the body's whole subtree (the patcher usually edits inside the growing block;
a flush the fade missed would re-fade everything since as one late arrival)
polishes each repaint in the same task, before the browser paints:
[StreamImages](StreamImages.md) carries images over and
[StreamFade](StreamFade.md) fades in the words that just arrived. A table in the answer is a grid
([ReplyTables](../tables/ReplyTables.md)) that the patcher keeps in place and feeds row by row. A 55 ms pass redraws
the rest of the turn view from the message (the reasoning pane, collapsing it when
the answer starts; the tool chain, whose steps keep their elements so spinners never
restart; artifacts; sub-agent cards) and keeps the scroll position in step, and is
skipped while the user selects text in the live turn. Before the first word the
body shows the pulse, with a status line after it when one is set.

## Methods

- `append({ replace }?)`: retires older turns' chips, Edit button and editor (their
  views' `choices`, `editable`, `editing`), renders the live turn, gives its view the
  `liveAnswer` render transform and a new sink, and paints the pulse; `replace`
  re-attaches after the user browsed away and back, carrying on from the text
  streamed meanwhile (the message's content, which the sink matched all along).
- `turnEl()`, `turnView()`, `write(text)`, `rewind(n)`, `endSink()`,
  `scheduleRender()`, `cancelRender()`.
- `showStatus(text)`: the line after the pulse before the first word, drawn at once
  ('' for the bare pulse).
- `settle(body)`: stops observing, moves the live answer's grids into the
  static body that replaced the live one (`ReplyTables.carry`), and lets fades
  and images still running carry on there.
