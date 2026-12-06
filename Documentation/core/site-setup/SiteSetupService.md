# SiteSetupService

`core/site-setup/SiteSetupService.js`

Decides what the site-setup island shows for each tab and carries a setup out
when the user starts one. A tab on a site an offer covers, that the offer says
is not connected yet, gets the offer; a started setup becomes a run whose
progress replaces it. Every change is pushed to the window that draws the tab
on the channel `site-setup:state`.

## Methods

- `new SiteSetupService({ registry = SiteSetupRegistry.shared, dismissals, model, getRouter, getTabViewManager, modeRegistry = null, timers })`:
  `dismissals` is a [SiteSetupDismissals](SiteSetupDismissals.md), `model` a
  [SiteSetupModel](SiteSetupModel.md). With a `modeRegistry` it registers the
  [SiteSetupMode](SiteSetupMode.md) descriptor. A change in the registry runs
  `refreshAll()`.
- `attachTabs(tvm)`: `tabNavigated` -> `refresh(tabId)`; `tabClosed` forgets
  the tab (and stops its run).
- `stateFor(tabId)`: judges the tab now and resolves its state, or `null`.
- `refresh(tabId)`: judges the tab once its navigations settle (`SETTLE_MS`,
  400 ms; a newer call restarts the wait).
- `refreshAll()`: `refresh` for every open tab.
- `act(tabId, action, text = '')`: the island's buttons.
  - `start`: creates the run for the offered setup
    ([DirectSetupRun](DirectSetupRun.md) for `run`,
    [AgentSetupRun](AgentSetupRun.md) for `agent`) and starts it. Refused with
    `{ success: false, error }` when nothing is on offer, when the offer needs
    a model and none is set (`NO_MODEL`), or when another model-driven run is
    live (`BUSY`); the last two also put the tab in the `failed` state.
  - `dismiss`, `restore`: only in the `offer` phase; writes the dismissal and
    pushes the state with the new `dismissed`.
  - `stop`: `run.stop()`. `continue`: `run.answer('continue')`. `submit`:
    `run.answer('submit', text)`, what the user typed into the island's box.
  - `close`: lets go of a `done` or `failed` state and judges the tab afresh.
- `runFor(conversationId)`: the model-driven run that owns a chat
  conversation, or `null` (the mode asks on every turn).

## State

```js
{
  tabId, offerId,
  phase: 'offer' | 'running' | 'needs-user' | 'done' | 'failed',
  label, source,
  plan: { summary, steps: [text], warnings: [text] },
  model: { label, remote } | null,   // only for an offer with agent
  dismissed, activity, question, message,
}
```

Pushed as `{ tabId, state }` (`state: null` when the island goes) to
`tvm.windowOfTab(tabId)`. Unchanged states are not pushed again.

## Judging a tab

For the tab's [SiteSetupTab](SiteSetupTab.md) (none for app pages, hidden or
private tabs), the first matching offer wins that is not skipped: an offer with
`agent` is skipped while there is no default model, and an offer whose
`isBound(tab)` answers true is skipped. Blank steps and warnings are dropped
from the plan; a `plan` that throws, or answers nothing, skips the offer. `plan`
may be asynchronous (a model page's name and size are looked up), and a `label`
in it names the offer for that page in place of the offer's own label.

## Why

- An `isBound` that throws counts as bound: better no island than a wrong one.
- Offers with `agent` need a default model; offers with `run` do not, since
  their steps are deterministic and involve no model.
- One model-driven setup at a time: a second turn would take the model away
  from the first.
- A run's `done` is held back until the run has ended and the offer's
  `isBound(tab)` says the tab is now connected; if it is not, the run's
  closing message shows as `failed`. A model that gives up still ends its turn
  with a sentence, and in the first live run (2026-12-04) that sentence showed
  as a success. Being connected is what a setup is for, so it is the test.
- A run, or the result it left, owns the tab's state. Navigations during a run
  (the model moves through the site) do not re-judge the tab. A `failed` state
  stays until closed; a `done` state closes by itself after `DONE_LINGER_MS`
  (8 s), and the tab, now connected, gets no island.
- A generation counter per tab drops a judgment that a newer one, or a run
  started meanwhile, has overtaken (`isBound` may be asynchronous).
- Main does not listen to `tabSwitched`: the chrome asks for the active tab's
  state on a switch ([SiteSetupIsland](../../ui/shell/site-setup/SiteSetupIsland.md)),
  which avoids judging twice.
