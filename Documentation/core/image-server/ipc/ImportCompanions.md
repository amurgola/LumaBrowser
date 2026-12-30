# ImportCompanions

`core/image-server/ipc/ImportCompanions.js`

Links the companion files a diffusion-only import needs (VAE, text encoders, vision projector) in from an installed model of the same family (for a Flux or Chroma GGUF, of the Flux families). The lookup is separate from the linking so an import can be refused before gigabytes are downloaded.

## Methods

- `ImportCompanions.attach(entry, dir, modelsDir)` dispatches on `entry.baseType`: Qwen bases -> `attachQwen`, `anima` -> `attachAnima`, `flux` -> `attachFlux`, else null.
- `attachQwen(entry, dir, modelsDir)` needs a sibling manifest with `llm`, `vision` and `vae`; the family must match `entry.family` (default `qwen-image-edit`), and a manifest with no family is accepted only for that legacy edit base. Adds `vae`, `llm`, `vision` (loader flag from the source, default `--llm_vision`).
- `attachAnima(entry, dir, modelsDir)` needs a sibling whose manifest family or id is `anima` with `vae` and `llm`.
- `attachFlux(entry, dir, modelsDir)` needs a sibling of the `FLUX_FAMILIES` (`flux`, `flux-kontext`, `chroma`) with `vae`, `clip_l` and `t5xxl`; an entry of the `chroma` family needs only `vae` and `t5xxl` (Chroma is conditioned on T5-XXL alone), so an installed Chroma serves a Chroma import but not a Flux one.
- `check(entry, dir, modelsDir)` the lookup alone: `{ error }` with the same missing-set text when the base needs a set that is not installed, else null; nothing is linked. [ImageModelImporter](ImageModelImporter.md) runs it before a download or copy.
- Results: `{ ok: true, from: <folder> }`, `{ error }` (the missing-set texts `QWEN_21_MISSING`, `QWEN_EDIT_MISSING`, `FLUX_MISSING`, `CHROMA_MISSING`, `ANIMA_MISSING` (which also says the Anima catalog rows come from the Anima Image Model add-on and where to enable it), or `Failed to link <Qwen|Anima|Flux> companion files: <reason>`). Files are hardlinked, copied when linking fails, and kept when already present.

## Why

The scanner only resolves files inside the model's own folder. Companion sets are family-scoped: Qwen-Image-Edit 2509 runs on Qwen2.5-VL and the original VAE, Qwen-Image 2.1 on Qwen3-VL-8B and its own VAE; neither loads with the other's files.

## Changes (2026-12-30)

Flux companions are new. Before, an imported Flux or Chroma GGUF (from CivitAI or a link) was written with its diffusion file alone and could not load, although [ImportedEntryBuilder](ImportedEntryBuilder.md)'s refusal of a single Flux `.safetensors` already promised that a GGUF reuses the Flux VAE, CLIP-L and T5-XXL. A Flux import is now refused before the download when no Flux set is installed.
