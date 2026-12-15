# SignalSourcesSection

`extensions/personal-hub/ui/settings/SignalSourcesSection.js` (ES module)

The Hub settings section for machine signals (workstream I): the sources the user tagged as machines (what each speaks for, and whether it says something is down or sends a stream of errors), editable and removable; the reporters that may call the reporting entry point (create one and see its token once, revoke one); and the checks with their schedule and last result. Shown in Settings > Hub as the last part of [AssistantSettingsGroup](AssistantSettingsGroup.md), only while the assistant is on; not on the Dashboard's settings panel (it imports `Dialogs`, `SavedBadge`, `TimeText` and `IntervalPicker` from core, which the Dashboard does not serve, so it is not in the manifest's `dashboard.assets`).

## Behaviour

- **Rows.** Each row's second line is plain secondary text (`luma-muted`), under the title, past the dot when the row has one. Every form control has a visible label (a `luma-field` in an `ext-form-grid`).
- **Tagged sources.** One row each: the label (or `#channel on app`), and `Kind, nature, about system for Context` (natures read "says when something is down" and "sends errors or log lines"). `Edit` opens an inline form in the row (Kind, What it sends, Context, System it speaks for) with `Save` and `Cancel`; `Save` calls `SourceTagger.tag`. `Remove` confirms, then `SourceTagger.untag`. Empty: "No sources tagged yet. When something that looks automated arrives, you are asked once whether it is a machine signal."
- **Reporters.** A dot (green when it has reported, grey otherwise), the name, and `Kind about system for Context. Last reported <time>` (or "Has not reported yet", or "Revoked <time>" with no Revoke button). `Revoke` confirms, then `ReporterRegistry.revoke`. `Add a reporter` opens a form (name, kind, context, system) and `Create` calls `ReporterRegistry.register`; the token is then shown once in a callout with `Copy` and `Done`, with `POST <baseUrl>/api/hub/assistant/report`, the header `X-Hub-Reporter-Token`, and the `hub_report_signal` tool. After `Done` it is gone for good (only a fingerprint is kept). When a call with an unknown or revoked token was refused, a line says when.
- **Checks.** A dot (green healthy, red failing, amber could not run, grey not run or paused), the name, and `About system for Context, every <interval>.` followed by `Healthy, checked <time>.`, `Failing since <time>, last checked <time>.`, `Could not run <time>: <error>.`, `Paused.` or `Not run yet.` A check the user's settings hold has `Edit` and `Remove` (confirms, then `CheckScheduler.remove`). `Add a check` under the list, or `Edit`, opens the inline form: Kind (the kinds' plain labels), Name, Context, System it speaks for, How often (IntervalPicker), then one labelled input per field the chosen kind declares (from `CheckScheduler.kinds`, no per-kind code). Choosing another kind redraws its fields and keeps the common ones. `Save` calls `CheckScheduler.save`; a refusal (for example "Web address is needed") shows next to Save and the form stays open.

- **Refusals.** A tag, untag, register, revoke or remove that the door refuses shows its words on the row or form it came from (`[data-role="error"]`, `role="alert"`), not on the tab's notice line; a refused check save shows next to Save as before. Anything else unexpected goes to the notice line.

## Drawing

A `ResonantView` mounted on `#ext-hub-sigSection`. Tags, reporters and checks
are keyed lists of [HubSettingsTemplates](HubSettingsTemplates.md) source
rows (`data-tag`, `data-reporter`, `data-check` hooks; buttons keep their
`data-action`); an open Edit form is that row's `tagForm` or `checkForm`
kind, so the list patches around it. A check kind's declared fields are
`CHECK_FIELD` rows (a label and a text box), the hook
`data-field="check:<name>"` on the text box itself, as the e2e suite fills
it; How often is IntervalPicker mounted into the form as `#ext-hub-sigCheckInterval`.
The reporter token callout and form are bound objects (`token`, `reporter`).

## Door calls

Through `call('assistant', '<Service>.<method>', [args])` (the reply `{ success, result }` is unwrapped): `SourceTagger.list`, `SourceTagger.tag`, `SourceTagger.untag`, `ReporterRegistry.list`, `ReporterRegistry.register`, `ReporterRegistry.revoke`, `CheckScheduler.list`, `CheckScheduler.kinds`, `CheckScheduler.entries`, `CheckScheduler.save`, `CheckScheduler.remove`, `SignalIntake.lastRejection`. Hub channels: `listContexts`, `getInboundInfo` (its `baseUrl`).

## Methods

- `constructor(tab)`
- `html()`
- `bind(container)`
- `load()`
