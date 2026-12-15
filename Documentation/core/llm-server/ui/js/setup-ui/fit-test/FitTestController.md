# FitTestController

`core/llm-server/ui/js/setup-ui/fit-test/FitTestController.js`

Runs the measured fit test from a model row: start, cancel, events, rehydration, and pinning a measured row as the Start defaults.

## Methods

- Fields `state`, `view`; `bindEvents()`, `refresh()` (gives every weights row its fit-block slot, mounts views on new slots under `#modelsBody` and redraws them all), `start(path)`, `cancel()`, `use(path, ctx, kv)`, `hydrate()`.

## Globals

None.
