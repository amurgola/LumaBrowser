# HfInstallPlan

`core/llm-server/site-setup/HfInstallPlan.js`

Writes the plan card of the Hugging Face page offer ([HfModelSiteSetup](HfModelSiteSetup.md)): what will be downloaded, why that quant, where it lands, what gets configured, and what might stop it.

## Methods

- `HfInstallPlan.build({ facts, destDir, freeBytes, hasToken })` `{ label, summary, steps, warnings }`. `facts` is what the offer gathered: the repo, the chosen variant with its fit, the reason key from [GgufQuantChoice](../models/GgufQuantChoice.md), the companions (vision projector, MTP head, drafter) and whether the repo is gated.
  - `label` is `Install <name>`, the repo name without a trailing `-GGUF`.
  - Steps: download the file (quant, size, reason, fit label and predicted speed); one step per companion; "Save it (or them) in <dir>"; fill in the sampler settings the model card recommends; open the LLM tab at Models directory on this model, not loaded.
  - Warnings: the PC was never measured; nothing fits (too big); free space below the total plus a floor; a gated repo with no token set.
- `HfInstallPlan.displayName(repoId)`, `HfInstallPlan.totalBytes(facts)`.

Sizes are written with `FreeSpaceGuard.format`.
