# ModelShower

`extensions/models-3d/assets/ModelShower.js`

One `show_3d_model` call: takes a saved model or a 3D file on this computer and shows it to the user.

## Methods

- `new ModelShower({ store, publisher, tabs, fsOps })`: a [ModelAssetStore](ModelAssetStore.md), a
  [ModelArtifactPublisher](../chat/ModelArtifactPublisher.md) and a [ViewerTabs](../web/ViewerTabs.md); `fsOps` is a
  test seam.
- `show({ model, path, inTab }, { chat })` -> `{ success, text }`. `model` wins when both are given. Never throws: an
  unknown id, a missing file, a file that is not 3D, one over 300 MB (`FILE_LIMIT`) or a tab that cannot open comes
  back as `success: false` with the reason.

## Where it shows

In a chat the model becomes an artifact, and with `inTab` a viewer tab too. Without a chat (an MCP client) there is no
artifact, so the tab opens whether it was asked for or not.

A file from disk is copied into the store first, as kind `file` titled by its file name, with the id of the
conversation that asked: the viewer serves saved
models only, so a page never names a path on this computer. Showing the same file twice saves it twice (known, not fixed).
