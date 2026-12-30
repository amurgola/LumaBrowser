# HfImageResolver

`core/image-server/hf/HfImageResolver.js`

Turns a Hugging Face image repo into what can be installed from it. The image search reads verdicts from it ([HfImageBrowser](HfImageBrowser.md)) and the importer installs through it ([ImageModelImporter](../ipc/ImageModelImporter.md)`.fromRepo`), so the two always agree.

## Methods

- `new HfImageResolver({ hub?, listing?, catalog?, now? })`. `hub` is [HfImageHub](HfImageHub.md) (`info`), `listing` is [HfRepoSiblings](../ipc/HfRepoSiblings.md)`.fetchListing`, `catalog` an [ImageModelCatalog](../models/ImageModelCatalog.md).
- `read(repoId)` `{ info, listing }`: the repo's facts and its file list pinned to one commit, read together. Access failures reject.
- `variants({ info, listing }, { sized? })` `{ base, variants, recommended }`: the repo's base ([HfImageBaseMap](HfImageBaseMap.md)), every checkpoint file ([HfImageFiles](HfImageFiles.md)) with its verdict, and the index of the one offered first. `sized: false` judges a search row's bare file names.
- `catalogRows(repoId)` the catalog models whose diffusion file comes from that repo (`files.diffusion.repo`, any letter case).
- `resolve({ repoId, file? })` the import of one file (`file` is its repo path; without one, the first offer): `{ entry, expectations: { expectedSize?, expectedSha256? } }`, or `{ error }`: `NO_CHECKPOINT`, the file is not a checkpoint of the repo, `IN_CATALOG(label)`, or the file's own refusal.
- `HfImageResolver.verdict(checkpoint, { info, listing, base, rows, alone })` one file: `{ ...checkpoint, label, installable, reason, catalog, baseType, profile, kind, defaults }`.
- `HfImageResolver.origin`, `expectations`, `licenseNote(info)`, `pageUrl(repoId)`.

## The verdict of a file

1. It is a catalog model's file (the row's `diffusion.file`, or one of its quants): `catalog: { id, label, kind, licenseNote, quant, preferred }`. It installs as that model, with the files the row lists.
2. The repo's base does not import: `reason` is the base's note.
3. [ImportedEntryBuilder](../ipc/ImportedEntryBuilder.md) refuses it (a Flux `.safetensors` has no text encoders): `reason` is its sentence.
4. Otherwise it imports: the base's import base, prompt profile, kind and starting settings.

The first offer is a catalog model's own default quant; else the most wanted quant among the files that install.

## The entry

Built by `ImportedEntryBuilder` with the file's URL at the listing's commit (`HfHubClient.resolveUrl`), its size as `approxBytes`, the base's profile and recipe, and the base's family (a Chroma quant keeps `chroma` on the `flux` base). It is named after the repo when the repo has one checkpoint, else after the file. `licenseNote` is the repo's licence tag when it has one. `entry.huggingface` is `{ repoId, file, revision, sha256, pageUrl, fetchedAt }`, which the manifest keeps ([ImageManifestBuilder](../ipc/ImageManifestBuilder.md)) so the search can mark the file as downloaded.
