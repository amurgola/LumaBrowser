# HeroCard

`ide/webview/ui/HeroCard.js`

The card in place of an empty transcript: starters when connected, a spinner while connecting, Start / Reconnect / Settings when offline.

The page view's list `heroCards` (one card) in `#hero`, drawn by kind (`heroCard:ready`, `heroCard:connecting`,
`heroCard` for offline and error); `#hero` gets `show` from `heroShown`.

## Methods

- `HeroCard.TEMPLATES`, `HeroCard.initialState()`, `HeroCard.handlers(page)` (`startApp`, `reconnect`,
  `openSettings`, `useStarter`).
- `new HeroCard(view, page)`; `paint()`, `hide()`.
- `HeroCard.baseName(path)`: last path segment on either separator, or `project`. `HeroCard.STARTERS`.

## Model name (2026-12-24)

The ready card's intro ends "... runs commands with <model>.", using `modelLabel` (the ref when the app sent none).
