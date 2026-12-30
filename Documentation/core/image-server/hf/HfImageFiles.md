# HfImageFiles

`core/image-server/hf/HfImageFiles.js`

Picks, out of a Hugging Face repo's file list, the files that are an image checkpoint on their own, and names the one to offer first.

## Methods

- `HfImageFiles.isCheckpointPath(repoPath)` true for a `.gguf` or `.safetensors` file that is not in a component folder (`COMPONENT_DIRS`: the folders of a diffusers layout such as `unet/`, `transformer/`, `vae/`, `text_encoder/`, and ComfyUI's `loras/`, `text_encoders/`, `model_patches/`), not named like a piece beside a model (`COMPONENT_NAMES`: VAE, T5, CLIP, mmproj, LoRA, ControlNet, a vision-language text encoder) and not a shard of a split GGUF.
- `HfImageFiles.checkpoints(files, { sized? })` `files` is `[{ path, size, sha256 }]`. Resolves `[{ path, file, stem, bytes, sha256, format, quant }]` in the listing's order. A file under `MIN_BYTES` (1 GiB) is a piece, not a model. `sized: false` is for a list of bare names (a search row's), where the size is not known and the path alone decides.
- `HfImageFiles.recommended(checkpoints)` the index of the first of `PREFERRED_QUANTS` (Q4_0, Q4_K_S, Q4_K_M, Q5_0, Q5_K_S, Q6_K, Q8_0) the list has, else 0.

`quant` is read from the end of the file's name (`Q4_K_M`, `F16`, `BF16`), in any case, and is `''` when the name carries none.

## Why

`.ckpt` files are left out: they are pickles. The size floor is what tells a VAE or a LoRA at the root of a repo from a checkpoint when its name does not.
