# FakeDelegationService

`extensions/personal-hub/assistant/fakes/FakeDelegationService.js`

Fake DelegationService: delegations in memory, check-back suggested as 30 minutes for an outage and 2 days for anything else, the task moved through the given task store, and the contract's events. It never sends anything (nudge answers null unless scripted) and never nudges by itself.

## Construction

`constructor({ tasks = null, ...options } = {})`

## Methods

- `suggestCheckBack({ severity, at } = {})`
- `delegate(handOff)`
- `noticeReply({ item, result })`
- `checkOverdue(at)`
- `nudge(delegationId)`
- `extend(delegationId, checkBackAt)`
- `reassign(delegationId, handOff)`
- `takeOver(delegationId)`
- `close(delegationId)`
- `listOpen()`
- `handleCard(resolution)`

Stands in for [DelegationService](../delegation/DelegationService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
