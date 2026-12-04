# AddonRendererModule

`core/shell/extensions/AddonRendererModule.js`

Where the shell loads an installed add-on's ES-module renderer from, and the import map that makes its
relative imports land where they would if the add-on were bundled.

## Methods

- `AddonRendererModule.bundledFolders(bundledDir, installedFolders?)` -> the names of the folders in the app's
  extensions dir, read from disk: bundled extensions and shared folders that have no manifest (`ui-kit`),
  leaving out loose files and any folder name an installed add-on has (the installed copy wins).
- `AddonRendererModule.describe(manifest, bundledDir, bundledFolders)` -> `{ url, imports }`:
  - `url`: the file URL of `manifest.renderer` inside `manifest._dir`;
  - `imports` (U is the user data dir as a file URL, A the app root): `U/` -> `A/` (so
    `../../../core/...` from the add-on reaches the app's core), `U/extensions/` -> itself (the add-on's
    own files and other installed add-ons), and `U/extensions/<bundled folder>/` -> `A/extensions/<folder>/`
    for each of `bundledFolders` (so `../../ui-kit/...` reaches the bundled ui-kit). The browser picks the
    longest matching prefix.

## Why the folders come from disk

Until 2026-12-04 the list was the bundled extensions' manifests. `ui-kit` is shared files with no manifest, so it
was never mapped, and in a packaged build every installed add-on that imports it (Hub, Timed Tasks, Page Change
Detector, Site APIs, the CDP and Selenium drivers) failed to load its renderer with a file-not-found on
`<user dir>/extensions/ui-kit/...`: its main side ran, its settings tab never appeared.

## Used by

[RendererExtensionList](RendererExtensionList.md) puts both on the row (`rendererUrl`,
`rendererImports`); the shell's [RendererScriptLoader](../ui/extensions/RendererScriptLoader.md) adds the
import map and loads the module.
