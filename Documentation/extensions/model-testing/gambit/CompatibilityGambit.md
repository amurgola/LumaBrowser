# CompatibilityGambit

`extensions/model-testing/gambit/CompatibilityGambit.js`

The LumaBrowser compatibility gambit as a selectable test suite (id `compatibility-gambit`):
the long one, which grades a model on the whole job LumaBrowser gives it. It is a
[TaskSuite](../suite/TaskSuite.md) over the gambit's task files; everything it does (the
run, the filter, which runs are stored) is described there.

## Members

- `new CompatibilityGambit({ llmServerService, chatRouter, ...TaskSuite seams })`.
- `CompatibilityGambit.DEFINITION`: `{ id: 'compatibility-gambit', label: 'LumaBrowser compatibility gambit',
  description, duration: '30 to 60 minutes', suiteDir: gambit/suite, storageKey: 'core.llmServer.gambitResults' }`.
  It is not `quick`, so the tab leaves it unticked until it is asked for, and it has no
  `groupLabels`: its groups are the ones [GambitReport](GambitReport.md) names.
- `ID`, `LABEL`, `DESCRIPTION`, `DURATION`.

## Why

The storage key is the one the grades had when the gambit lived in core, so every grade
saved since then still shows. Never rename it.
