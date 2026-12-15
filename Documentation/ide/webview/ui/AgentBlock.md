# AgentBlock

`ide/webview/ui/AgentBlock.js`

A sub-agent run as one transcript row (kind `agent`, see [TranscriptTemplates](TranscriptTemplates.md)) counting its
tool calls and streamed characters.

## Methods

- `new AgentBlock(transcript, grammar, name)`: pushes the row. Fields `chars`, `tools`, `done`; `paint()` writes the
  summary from the counters, `finish(error)` settles the row's phase and glyph (ok or failed).
