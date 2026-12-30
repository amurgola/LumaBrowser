# HfImageSearchView

`core/image-server/hf/HfImageSearchView.js`

Shapes Hugging Face image repos into what the image search window draws. Pure functions; the renderer never sees raw Hub objects.

## Methods

- `HfImageSearchView.isModelRepo(repo)` false for an addition to a model: a tag in `ADD_ON_TAGS` (`lora`, `template:diffusion-lora`, `controlnet`, `textual_inversion`, `ip-adapter`, `adapter`, `text-encoder`), a `base_model:adapter:` tag, or a repo name that says VAE, LoRA, ControlNet, mmproj or text encoder (`ADD_ON_NAME`).
- `HfImageSearchView.row(repo, { base, catalogRow?, variants? })` `{ repoId, name, author, downloads, likes, gated, adult, updatedAt, baseModel, catalogId, installable, note, pageUrl }`. `adult` is the `not-for-all-audiences` tag. `installable` is true when one of `variants` installs; without `variants` (the Hub sent no file list) the base, or being a catalog model's source, decides. `note` is "The catalog model X comes from this repo.", null for a plain installable repo, else why nothing installs: the base's note, [HfImageResolver](HfImageResolver.md)`.NO_CHECKPOINT`, or the first file's refusal.
- `HfImageSearchView.detail({ row, info, variants, recommended, readme })` the row with `variants`, `recommended`, `licenseNote` and `readme` (Markdown, or null).
