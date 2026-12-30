# ToolRouterSwitch

`extensions/model-testing/session/ToolRouterSwitch.js`

Puts the tool router (the small resident model that picks tool groups for each message,
[GroupRouterService](../../../core/llm-server/router/GroupRouterService.md)) in the state a
test run asked for and puts the user's own setting back afterwards.

## Methods

- `new ToolRouterSwitch({ llmServerService, updater?, sleep? })` (defaults the core
  `LlmDefaultsUpdater`, loaded through [CoreRequire](../CoreRequire.md)).
- `current()` `'on'` or `'off'`: the `groupRouter` default right now.
- `describe()` `{ current, modelInstalled }` for the tab: the setting, and whether turning
  it on means downloading the router model first.
- `states(choice)` the states to test, in order: `['on']`, `['off']`, `['off', 'on']` for
  `'both'`, the current setting for no choice, null for anything else.
- `set(state, note)` saves the `groupRouter` default when it differs (remembering the first
  value it replaced). For `'on'` it then waits for the router: `note('starting')`,
  `groupRouter.apply()`, a wait of up to two minutes while it reports `starting`, then
  `note('started')` or `note('failed')`. Resolves null, or
  `The tool router did not start: <its error or state>`.
- `restore()` saves the remembered setting back when the run left it different.

## Why

- The router only answers while its setting is on and its server is ready, so the setting
  itself is switched, the way ticking it in Chat defaults would, instead of a per-turn
  flag that could not start the server.
- A run graded as "router on" while the router could not answer is a router-off run under
  the wrong name, because the router fails open (a turn simply proceeds without it). So an
  "on" pass whose router does not come up fails instead of running.
- Off is tested first in a `both` run: it needs nothing started, so a router that cannot
  start (no model, no download) costs the on half only.
