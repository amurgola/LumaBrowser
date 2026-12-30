# ModelStats

`extensions/models-3d/ui/viewer/ModelStats.js`

Counts what a loaded model is made of and how big it is.

## Methods

- `ModelStats.of(object)` -> `{ triangles, vertices, size: [x, y, z] }`: for a three.js object as
  [ModelLoaders](ModelLoaders.md) returned it, before [ModelScene](ModelScene.md) turns it, so the size is along the
  file's own axes and in its own numbers. An empty object is all zeros. Points count as vertices, not triangles.
