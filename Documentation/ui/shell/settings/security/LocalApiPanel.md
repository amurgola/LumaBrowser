# LocalApiPanel

`ui/shell/settings/security/LocalApiPanel.js`

The 127.0.0.1 OpenAI-compatible endpoint switch, port, live status and error; reloads on gear click.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsSecLocalApi` in `index.html`: the switch (`enabled`) and port box (`port`) are bound two-way and save on change; the address, the status line (green while serving a model) and the error row (`res-display`) follow `urlText`, `statusText`, `statusOk`, `error`. The port is not overwritten while the box has focus (`res-onfocus` / `res-onblur`).

## Methods

- `install()`, `load()`, `apply(cfg)`.
- `urlText(cfg)`, `status(cfg)` (static).

## Globals

Reads `window.localApiAPI`.
