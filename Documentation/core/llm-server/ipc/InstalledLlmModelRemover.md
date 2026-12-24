# InstalledLlmModelRemover

`core/llm-server/ipc/InstalledLlmModelRemover.js`

Deletes one installed language model from the models folder, for the Setup list's Delete. The twin of the image side's
[InstalledModelRemover](../../image-server/ipc/InstalledModelRemover.md); the delete is permanent (`fs.rmSync`), as it is
there, so the space is free at once.

## Methods

- `new InstalledLlmModelRemover(llmServerService, { remove? })`: `remove(path)` is a test seam for the file delete.
- `remove(model, rootDir)`: `model` is the entry of the scan, `rootDir` the models folder it was scanned from. Resolves
  `{ removed: [path], freedBytes, profiles }` (`profiles`: how many tuned versions went). Refusals throw: `UNKNOWN` for
  no model or one with nothing to delete, `OUTSIDE` when a target is not strictly below `rootDir`. Nothing is deleted
  before every target has passed that check.
- `InstalledLlmModelRemover.targets(model)` -> `[{ path, name, sizeBytes, part }]`, what a delete removes:
  - a folder model (`kind: 'mlx'`, whose `weights[0].path` is the folder): that folder (`part: 'folder'`);
  - any other: its weight files (every shard), with the projector (`mmproj`), the MTP head (`mtp`) and the drafter the
    scan attached to it. A drafter picked from the library in the Drafter dialog (`drafterChoice === 'file'`) belongs to
    another model's folder and stays;
  - an add-on model with a sidecar also takes its `.luma.json` (`part: 'settings'`).
- `InstalledLlmModelRemover.tuneRef(model)`: the `local::<stem>` ref its tuned versions are saved under
  ([ModelSettings](../service/ModelSettings.md)`.localRef`), or null without weights.

## What a delete does, in order

1. Checks every target lies below the models folder (the folder itself is never a target).
2. Stops whichever of the chat server, the tool router and the helper model has one of the files loaded (`status.modelPath`,
   or `status.plan.modelPath`); an idle server and one running another model are left alone.
3. Clears `defaults.modelPath` when it names a deleted file, so the next start does not fail on a missing file.
4. Deletes the targets, then the model's own folder if that left it empty (never the models folder, never a folder
   with anything else in it).
5. Deletes the tuned versions (model profiles) whose base is this model: they have nothing to run on.

Other per-model settings (display name, drafter choice, framework pin, the model's own Tune values, fit results) are
left: they are small, invisible without the file, and apply again if the same file comes back.

A model adopted by link from another tool's library is a link inside the models folder, so only the link goes.

## Why it is reached through LlmModelsView

[LlmModelsView](LlmModelsView.md)`.deleteModel(key)` looks the model up in a fresh scan and hands the scan's own entry
here. The renderer names a model only by its key; it never supplies a path.
