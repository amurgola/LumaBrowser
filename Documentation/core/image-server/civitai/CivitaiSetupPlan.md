# CivitaiSetupPlan

`core/image-server/civitai/CivitaiSetupPlan.js`

The words of the CivitAI site setup's plan card. It is pure: the facts come in from [CivitaiSiteSetup](CivitaiSiteSetup.md) and the text goes back.

## Methods

- `CivitaiSetupPlan.build(preview, facts)` resolves `{ label, summary, steps, warnings }`.
  - `preview` is a [CivitaiSearchView](CivitaiSearchView.md)`.detail`.
  - `facts` holds `{ modelsDir, targetId, loraDir, freeBytes, hasToken, installed: [{ id, label, family }], companionError }`.
- A checkpoint is labelled "Install <model> <version>". Its steps name:
  - the version, file and size;
  - the CivitAI base and the base it runs on here, with picture size, graphics memory and the prompt style;
  - the folder it is saved in;
  - that steps, CFG, sampler, size and prompt profile are derived from the page and its sample images;
  - that Image setup opens at the new model.
- A LoRA is labelled "Add <model> <version> to LoRAs". Its summary names the installed models it fits, by their Models list name. Its steps name the file, the library folder, and the dialog that opens.
- `CivitaiSetupPlan.fittingModels(preview, installed)` returns the installed models whose family the LoRA's base fits.
- Warnings:
  - Not enough free space. The test is file size plus `FreeSpaceGuard.FLOOR_BYTES`, the same test the downloader refuses on.
  - Early access with no CivitAI API key set (`NO_KEY`). It says where to add the key.
  - The creator's licence terms, when the page sets any.
  - A missing companion model (Qwen, Anima).
  - A LoRA that no installed model can use yet.

## Why

The card states what will happen on this PC before anything downloads, and the warnings are the same checks the pipeline makes. Keeping the wording here means it can be unit tested without a download.
