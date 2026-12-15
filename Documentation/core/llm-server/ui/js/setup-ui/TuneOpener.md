# TuneOpener

`core/llm-server/ui/js/setup-ui/TuneOpener.js`

Opens the chat's Tune dialog ([ModelTunePanel](../chat/composer/ModelTunePanel.md)) for one model from a Setup card, over a minimal context: Setup has no model picker to refresh, so a save redraws the Chat defaults card.

## Methods

- `new TuneOpener(ctx)`; `open(ref, label)`: `ref` is the model's Tune ref (`local::<stem>`), `label` what the dialog's title names it. Does nothing when the preload has no Tune API.
