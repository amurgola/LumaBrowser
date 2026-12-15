# FrameworksCardModel

`core/llm-server/ui/js/setup-ui/frameworks/FrameworksCardModel.js`

What the Frameworks card shows, worked out from the runtimes view and the [FrameworkStore](FrameworkStore.md): the state [FrameworksTemplates](FrameworksTemplates.md) draws.

## Methods

- `state(view, frameworks, context)` -> `{ formatRows, frames, catalogue, catalogueCount, catalogueOpen, platformKey, runtimesRoot, repoLinks, bareRepoLinks }`. `context`: `{ rows, prefs, npuNames, advice, hints, runtimeRow(record), updateOf(id) }`; `runtimeRow` gives the [RuntimeRowModel](../runtimes/RuntimeRowModel.md) row of a runtime ([RuntimeRows](../runtimes/RuntimeRows.md)`.row`). With nothing installed the frames list is empty ("No framework installed yet. Pick one from the catalogue below.") and the Catalogue opens by default.
- `groups(runtimes)`: the inference rows grouped by `row.framework` (else the row id), in the order each first appears: `[{ id, name, rows }]`. `isInstalled(group)`: any of its rows is.
- `pillText(view)`: "2 of 5 installed", installed frameworks out of all on this host.
- `buildsMeta(installed, total, updateAvailable)`: "2 of 9 installed", plus ", update available", so a closed Builds fold still says there is work in it.
- `formatRows(frameworks, rows)`: one select row per format with `needsChoice` ("GGUF models run on", over its installed frameworks, `formatId` set so the select carries `data-format-framework`); none when no format needs a choice.
- `repoLinks(runtimes)`: each distinct upstream project's releases page, `[{ key, first, text, url }]`.
- A frame: `{ id, name, loads, inUse (serves the default model), buildName (one installed build), builds and activeBuildId (the picker, two or more installed builds), optionsKey, optionsOpen, optionChips, optionRows, buildsKey, buildsOpen, buildsMeta, runtimeRows }`. Builds list installed first in catalog order, then the rest by [HostRuntimeAdvice](../runtimes/HostRuntimeAdvice.md)`.sortRows`. Fold states come from [FoldMemory](../../setup/FoldMemory.md) (closed by default).
- A catalogue group: `{ id, name, loads, runtimeRows }` sorted by advice.

## Globals

None (FoldMemory reads `localStorage`).
