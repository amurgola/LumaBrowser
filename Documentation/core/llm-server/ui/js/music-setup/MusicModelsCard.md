# MusicModelsCard

`core/llm-server/ui/js/music-setup/MusicModelsCard.js`

The Music Models card: Download (disabled while another runs or without the server), progress with Cancel, or Installed with Delete (confirm first); an error stays on its row. Gated and greyed until the server exists. A view: one keyed row per catalog model, its action group chosen by kind (`progress` with `#musicDlProgress` and Cancel, `installed` with Delete, `download`); the head badge goes through [CardHead](../setup-ui/CardHead.md).

## Methods

- `paint()`; `patchDownloadRow()` redraws only the downloading row; `settled()`; `MusicModelsCard.progressText(dl)`.
- `MARKUP`, `TEMPLATES` (`musicModelRow`, `musicModelAction` and its kinds, `musicNoModels`).

## Globals

None.
