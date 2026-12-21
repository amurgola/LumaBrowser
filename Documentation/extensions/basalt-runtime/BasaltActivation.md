# BasaltActivation

`extensions/basalt-runtime/BasaltActivation.js`

Registers the two Basalt runtime rows, their hooks and the add-on packs.

## Methods

- `BasaltActivation.activate(context, platform = process.platform, arch = process.arch)`
  resolves `{}`. Without `context.llmCatalog.registerRuntime` it warns
  `UNAVAILABLE_WARNING` and stops. On a host no build has an archive for
  ([BasaltCatalog](BasaltCatalog.md)`.offeredOn`: macOS, Windows on Arm) it
  registers nothing. Otherwise it registers every `RUNTIME_ENTRIES` row (the
  LumaByte build, then upstream's) with
  [BasaltRuntimeHooks](BasaltRuntimeHooks.md)`.hooks()`, every row of
  [BasaltModelEntries](BasaltModelEntries.md)`.forHost` (all seven packs, or the
  two that were run on Linux arm64) through `registerModel`, and logs
  `registered runtimes basalt-luma, basalt and <n> add-on models`.

## Why

The hooks module is required lazily, so a host Basalt has no release for never
loads the install helpers. Same shape as the NInfer add-on's activation.
