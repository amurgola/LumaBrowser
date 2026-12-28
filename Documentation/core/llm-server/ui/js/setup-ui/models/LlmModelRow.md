# LlmModelRow

`core/llm-server/ui/js/setup-ui/models/LlmModelRow.js`

Builds the shared model row (the mlRow contract, [ModelRowParts](../../models/ModelRowParts.md)) for one LLM scan model: header tags, the facts strip, path, the framework pin, the companion notes, sidecar tags, the shard list, the context-fit matrix and the fit-test block.

## Methods

- `new LlmModelRow({ ctxFit, ownSettings? })` (`ownSettings`: the [ModelOwnSettings](ModelOwnSettings.md) whose Detect settings line a row shows in its progress block); `views(models, frameworks = null)` (the whole scan frame by frame, [ModelFrames](ModelFrames.md), each frame in the shared [ModelTree](../../models/ModelTree.md) order, what [ModelsCard](ModelsCard.md) sets; `frameworks` is the FrameworkStore); `view(m, pos = null, frameworks = null)`, where `pos` is the row's `ModelTree.flatten` place; statics `weightsPath(m)`, `nameKey(m)`, `facts(m)`, `sidecarTags(m)`, `headerTags(m, withQuant)`, `roleBadges(m)`, `mtpBadges(m)`, `speculationOf(m)`, `notes(m)`, `unpaired(m)`, `pairing(m)`, `drafterOffer(m)`, `drafterMissing(m)`, `actions(m)`, `shards(m)`, `fitSlots(m)`; `ACTS` (`drafter`, `hf-page`, `drafter-download`). Everything is row data drawn by templates as text, so a stored display name with quotes (bug C1) or a hostile companion file name cannot inject markup.

## Frames

The Installed models list is split into frames by the framework that runs each model ([ModelFrames](ModelFrames.md)). A frame's first row carries the frame heading ([ModelFrameHead](ModelFrameHead.md)) as the first of its `heads`, above its family heading, and the family tree below starts afresh in every frame. The details of a model whose format two or more installed frameworks load open with the Framework select ([ModelFrameworkPin](ModelFrameworkPin.md)), right under the path. The rows no longer carry the recommended and compatible runtime tags: the frame says which framework runs the model.

## Family grouping

Inside each frame the list renders the shared [ModelTree](../../models/ModelTree.md), the same tree the Defaults dropdown and the chat picker use: a size line's first row carries one heading for the family and line (`.model-group-family`: the family in caps, a `.model-size-badge` "27B" and the line's "N models"), the twin of the chat picker's; a new family's heading is `.is-family-start` and gets the stronger rule. Each row is named by what sets it apart from its siblings (`ModelTree.rowName`: the variant, else the quant), variants largest quant first. The heading and the `.model-quant` chip come from [ModelTreeOptions](../../models/ModelTreeOptions.md) (`heads`, `quantTags`), shared with the image lists. The chip shows only where the name is not already the quant, and the rename pencil always carries the full display name.

## What the scanner's classification looks like on a row

