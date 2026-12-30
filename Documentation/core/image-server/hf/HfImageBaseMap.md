# HfImageBaseMap

`core/image-server/hf/HfImageBaseMap.js`

Works out which base an image repo on Hugging Face is, in the base names the app already maps to import bases ([CivitaiBaseMap](../civitai/CivitaiBaseMap.md)). It reads only what the repo says about itself: its id, its tags (the diffusers pipeline, its `base_model:` tags) and the architecture of its GGUF files. Licence, region, paper and dataset tags are left out.

## Methods

- `HfImageBaseMap.baseModel({ repoId, tags, architecture })` the base name, or null. `RULES` is an ordered list of `[name, pattern, second pattern?]`; the first rule whose patterns all match the repo's words (one lowercase line) names the base.
- `HfImageBaseMap.resolve(facts)` the same shape as `CivitaiBaseMap.resolve`: `{ supported, baseModel, baseType, family, kind, profile, recipe, defaults, reason, note }`. A name in `OWN_NOTES` (Krea 2, MiniMax-H3-Image, video models) and a repo that names no base (`UNKNOWN_NOTE`) answer `supported: false` with their sentence; every other name is answered by `CivitaiBaseMap.resolve`, so an importable base brings its import base, prompt profile and few-step recipe.

## The order of the rules

Architectures the runtimes do not load and newer generations come before the names they contain: PixArt before the "XL" rule, FLUX.2 and FLUX.3 before FLUX.1, Qwen-Image 2.1 before Qwen-Image. "xl" counts at the end of a name ("RealVisXL", "Juggernaut-XL") but not inside "xxl" (a T5 encoder). The plain tag `stable-diffusion` names nothing: it sits on SD 1.5 and SDXL repos alike.

## Why

Hugging Face has no base model field. Nothing is guessed: a repo the rules do not know is reported as unknown, and "Import custom model" still installs its file with a base the user picks.
