# AddonModels

`core/llm-server/ui/js/setup-ui/models/AddonModels.js`

The "Add-on models" fold: extension-contributed models bound to their own runtime, each with one "Download & set up" that runs the whole chain main-side, repainted from the streamed add-on events.

## Methods

- `attach(controller, chrome)` (chrome(`{ shown, metaText }`) writes the fold's state in the [ModelsCard](ModelsCard.md) view), `render()`, `onAction(row, act, event, entry)` (the model id is the action's `target`, else the row's `key`), `bindEvents()`, `metaText(models)`. A license note is confirmed first; a failed setup shows its error on the row; success or cancel refreshes the library with runtimes.

## Globals

Dialogs through [Dialogs](../../dialogs/Dialogs.md).

## Changes (2026-12-14, structured rows)

The fold's note moved into the ModelsCard markup and its visibility and chip into the card's view (`chrome`); progress patches write the row's `dl` blocks (`AddonRow.progress`) instead of `dlHtml`.

## Changes (2026-12-24, tabs)

The add-on models are the "Add-ons" tab of the Models card's list, no longer a fold of their own. The chrome callback
also gets `count` (how many add-on models there are), which the tab shows; `metaText` ("7 available, 1 installed")
leads the note over the list.
