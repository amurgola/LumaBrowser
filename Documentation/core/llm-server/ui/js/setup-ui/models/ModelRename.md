# ModelRename

`core/llm-server/ui/js/setup-ui/models/ModelRename.js`

The per-model display-name override: the pencil swaps a row head for an input with Save and Cancel.

## Methods

- `new ModelRename(ctx)`; `begin(row, list)` sets the row's `renaming`, `renameDraft` (the current name) and `renameBusy`, then focuses and selects the input once drawn; `cancel(row)` clears `renaming`; `save(row)` stores `renameDraft` with `api.setModelDisplayName` (blank means automatic) and re-renders the Models card either way. The pencil, Save, Cancel and Enter are row actions (`rename`, `rename-save`, `rename-cancel`) routed by [ModelsCard](ModelsCard.md); the editor is part of the row template.

## Globals

None.

## Changes (2026-12-14, structured rows)

Row state instead of DOM swaps: no `handleClick`, `handleEnter` or `editorHtml`. Cancel only clears the row's state; it no longer re-renders the card.
