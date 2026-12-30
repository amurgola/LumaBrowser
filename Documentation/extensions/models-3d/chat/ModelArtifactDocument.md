# ModelArtifactDocument

`extensions/models-3d/chat/ModelArtifactDocument.js`

The page of a saved model's chat artifact: a full HTML document with one frame on the
[viewer](../ui/viewer/ViewerPage.md) in its embedded form (`?model=<id>&embed=1`).

## Methods

- `ModelArtifactDocument.render(record)`: the document for a [ModelAssetStore](../assets/ModelAssetStore.md) record,
  with the title escaped.

## Decisions

- **HTML, not a new artifact type:** see [Models3dExtension](../Models3dExtension.md). The panel shows the source above
  the preview.
- **The model is not in the artifact.** The page asks the add-on for the model's record; when that fails, it removes
  the frame and shows the `AWAY` line. That is what a share link or the web app shows, and what this computer shows
  once the model has been removed from the saved models, so the line names both reasons.
- The addresses have no host, so the page works at whatever address the gateway serves the artifact from.
