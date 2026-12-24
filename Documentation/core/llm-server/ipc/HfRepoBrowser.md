# HfRepoBrowser

`core/llm-server/ipc/HfRepoBrowser.js`

The wizard's live model browser over the Hugging Face Hub. Metadata only. Searches, expansions, cards and the hardware budget are remembered for minutes, so a second look (or a hover prefetch followed by the click) costs no second probe or request.

## Methods

- `new HfRepoBrowser({ wizard, search?, gguf?, mlx?, readme?, filter?, liveCatalog?, curated?, now? })`
  (defaults `HfModelSearch`, `HfGgufRepo`, `HfMlxRepo`, `HfReadme`, `HfModelFilter`, `LiveCatalog.shared`,
  `CuratedModelCatalog.MODELS`, `Date.now`).
- `search({ query, sort, limit, mlx, fit })` `{ results, hidden: { notChat, tooBig } }`. GGUF mode fetches
  `OVERFETCH` (2) times the limit, runs [HfModelFilter](../models/HfModelFilter.md) with the hardware
  (dropping non-chat repos, badging each row with a Q4 fit, and with `fit` dropping too-big rows) and trims to
  the limit; MLX mode passes the rows through (no GGUF facts). Remembered per argument set for
  `SEARCH_TTL_MS` (5 minutes). A GGUF query that reads as a Hugging Face address
  ([HfPageAddress](../models/HfPageAddress.md), with or without `https://`) searches for that repo only, keeps the
  exact match unfiltered (nothing hidden) and adds `address: { repoId, file }`, so the modal can open it at once.
- `hardware()` the wizard's budget, probed at most once per `HARDWARE_TTL_MS` (1 minute); null when the probe fails.
- `catalogLive({ force })` `{ models, source, errors }`.
- `search` and `expand` take `format` (`'gguf'`, `'mlx'`, or the format of an installed framework such as
  `'basalt'`); the older `mlx` flag still means MLX (`HfRepoBrowser.formatOf`). For a framework's own format the
  tag and the pack extension come from the constructor's `hubSource(format)` (the installed build's declaration,
  [HubSources](../runtimes/HubSources.md)), never from the caller; a format no installed framework declares
  rejects with `UNKNOWN_FORMAT`. Such a search is unfiltered, and `expand` returns the repo's packs
  ([HfPackRepo](../models/HfPackRepo.md)) as variants with `fit: null`, plus `format` and `extension` on `info`.
- `expand(repoId, { mlx })` `{ info, hardware }`. GGUF: the repo's variants, each with
  a `FitClassifier` badge (paramsB from the repo, MoE active parameters from a
  curated repo of the same id); MLX: one synthetic variant `{ quant, file: owner__repo,
  approxBytes, sharded: false, mlx: true, repoId, fit }` with an `MlxFitClassifier`
  badge. No hardware (probe failed) means `fit: null`. A failure rethrows with
  `code` (or null) and is not remembered. Remembered per repo and mode for `REPO_TTL_MS` (10 minutes).
  GGUF `info.recommended` is [GgufQuantChoice](../models/GgufQuantChoice.md)`.choose(variants)` (`{ index, reason }`),
  the quant the modal preselects and the page offer installs.
- `expandFromSnapshot(repoId)` the GGUF `expand` with the hardware snapshot already cached
  (`ModelWizard.snapshotHardware`), never a probe; for the Hugging Face page offer, which runs on every navigation.
  Remembered apart from `expand` (`snapshot:<id>`).
- `readme(repoId)` `{ readme }` (null for no card); a failure rethrows with `code`. Remembered like `expand`.

## Why

The Hub's GGUF summary has no expert counts, so a MoE repo would be predicted as
dense (slower than it is). An MLX repo is one logical model, downloaded whole.
The hardware probe spawns nvidia-smi and took seconds on every click of a result;
the budget does not change between two clicks, so one probe per minute (from the
service's diagnostics snapshot through [ModelWizard](ModelWizard.md)) serves them all.
Caches are [PromiseTtlCache](../../shared/cache/PromiseTtlCache.md) instances.

## Changes (2026-12-24)

- `search({ ..., days })` passes the window to [HfModelSearch](../models/HfModelSearch.md) (the days are part of the
  memory key) and trims the answer to the limit.
- `new HfRepoBrowser({ ..., installed })`: an [InstalledHubModels](InstalledHubModels.md). With one, every `search`
  answer has `installed` on each row and every `expand` answer `installedPath` on each variant. The marks are added
  after the memory, to a copy, so a download or a delete shows on the next call. `expandFromSnapshot` (the page
  offer) is not marked.
