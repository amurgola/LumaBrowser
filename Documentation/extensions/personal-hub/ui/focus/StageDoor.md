# StageDoor

`extensions/personal-hub/ui/focus/StageDoor.js`

The focus screen's one way to the assistant in the main process: every call is `host.call('assistant', '<ServiceClassName>.<method>', [arguments])`. Every card answer, from any input, goes through `resolve` (`StageService.resolve`), so a second way of answering (voice, workstream D) needs no change to the views.

## Methods

- `new StageDoor(host)`
- `snapshot()`, `resolve(cardId, { actionId, input })`
- `start({ taskId })` or `start({ title })` (off-board work), `takeBreak()`, `resume()`, `end()`, `skip()`, `advance()`
