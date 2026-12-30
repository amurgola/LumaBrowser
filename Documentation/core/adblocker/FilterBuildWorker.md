# FilterBuildWorker

`core/adblocker/FilterBuildWorker.js` (class) and `core/adblocker/filterWorker.js` (worker entry)

Builds the Ghostery filter engine inside a worker thread, from the ads and
tracking lists or the fuller set with cookie banners and annoyances, plus the
user's own rules, and posts the serialized bytes to the parent.

## Methods

- `FilterBuildWorker.run(parentPort, workerData)` builds, or refreshes when
  `workerData.refresh` is set, and posts the bytes (transferring the buffer).
- `FilterBuildWorker.build({ cachePath, annoyances, rules })` returns the
  serialized engine. Uses `FiltersEngine.fromPrebuiltAdsAndTracking`, or
  `fromPrebuiltFull` with `annoyances`, through
  [FilterEngineCache](FilterEngineCache.md): only the first build of a set
  downloads its lists, and only the first one with these `rules` (filter lines)
  adds them. The rules never reach the lists' file. For the fuller set a list
  that answers with an HTTP error fails the build; the library alone would read
  the error page as an empty list and cache that.
- `FilterBuildWorker.refresh({ cachePath, annoyances, rules })` downloads the
  lists again, replaces the cached ones and returns the engine with the rules.
  It throws and leaves every file as it is unless all lists came (an HTTP error
  counts as not come, for both sets) and the result is at least half the size
  of the lists it replaces.
- `filterWorker.js` is the entry the launcher loads by path. It just calls
  `run` and rethrows a failure so it reaches the parent as the worker's `error` event.

`@ghostery/adblocker` is resolved through `@ghostery/adblocker-electron` so the
engine is serialized by the same version the adapter later deserializes.
