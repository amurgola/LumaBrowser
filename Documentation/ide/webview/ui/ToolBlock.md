# ToolBlock

`ide/webview/ui/ToolBlock.js`

One tool step as a row (`glyph verb detail · summary`) with an optional body: the command output tail (12 lines
live, 60 when done, 400 kept) or an edit's -/+ diff (24 lines). A file step opens the file on click; a finished
write or edit gets a "diff" button.

## Methods

A transcript row of kind `tool` or `toolFile` (when the step names a file) drawn from
[TranscriptTemplates](TranscriptTemplates.md); the row holds every field the template reads, already worded (`phase`,
`glyph`, `verb`, `detail`, `path`, `summary`, `actions`, the body fields). The file link calls Transcript's `openFile`
handler, the diff button is an entry of `actions` sent through `stepAction`. The output body is scrolled to its end
after each paint (a layout step on the drawn element).

- `new ToolBlock({ transcript, grammar, tool, params })`. Public: `tool`, `params`, `path`, `done`,
  `decision` (set by FrameRouter from an approval), `startedAt`.
- `appendOutput(chunk)`, `finish({ success, error, summary })`.

## Kept legacy behaviour

The edit diff is drawn at construction, before any approval decision is known, so a denied edit still shows its
proposed diff under the "denied" row.
