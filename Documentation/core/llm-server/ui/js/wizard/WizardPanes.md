# WizardPanes

`core/llm-server/ui/js/wizard/WizardPanes.js`

Builds the panes [WizardTemplates](WizardTemplates.md) draws, for both onboarding wizards: every property a template
reads, already worded, with what each button does attached as `run`. The flows decide which pane to show and when;
the pane on screen is the view's data, so a flow updates a value (a progress tick, a selected card, a busy button)
and only that binding changes.

## Methods

- `action(id, label, run, { tone, block, cls, disabled })`: a button entry; `block` makes it the full-width `wz-go`.
- `choice(key, title, desc, run, { selected, badge, sample, extra })`, `cardGroup(key, choices, { label, help })`,
  `speedGroup(key, columns, selectedValue, pick, { label, help })` (one typing preview per speed, "Selected" or
  "This is my limit").
- `questions(key, { title, lead, leadDim, callout, info, existing, groups, note, actions })`.
- `loading(texts)` and `advanceLoading(pane)` (one tick; the last step stays lit).
- `rec(key, fields)`: a recommendation or plan card with every optional part empty unless given.
- `lines(texts)`, `callout(key, text, tone)`.
- `progress({ phase, actions, bar, sub })`, `progressHooks(livePane)` (the `onPhase`, `onBar(fraction, sub)` and
  `onSub` hooks a setup run reports through; each writes into the pane on screen, or nothing once it is gone),
  `busyAction(pane, id, label)` (relabels and disables one button in place).
- `done(key, { title, text, lines, actions })`, `error(key, { message, tone, hint, sysdeps, actions, onCopy })`
  (the apt line and unmapped libraries come from `sysdeps`).
- `existing(view, pick, { noun, withArch, moreText })`: the "already on this machine" fold from an
  [ExistingLibraryView](../setup/ExistingLibraryView.md) view.
- `imageChoice(scan, plan, cls, change)`: the image-checkpoint select under an automatic plan (the recommended download
  or a checkpoint found on disk), or null when nothing usable was found.
- `downloadLine(plan)`: `{ total, have, text }`; bytes already on disk shrink the quote.

## Globals

None.
