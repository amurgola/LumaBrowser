# CivitaiSiteSetup

`core/image-server/civitai/CivitaiSiteSetup.js`

The site-setup offer for civitai.com model pages. On a page such as `https://civitai.com/models/<id>/<slug>` (with or without `?modelVersionId=`) the island offers "Install <model> <version>" (checkpoints) or "Add <model> <version> to LoRAs" (LoRAs); Start runs the same pipeline as Image setup > Browse CivitAI, so both paths end in the same installed model and settings. No model is needed to plan or run it: it is a `run` offer, never an `agent` one. Registered with [SiteSetupRegistry](../../site-setup/SiteSetupRegistry.md) by [ImageIpcHandlers](../ImageIpcHandlers.md)`.register`.

## Methods

- `new CivitaiSiteSetup({ browser, importer, loraInstaller, slot, loras, imageServerService, focus, forward, scanner?, freeSpace?, hasToken? })`:
  - `browser`: [CivitaiBrowser](CivitaiBrowser.md).
  - `importer`: [ImageModelImporter](../ipc/ImageModelImporter.md).
  - `loraInstaller`: [CivitaiLoraInstaller](../ipc/CivitaiLoraInstaller.md).
  - `slot`: the shared [ImageDownloadSlot](../ipc/ImageDownloadSlot.md).
  - `loras`: [ImageLoraLibrary](../ipc/ImageLoraLibrary.md).
  - `focus`: [ImageSetupFocus](../ipc/ImageSetupFocus.md).
  - `forward(type, payload)`: sends each pipeline event to every window on the model-event channel.
- `offer()` returns the registry entry:
  - `id`: `image-server.civitai`.
  - `label`: `Install from CivitAI`.
  - `source`: `Image Server`, the name the Setup view gives the feature.
  - `hosts`: `['civitai.com']`.
  - It also carries `isBound`, `plan` and `run`.
- `isBound(tab)` is true while this page's install runs, whether it started here or from Browse CivitAI (the slot's active id is the import id or `civitai-lora-<versionId>`). It is also true once the version is installed: a checkpoint manifest whose `civitai.versionId` matches, or a LoRA whose library listing has that version id.
- `plan(tab)` resolves a [CivitaiSetupPlan](CivitaiSetupPlan.md), or `null` in two cases:
  - The page is not a model page.
  - The version cannot be installed (an unsupported base, a DoRA, a type that is neither a checkpoint nor a LoRA).
- `run(tab, { progress, signal })` installs the version, with progress lines from [CivitaiSetupProgress](CivitaiSetupProgress.md).
  - **Checkpoint**: `importer.fromCivitai`, then Image setup opens at the new model with its Tune dialog.
  - **LoRA**: `loraInstaller.install`, then the LoRAs dialog of the first installed model it fits opens, or the Models card when none fits.
  - A refusal (no room, gated, a missing companion) throws the importer's message.

## Stop and tab close

`signal` aborts on both Stop and tab close: [DirectSetupRun](../../site-setup/DirectSetupRun.md) cannot tell them apart. Either way, an install this page started is cancelled through the slot, as the Models card's Cancel does.

- The `.partial` file stays in the model's folder for a later resume.
- No manifest is written, so nothing half installed is listed.
- An install started from Browse CivitAI is never cancelled from a page.

Because of this, a download dies with its tab.

## Why

- The offer reads the same cached [CivitaiBrowser](CivitaiBrowser.md) detail the modal shows, so the island and the modal agree on the version, the file and the verdict.
- The pipeline events go to every window, so the Models card shows an island install's progress and blocks a second download.

## Downloads list (2026-12-23)

A checkpoint or LoRA install starts through the image models' channel of the app's downloads list when the app has registered one (`listed()`, by default [ImageModelDownloads](../ipc/ImageModelDownloads.md)`.registered()`), under `importModelFromCivitai` or `importLoraFromCivitai`, so it is listed and can be resumed from the downloads page. Without a channel it calls the importer or the LoRA installer directly, as before.
