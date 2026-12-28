# LocalModelRows

`core/llm-server/ui/js/chat/composer/LocalModelRows.js`

The Local group of the model picker (the composer pill, the gear panel's model row and the chat landing's model name all open the same picker). Each local model is one compact row: name and summary (quant, architecture, native context, size, a muted "estimated" when no fit test ran) on the left; "In use" on the selected row, the model's chosen context as a small button ("64k"), and the Tune button on the right. A downloaded model whose card's recommended settings were never filled in also carries "Detect settings" before the context button, with the outcome on a line under the row ([ModelSettingsDetect](ModelSettingsDetect.md), through the picker's `detectFields`). Clicking the row picks the model at that context. The context button opens that one model's sizes in place under the row ([ContextOptionText](ContextOptionText.md) `compact`: size over a plain speed or state note, the full story in the tooltip) and closes any other model's, so the list stays readable and only the model in use is highlighted. Profiles sit under their model as single lines.

Models follow the shared [ModelTree](../../models/ModelTree.md): one `.cm-model-head` per family and size line (the family in caps with a `.cm-size-badge`, "QWEN 3.8 [27B]"; a new family's heading is `.is-family-start` and opens with a rule), then one single-line row per model, largest quant first: a `.cm-quant-badge`, the variant name when the file has one (a finetune or a rename), the file size and a muted "estimated" when no fit test ran. Architecture and native context ride in the row tooltip under the full label, since the native context only caps the context sizes.

## Methods

- `new LocalModelRows(picker, ctx)`; `rows(openRef)`: the Local group as the
  picker's rows (`kind` `head` and `local`, drawn by
  [ModelPickerTemplates](ModelPickerTemplates.md)); `openRef` is the one model
  whose context sizes are open.
- Statics `headRow(pos)`, `parts(m)` (the row's quant, name and "estimated"
  pieces), `tooltip(m, sel)`.

## Globals

None.

## Changes (2026-12-24)

The "Local" group row carries empty `route`, `routeTone` and `routeTip`, the fields the group heading template reads
for a paired computer's heading ([ModelPickerTemplates](ModelPickerTemplates.md)); a local group shows no chip.
