# ModelSettingsDetect

`core/llm-server/ui/js/chat/composer/ModelSettingsDetect.js`

The model picker's "Detect settings" on a downloaded model whose card's
recommended settings were never filled in. It asks the host to read the model
card again (the plain reading, then the set language model) and says under the
row what came of it.

## Methods

- `new ModelSettingsDetect(ctx, onChange)`: `ctx.api.modelSettings.detect` is
  the call; `onChange()` runs when a row's state changed and the picker should
  redraw its rows.
- `ModelSettingsDetect.available(api)`: false where the host cannot answer (the
  web client), so the picker never offers a dead button.
- `fields(model)`: a local row's part, `{ canDetect, detecting, detectLabel,
  detectTitle, detectNote }`. The button shows for a model option with
  `settingsPending` ([LocalModelOptions](../../../../ipc/LocalModelOptions.md))
  and while a read of it is running.
- `run(model)`: reads the card for one local model option. The button reads
  "Reading card…" meanwhile and a second click is ignored; the outcome
  becomes the row's note. When settings were filled in, the option's
  `settingsPending` is cleared, so the button goes, and the page's
  `luma-models-changed` event is fired so the Setup models list shows the
  model's settings on its row.
- `forget()`: drops finished outcomes (the picker calls it on each open); a
  read still running stays.
- `ModelSettingsDetect.ask(api, ref)` (the host's reply; a call that throws is
  a failed reply) and `ModelSettingsDetect.filled(reply)` (at least one setting
  was filled in): shared with the Setup list's row
  ([ModelOwnSettings](../../setup-ui/models/ModelOwnSettings.md)).
- `ModelSettingsDetect.outcome(reply)`: the sentence for a reply: what was
  filled in and from where ("Filled in Temperature 0.6, Top P 0.95 from the
  model card of owner/name."), that the model already has its own values,
  that nothing is recommended for the repo, or the error.

## Why on the row

The result of an action is shown on the thing it was done to
([DesignSystem](../../../../../../ui/DesignSystem.md), Notices), so there is
no toast. Nothing found keeps the button: the card may be read again once a
language model is set.