- **Role badge** (`roleBadges`): a `.luma-badge` in the header tags, after the architecture chip, for every `model.role` other than `main`: `draft`, `embedding`, `reranker`, `projector` (mmproj) and `MTP head` (mtp), per `ROLE_LABELS`. It carries `data-role` and `data-role-source`; the tooltip is the scanner's `roleReason`. When `roleSource` is `filename` the badge takes the outlined `muted` variant and the tooltip says the role was taken from the file name, not the GGUF header, because the header could not be read or did not say.
- **Unpaired note** (`unpaired`): a `.model-note[data-unpaired=N]` under the facts on a model whose `unpairedCompanions` is non-empty: "Not attached: projector `file`, drafter `file`. More than one model in this folder could claim them; rename a file after the model it belongs to, or move it into that model's own folder, to attach it." Kind labels come from `COMPANION_LABELS` (`mmproj`, `drafter`, `mtp`).
- **Pairing line** (`pairing`): a `.model-note[data-pairing=status]` on a standalone companion entry (an mmproj-only or mtp-only entry, or a lone draft-role weights entry) whose `pairing.status` is not `paired`: "Listed on its own: {the pairer's reason} (candidate stems)." The wording is the `GgufCompanionPairer` verdict, never a new state. With a verdict present the `mmproj-only` / `mtp-only` sidecar tag drops its old "(no main weights in this dir)" suffix.
- **Drafter tag and offer**: an attached drafter (`m.drafter`) is a `drafter · size` sidecar tag whose tooltip lists the files with their header block size. A model the catalog knows (`m.drafterOffer`, from [LlmModelsView](../../../../ipc/LlmModelsView.md)) and that has no drafter yet gets a `.model-note.model-drafter-offer[data-drafter-offer=id]` under the facts (`drafterOffer`): "Speculative drafter available: DFlash2 for Qwen3.8-27B (repo, size). <blurb>" and a `Download drafter` action (`drafter-download`, carrying `target`, `drafterId` and `modelPath`; the license note as tooltip) that [DrafterDownloads](DrafterDownloads.md) handles. When `engineSupported` is false the button is replaced by "Needs a llama.cpp runtime."
- **MTP badge**: `mtpBadges(m)` shows `MTP` only when MTP will run (`speculationOf(m)`: the scan's `speculation`, else the drafter, else the head). A head left idle shows a muted `MTP unused` badge whose tooltip says why (a drafter file runs instead, or speculation is off under Drafter).
- **Drafter button and choice**: every plain GGUF main model gets a `Drafter` action (`drafter`, the twin of the image rows' `LoRAs / speed`) that opens [DrafterModal](DrafterModal.md). The tag reads `drafter (chosen)` for a swapped file and `drafter off` when switched off; a chosen file that is gone (`m.drafterChoiceMissing`) gets a `[data-drafter-missing]` note.
- **Own settings and Detect settings** ([ModelOwnSettings](ModelOwnSettings.md)): a model with settings of its own shows them on a line after the facts ("Own settings: Temperature 0.6 · Top P 0.95. Some were filled in from the model card of owner/name."), and a model downloaded from Hugging Face that got nothing from its card gets a `Detect settings` action (`detect-settings`) right after `Tune`.
- **Hugging Face page**: a model downloaded from Hugging Face (`m.hubRepo`, from [LlmModelsView](../../../../ipc/LlmModelsView.md)) gets a `Hugging Face page` action (`hf-page`, carrying `repo`) next to `Drafter`; [ModelsCard](ModelsCard.md) opens the repo page in a browser tab.
- **Chat template** (`facts`): `no chat template` joins the facts strip when `model.gguf.hasChatTemplate === false` and the role is one that would use a template (not embedding, reranker, mmproj or mtp). A present template is the norm and gets no fact.

## Globals

None.

## Changes (2026-12-14, structured rows)

Every `*Html` builder became a data builder (`facts`, `notes`, `unpaired`, `pairing`, `drafterOffer`, `drafterMissing`, `actions`, `roleBadges`, `mtpBadges`, `shards`). The fit-test slot is a `fits` entry `{ key, path }` drawn as `.model-fittest[data-fit-path]`, where FitTestView mounts; the slot no longer carries an `id`.

## Changes (2026-12-24, list clean-up)

- The path line of a model in the models folder itself no longer prints the scanner's `.`: `_path` gives no folder for
  it, the template hides an empty folder or file, and a path with neither draws nothing.
- Head tags end with the tuned badge and the row has a `tuned` block ([TunedVersions](TunedVersions.md)).
- Actions, in bar order: `tune` (for a model with `m.tuneRef`; carries `tuneRef` and `modelLabel`, and saving its values
  as a profile there is how a tuned version is made), `drafter`, `hf-page`, then `delete-model`
  ([ModelDelete](ModelDelete.md)).

## Changes (2026-12-24, tabs)

`frames(models, frameworks)` -> `[{ frame, rows }]`: the same rows frame by frame, without the frame headings, which is
what the Models card shows one frame at a time ([ModelTabs](ModelTabs.md)). `views()` is those rows in one list with
each frame's heading on its first row, as before.
