# StorageLine

`core/llm-server/ui/js/wizard/StorageLine.js`

`StorageLine.fill(live, needBytes, api)`: puts a `storage` entry into the pane `live()` returns, "path · N GB free · Change" under a recommendation, with a warning when the drive has under 110% of the download free. Change uses `pickModelsDir` and `setModelsDir`. Silent on older preloads and failures.

## Methods

- `StorageLine.isTight(freeBytes, needBytes)`; `StorageLine.entry(info, needBytes, change)`: the entry (path, free space, warning, Change).

## Globals

None.
