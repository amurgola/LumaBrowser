# DiagnosticsPainter

`core/llm-server/ui/js/setup-ui/diagnostics/DiagnosticsPainter.js`

Paints one diagnostics payload into every Server Info card and the header's host line.

## Methods

- `new DiagnosticsPainter(doc, hostFixes)` holds one instance of each Server Info card (memory, CPU, GPU, CUDA, disks, budget).
- `paint(d)` (the GPU card also gets `d.npu`); `loading(keepContent)`: spinners on cards that never showed content; `fail(message)`: the message on every card's error line; `hostText(text)`: the header's host line (a view on `#hostMeta`); `settled()` (tests).
- `DiagnosticsPainter.hostLine(platform)`: `<os> <arch> · kernel <release> · <hostname>`.

## Globals

Reads the cards' elements by id.
