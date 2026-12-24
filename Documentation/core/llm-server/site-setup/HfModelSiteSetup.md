# HfModelSiteSetup

`core/llm-server/site-setup/HfModelSiteSetup.js`

The site-setup offer for Hugging Face model pages: on a model repo (or a file inside one) it offers "Install <name>", shows what that means, and downloads and configures the model the same way the Search models modal does. Registered with [SiteSetupRegistry](../../site-setup/SiteSetupRegistry.md) by [LlmServerIpcHandlers](../LlmServerIpcHandlers.md); carried out by [DirectSetupRun](../../site-setup/DirectSetupRun.md) (`run`, no model).

## Offer

- `id` `llm-server.huggingface`, `label` `Install model` (the plan's label names the model), `source` `LLM Setup`, `hosts` `huggingface.co` and `hf.co`.
- `isBound(tab)`: true when the chosen file is already in the models folder (flat or in its `owner__repo` folder), or the one model download running (from here or from the modal) is that file. The island then offers nothing.
- `plan(tab)`: null for anything [HfPageAddress](../models/HfPageAddress.md) does not read as a model repo, for a repo with no GGUF quant, and for a repo [HfModelFilter](../models/HfModelFilter.md) says is not a chat model; otherwise the card from [HfInstallPlan](HfInstallPlan.md).
- `run(tab, { progress, signal })`: downloads through [ModelFileDownloader](../ipc/ModelFileDownloader.md) with the request the modal builds (`HfModelSiteSetup.request(variant)`), reports through [HfInstallProgress](HfInstallProgress.md), forwards `done` to the LLM tab (`sendModelEvent`) so its library refreshes, then opens the LLM tab's Models directory on the new model (`LLMServerService.showModel`) without loading it. Stop or closing the tab aborts the download; the bytes are kept as `.partial`, so a later Start or a modal download resumes.

## Which file

A file view (`/blob/<rev>/<file>.gguf`) installs that file when it is one of the repo's quants. Otherwise the quant comes from [GgufQuantChoice](../models/GgufQuantChoice.md), the same choice the modal preselects. The vision projector, MTP head and drafter come from ModelCompanions, as in the modal.

## Why it never probes

`plan` and `isBound` run on every navigation, so they read the hardware snapshot already cached (`HfRepoBrowser.expandFromSnapshot`, `ModelWizard.snapshotHardware`) and never start a probe; an unmeasured PC gets the smallest quant and a warning. Repo facts are cached for 10 minutes per repo and file.

## Image repos

Not offered. The image server installs Hugging Face models only through its known recipes and direct file links, inside ImageModelImporter, which `ImageIpcHandlers` builds privately and `imageServerService` does not expose. An image offer would need the image server to expose something like `importFromHubUrl(url, send)`, an installed check and a page-to-recipe planner.

## Downloads list (2026-12-23)

The install starts through the language models' channel of the app's downloads list when the app has registered one (`listed()`, by default [LlmModelDownloads](../ipc/LlmModelDownloads.md)`.registered()`): `run('model', request, { also, signal })`. It is then listed on the downloads page and the toolbar like a download from the modal, and can be resumed from there. Without a channel (a test of this class) it calls the downloader directly, as before.
