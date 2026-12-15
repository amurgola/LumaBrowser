# RunDetailView

`extensions/ext-test-harness/ui/RunDetailView.js`

An expanded Test Harness run as ResonantJs pieces, placed inside the
[RunListView](RunListView.md) row.

## Members

- `MARKUP`: assertions (`Assertions:`), the tool-call timeline
  (`Tool Calls:`), notes (`Notes (Manual Review):`), `Final Response:` in a
  `<pre>`, the `Conversation Log (n messages)` fold and `Error:`; each part
  only while it has content. Values are text, never HTML.
- `TEMPLATES` (`thAssertion`, `thToolCall`, `thNote`, `thMessage`): a
  `Passed` / `Failed` badge with name and detail (first 100 characters); a
  tool call (iteration, tool, params JSON cut to 80, duration, `ok` / `err`);
  a note with its data as text or indented JSON; a message with the role class
  `th-conv-msg--system|assistant|user` and `System:` / `Assistant:` /
  `User/Tool:`.
- `parts(run, detail)`: the properties a run row carries for the detail
  (`assertions`, `toolCalls`, `notes`, `finalResponse`, `messages`,
  `messageCountText`, `error`), all empty without a detail. Assertions fall
  back to the run row's stored JSON.

The inline `style=` attributes of the old markup became classes in
`panel.html` (`.th-tool-iteration`, `.th-tool-params`, `.th-tool-outcome`,
`.th-assertion-detail`, `.th-detail-block`, `.th-run-error`) with the same values.
