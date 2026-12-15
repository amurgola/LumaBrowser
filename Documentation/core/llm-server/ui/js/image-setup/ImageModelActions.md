# ImageModelActions

`core/llm-server/ui/js/image-setup/ImageModelActions.js`

Routes the image model rows' buttons: `dl` and `dl-nc` (license confirm first; sends the picked quant), `dl-cancel`, `pin` (the default of the button's category), `move` (set the stored kind), `tune` (opens [ImageTunePanel](ImageTunePanel.md) over the page; a save repaints nothing), `loras`, `update-file` (companion file swap), `uninstall` (confirm first), and the faster weights actions `int8-build` (`buildInt8Weights({ id })`; a refusal or failure lands in the error banner, a stop does not), `int8-cancel` (`cancelInt8Weights(id)`) and `int8-remove` (`removeInt8Weights(id)`, no confirmation: the copy is rebuilt in seconds), and `civitai-page` (the model's CivitAI page in a browser tab, through the panel's `openInTab`). A build or remove then refreshes the models and the server status, because either stops a slot serving the model.

## Methods

- `handle(row, act, event, action)`: the ModelList `onAction` for both image lists. The model id is the action's `target`, else the row's `key`; a busy action writes its own `label` and `disabled`, and a catalog download reads the picked quant from the row ([QuantPicker](QuantPicker.md) `selected(row)`).
- `openDialog(id, dialog)` opens one installed model's dialog after an install: `'tune'` or `'loras'`. Anything else opens nothing.

## Globals

Reads `window.LumaModal` / native dialogs through Dialogs.

## Changes (2026-12-14, structured rows)

Reads the action entry instead of the button's data attributes.
