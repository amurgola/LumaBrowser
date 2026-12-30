# ModelGenerator

`extensions/models-3d/engine/ModelGenerator.js`

One `generate_3d_model` call from start to finish: find the picture, have the engine make a textured GLB from it, save
it, show it in the chat and report.

## Methods

- `new ModelGenerator({ sources, engine, store, publisher, viewerUrl, now })`: [PictureSource](PictureSource.md),
  [TrellisEngine](TrellisEngine.md), [ModelAssetStore](../assets/ModelAssetStore.md),
  [ModelArtifactPublisher](../chat/ModelArtifactPublisher.md), the address of a saved model, and a clock (test seam).
- `generate({ image, imagePath, title, resolution, seed, faces, texture }, { chat, onProgress })` ->
  `{ success, text }`. Never throws.

## What happens

- An engine or model that is not installed is said first, before the picture is read, with where to install it.
- `onProgress` gets "Starting the 3D engine", then "Waiting for the 3D engine" or "Making the 3D model" with the time
  the job has run. The server reports no steps, so there is no percentage.
- Stopping the chat's turn ends the job (`chat.isAborted`).
- The result is saved as kind `generated`, titled by the call, else by the picture.
- The report gives the artifact (or the file and the viewer address outside a chat), the size, the triangles and
  whether there is a texture ([GlbSummary](../mesh/GlbSummary.md)), and the seconds it took. It always ends with what
  one picture cannot know: the hidden sides are a guess, and the surface is a thin skin, so a print needs the slicer's
  "close holes" or a remesh.

A new attempt is a new model and a new artifact; there is no `revises` here.

## Text to 3D

There is no separate path. The tool's description tells the chat model to generate a picture first and to pass its
artifact id ([Models3dToolSet](../tools/Models3dToolSet.md)).

## Not verified

No model has been generated: see [TrellisEngine](TrellisEngine.md).
