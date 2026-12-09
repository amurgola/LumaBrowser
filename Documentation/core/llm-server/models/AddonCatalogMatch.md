# AddonCatalogMatch

`core/llm-server/models/AddonCatalogMatch.js`

Finds the add-on catalog entry ([ModelCatalogRegistry](ModelCatalogRegistry.md))
that a scanned add-on file is when the file has no `.luma.json` sidecar.

## Methods

- `AddonCatalogMatch.entryFor(model, entries)`: among `entries` of the model's
  `kind`, the one whose `file.filename` is the first weight file's name, else
  the first whose `filePattern` (a case-insensitive regular expression string)
  matches it; null when none does. A malformed pattern matches nothing.

## Why

A file copied into the models folder by hand, or downloaded outside the app,
has no sidecar, so the scanner had no `requiresRuntime` for it and any runtime
that loads its kind could be picked. For two builds of one engine that is wrong
when the older one cannot read the file: on 2026-12-08 a Qwen4 35B A3B Basalt
pack without a sidecar was launched on upstream Basalt v0.5.5 (the active build)
and died with "expert layout: layer 0 blob is ... but its formats make ...".
[ModelClassifier](../scanner/ModelClassifier.md) now asks here before falling
back to every runtime of the kind.
