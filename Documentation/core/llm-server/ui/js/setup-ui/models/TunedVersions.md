# TunedVersions

`core/llm-server/ui/js/setup-ui/models/TunedVersions.js`

The tuned versions of an installed model as its row in the Setup list shows them. A tuned version is a model profile
([ModelProfileStore](../../../../service/ModelProfileStore.md)): a name plus the settings it changes, saved from the
Tune dialog with "Save as profile". [LlmModelsView](../../../../ipc/LlmModelsView.md) puts them on each model as
`profiles`.

## On the row

- `TunedVersions.badges(m)`: the head badge "N tuned" (`[data-tuned=N]`, muted), none without versions. The versions
  themselves are only listed in the open row.
- `TunedVersions.blocks(m, key)`: the row's `tuned` block, one entry `{ key, label: 'Tuned versions', versions }`, or
  none. A version is `{ key, id, name, countText ("3 settings" / "no changes"), params, note, actions }`, drawn by the
  `mlTunedVersion` template of [ResonantTemplates](../../resonant/ResonantTemplates.md) as a native `<details>`: closed
  it is the name and the count, open it lists what the version changes and its Edit and Delete. It has no fit matrix and
  no fit test: a version runs on its model's weights, so the model's fit is the only one there is.
- `TunedVersions.params(overrides)` -> `[{ key, label, value }]` in the Tune dialog's field order
  ([ModelTunePanel](../../chat/composer/ModelTunePanel.md)`.REQUEST_FIELDS`): a choice by its label ("High"), a number
  with its unit ("4096 tokens").

## Actions

- `new TunedVersions(ctx, tune)`: `tune` is the [TuneOpener](../TuneOpener.md).
- `TunedVersions.owns(act)`, `onAction(act, entry)`:
  - `tuned-edit` opens the Tune dialog on the version (`profile::<id>`), handing it the base model's name. The dialog
    shows the version's settings, its name and "Delete profile"; it has no launch section.
  - `tuned-delete` asks first ([Dialogs](../../dialogs/Dialogs.md)`.confirm`, danger), then
    `api.modelSettings.deleteProfile(id)` and a fresh render of the models card.

The Tune dialog still calls a version a "profile"; the list says "tuned version", the words the owner uses.
