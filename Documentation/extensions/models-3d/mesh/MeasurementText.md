# MeasurementText

`extensions/models-3d/mesh/MeasurementText.js`

Words a part's measurements ([MeshMeasurements](MeshMeasurements.md), in millimetres) for the chat model.

## Methods

- `MeasurementText.describe(measurements)`: one line with the size, the two corners of the bounding box, volume in cm3,
  surface in cm2, triangles, pieces, and `closed (watertight)` or `NOT closed`. Numbers have two decimals at most.
- `MeasurementText.problems(measurements)`: a sentence each for open edges, for edges shared by more than two faces
  (with the advice to make joined shapes overlap) and for separate pieces; empty when there is nothing to say.
