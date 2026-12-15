# TranscriptTemplates

`ide/webview/ui/TranscriptTemplates.js`

The row templates of the IDE page's transcript, registered on the page view by LumaPage. The transcript list draws
each block by its `kind` (`res-use="block" res-use-by="kind"`).

## Templates

| Name | Row fields |
|---|---|
| `block:user` | `text`, `contextText` (the attached chips' labels, hidden when empty) |
| `block:note` (also the default `block`) | `text`, `level` (`''`, `warn`, `bad`) |
| `block:error` | `text` |
| `block:artifact` | `title`, `typeText` (`(type)`, hidden when empty) |
| `block:summary` | `text`, `stopped` |
| `block:asst` | `html`: the rendered markdown, written with `res-html` (the allowed exception) |
| `block:reasoning` | `open`, `headText`, `text`; the head calls `toggleReasoning` |
| `block:tool`, `block:toolFile` | a tool step: `phase`, `glyph`, `verb`, `detail`, `summary`, `actions`, `hasBody`, `diff`, `moreBefore`, `diffLines`, `output`, `moreAfter`; `toolFile` adds `path` and its link calls `openFile` |
| `block:agent` | a sub-agent step: `phase`, `glyph`, `detail` (the agent's name), `summary` |
| `stepAction` | `{ label, title, message, path }`: a step's button, calling `stepAction` |
| `diffLine` | `{ cls ('del' or 'add'), text }` |
| `liveStatus` | `{ text }`: the spinner line |

`phase` is `run` or `done ok`, `done err`, `done denied`; `glyph` is trusted icon markup (a spinner or a
[PageIcons](PageIcons.md) icon). The step and answer rows carry `data-block` (their key) so their element can be
found for scrolling and code headers. The diff lines sit in a `display: contents` wrapper (`.tool .body .lines` in
`luma.css`).

## Methods

- `TranscriptTemplates.step(titleHtml, withBody)`: one step row around a title; tool steps get their buttons and
  body.
