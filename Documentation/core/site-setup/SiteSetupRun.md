# SiteSetupRun

`core/site-setup/SiteSetupRun.js`

Base class for one site setup being carried out on a tab. A run reports what
the island shows through `report(patch)` and ends by reporting the phase
`done` or `failed`. The two ways to carry a setup out extend it:
[DirectSetupRun](DirectSetupRun.md) and [AgentSetupRun](AgentSetupRun.md).

## Methods

- `new SiteSetupRun({ offer, tab, report })`: `offer` is the registry entry,
  `tab` a [SiteSetupTab](SiteSetupTab.md), `report(patch)` takes
  `{ phase, activity?, question?, message? }`. `offer` and `tab` are public
  fields.
- `ended`: true once the run reported its end.
- `start()`: carries the setup out; resolves once it has ended and never
  rejects. Subclasses implement it.
- `stop()`: the user pressed Stop. Subclasses implement it.
- `answer(action)`: the user answered a step only they could do; `false` here.
- Protected: `_running(activity)` reports `{ phase: 'running', activity, question: '' }`;
  `_finish(message)` ends with `done`; `_fail(message)` ends with `failed`
  (default message "The setup did not finish."). After the end nothing more is
  reported.
- `SiteSetupRun.clip(text)`: folds whitespace and shortens to `MESSAGE_MAX`
  (280) characters with a trailing `...`.
- `SiteSetupRun.errorText(err)`: the error's message, else its string form.
