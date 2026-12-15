# ReasoningBlock

`ide/webview/ui/ReasoningBlock.js`

The model's reasoning as a collapsible transcript row (kind `reasoning`, `{ open, headText, text }`): "thinking..."
while streaming, "thought for Ns" once sealed. A click on the head flips the row's `open` (Transcript's
`toggleReasoning` handler).

## Methods

- `new ReasoningBlock(transcript, open)`; `text` (get/set), `chars`, `seal()` (removes an empty block).
