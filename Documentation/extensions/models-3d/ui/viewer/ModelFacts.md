# ModelFacts

`extensions/models-3d/ui/viewer/ModelFacts.js`

Words what the viewer knows about a model for its [panel](ViewerPanel.md).

## Methods

- `ModelFacts.subtitle(format, kind)`: for example "STL · Part built from OpenSCAD code"; only the format when the kind
  is unknown.
- `ModelFacts.rows(stats, { millimetres, measurements })` -> `[{ key, label, value }]`: the size and the triangles from
  [ModelStats](ModelStats.md). The size is labelled mm only for a format with real lengths, else "file units". A part
  with saved [measurements](../../mesh/MeshMeasurements.md) also gets its volume, whether it is a closed body, and its
  number of pieces.
