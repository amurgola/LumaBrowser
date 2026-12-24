# LumaStatusBar

`ide/vscode/src/LumaStatusBar.js`

The "Luma: ..." status bar item, and the `luma.streaming` context key.

## Methods

- `new LumaStatusBar(session, focusCommand)`; `paint()`; `item`. `LumaStatusBar.text(session)`, `LumaStatusBar.tooltip(session)`.

## Model name (2026-12-24)

The text and tooltip use the session's `modelLabel`; the ref after its provider prefix stands in for an app that
sends none.
