# TuneOpener

`core/llm-server/ui/js/setup-ui/TuneOpener.js`

Opens the chat's Tune dialog ([ModelTunePanel](../chat/composer/ModelTunePanel.md)) for one model or tuned version from a Setup card (the Chat defaults card, a model row's Tune, a tuned version's Edit), over a minimal context: Setup has no model picker to refresh, so a save redraws the Chat defaults card and the models list (whose rows show the tuned versions).

## Methods

- `new TuneOpener(ctx)`; `open(ref, label, models = [])`: `ref` is the model's Tune ref (`local::<stem>`) or a tuned version's (`profile::<id>`), `label` what the dialog's title names it, `models` (`[{ ref, label }]`) what the dialog may name, so a tuned version's intro says its base model's name. Does nothing when the preload has no Tune API. Resolves once the dialog is up.
