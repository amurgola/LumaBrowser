# SharingPeersList

`ui/shell/settings/sharing/SharingPeersList.js`

Already-paired peers: enable, attach GPUs, refresh, remove; follows `sharing:peers-changed`.

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsPeersList` in `index.html`, whose placeholder draws the `peers` list from the view's `peerRow` template (a `gs-item-card` with the name, an Attach GPUs check shown only for a peer with GPUs, the `luma-switch`, the shared `settingsAction` buttons of [SettingsListTemplates](../SettingsListTemplates.md), then the endpoint, capabilities, the encryption badge and an error line) and the `gs-list-empty` line while there are none. The switch and the check are bound two-way, so `enable` and `attachGpus` read the row. Refresh shows `...` on its own button while it runs.

## Methods

- `install()`, `load()`.
- `capabilities(p)` (`'2 LLMs, image-gen, image-edit, video-gen, 1 GPU (busy)'`), `security(p)` (`[label, tone, title]` of the badge) (static).

## Globals

Reads `window.sharingAPI` (injected).
