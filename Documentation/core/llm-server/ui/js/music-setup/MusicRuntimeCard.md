# MusicRuntimeCard

`core/llm-server/ui/js/music-setup/MusicRuntimeCard.js`

The Music Runtime card, a view of the [MusicRuntimeMarkup](MusicRuntimeMarkup.md) template: the runtime (or the CUDA-only notice) and its buttons: install (shows "Preparing install…" at once), cancel, uninstall (confirm first), check for updates, stop server. The head badge goes through [CardHead](../setup-ui/CardHead.md). It keeps the card's own look (kv rows, WSL pills, the stale-build notice) rather than the shared runtime row.

## Methods

- `paint()`; `paintLoadError(message)` ("Could not load music setup: ..." in place of the runtime, as text); `settled()`.

## Globals

None.
