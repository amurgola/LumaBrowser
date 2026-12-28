# ModelOwnSettings

`core/llm-server/ui/js/setup-ui/models/ModelOwnSettings.js`

A model's own settings on its row in the Setup "Models directory" list: the
line saying what the model itself is set to and where filled-in values came
from, and "Detect settings" for a model downloaded from Hugging Face that got
nothing from its card. Setup is where a model's behaviour is managed, so the
row shows the settings; the chat's model picker offers the same action
([ModelSettingsDetect](../../chat/composer/ModelSettingsDetect.md)).

A download fills a model's recommended settings in by itself, as the model's
base settings. The action is the recovery for a model that was missed: the Hub
could not be reached at the time, or the model was downloaded before the app
did this. When a card recommends nothing, or only some settings, the app's
defaults stand for the rest.

## Methods

- `new ModelOwnSettings(ctx)`: `ctx` is the SetupContext (`api`,
  `cards.models.render` and `redrawRows`).
- `ModelOwnSettings.lines(m)`: the detail line of a model with settings of its
  own (`m.ownSettings`, from [LlmModelsView](../../../../ipc/LlmModelsView.md)):
  "Own settings: Temperature 0.6 · Top P 0.95 · Top K 20. Some were filled in
  from the model card of owner/name." The values use the Tune dialog's names
  (`TunedVersions.params`). None for a model that runs on the defaults.
- `ModelOwnSettings.actions(m, key)`: the row's `Detect settings` action
  (`detect-settings`, carrying `tuneRef` and `repo`), for a model a chat runs
  on whose download is remembered (`m.tuneRef` and `m.hubRepo`) and that
  nothing was ever filled into from its card (no
  `m.ownSettings.settingsSource`): the picker's rule
  (`ModelCardSettingsApplier.pending`). A model whose card already filled
  settings in has no button, and neither has a model added by hand, which has
  no card to read. Settings the user made by hand do not count as the card's.
- `run(entry)`: the row says "Reading the model card of owner/name…", the
  host reads the card (`modelSettings.detect`: plainly, then with the set
  language model), and the row says what came of it in the picker's words
  (`ModelSettingsDetect.outcome`). When settings were filled in, the list is
  read again first so the own-settings line shows them and the button goes.
  Nothing found keeps the button for another try. A second click while the
  card is being read is ignored.
- `blocks(key)`: the row's progress block for that line, or none; built into
  the row by [LlmModelRow](LlmModelRow.md).
- `forget()`: drops finished outcomes; [ModelsCard](ModelsCard.md) calls it
  when the list is read again, so an outcome lasts as long as the list it was
  about. A run still reading stays.

## Why the line is kept here

The list builds its rows again from a cache whenever a tab or the add-on list
redraws, which drops anything patched onto a drawn row. What a row says about
its run is therefore kept in this class and built into the row.
