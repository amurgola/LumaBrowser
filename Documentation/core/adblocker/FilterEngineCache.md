# FilterEngineCache

`core/adblocker/FilterEngineCache.js`

The engine files of one list set on disk, for [FilterBuildWorker](FilterBuildWorker.md) and
[FilterWorkerLauncher](FilterWorkerLauncher.md):

- `<set>.bin`, the lists alone. A rule change rebuilds from it.
- `<set>-with-rules.bin`, the finished engine for the user's current rules. An ordinary launch reads it and adds
  nothing. One per set, replaced when the rules or the lists change; not written without rules.

## Methods

- `new FilterEngineCache(listsPath, { now })`; `now` is the clock, for tests.
- `libraryCaching()` the lists' file in the `{ path, read, write }` shape the filter library takes.
- `listsAreOld()` whether the lists' file was written more than `MAX_AGE_MS` (seven days) ago; false without a file.
- `listsSize()`, `writeLists(bytes)`.
- `readFinished(rules)` the finished engine's bytes, or null when it is missing, unreadable, or not built from the
  lists on disk with exactly these rules. `writeFinished(rules, bytes)`.

## Why

- **Seven days.** The lists carry an `! Expires:` line of 4 to 9 days, most of them 7 or less.
- **The seal.** The finished file starts with a SHA-256 over the lists file's modification time and size, the rules
  and the engine's bytes. A refresh makes it stale without having to delete it. The bytes are in it because the
  library takes an engine that was cut short for a valid empty one: its version check passes, and its own checksum
  flag then reads as off. An engine of another library version is still refused by the library's `deserialize`,
  which FilterBuildWorker runs on every hit.
- **Files are written beside and renamed over**, so a crash halfway leaves the old one.

Worker build measured 2026-12-30, each in a process of its own, with 2 or 200 rules: 242 to 429 ms adding the rules,
41 to 73 ms from the finished file, 49 to 56 ms with no rules at all.
