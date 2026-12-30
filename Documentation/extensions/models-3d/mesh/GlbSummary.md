# GlbSummary

`extensions/models-3d/mesh/GlbSummary.js`

Reads what a GLB file holds from its scene description, without loading the geometry. It is what
[ModelGenerator](../engine/ModelGenerator.md) tells the chat model about a finished model.

## Methods

- `GlbSummary.of(buffer)` -> `{ triangles, meshes, textures }`, or null when it is not a GLB. Only triangle lists are
  counted, not strips or fans, and a mesh used several times in the scene counts once.
