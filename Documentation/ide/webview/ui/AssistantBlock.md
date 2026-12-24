# AssistantBlock

`ide/webview/ui/AssistantBlock.js`

The answer as a transcript row of rendered markdown (kind `asst`, written with `res-html`: the rendered answer body
is the page's allowed exception to "no HTML from data"), re-rendered at most once per animation frame. After each
paint the drawn block goes through [CodeDecorator](CodeDecorator.md) for its copy and insert buttons.

## Methods

- `new AssistantBlock(transcript, host)`; `text` (get/set: setting queues a paint); `seal()` removes an empty
  block or paints the final text. Before `seal()` the text renders with
  `{ streaming: true }` (open markdown closed, see StreamingMarkdown.md); a frame still queued after it repaints
  the final text, not a live render.

## Safety

Rendering is `MarkdownRenderer.render`, which escapes before any rule (see MarkdownRenderer.md).

## Sealed answers are recorded (2026-12-24)

`seal()` hands a non-empty answer to [Transcript](Transcript.md)`.answered`.
