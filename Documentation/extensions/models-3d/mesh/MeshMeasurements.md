# MeshMeasurements

`extensions/models-3d/mesh/MeshMeasurements.js`

Measures a triangle mesh the way a person checking a part would. The chat model cannot see the part, so these numbers
are how it checks its own work.

## Methods

- `MeshMeasurements.of(positions)` -> `{ triangles, min, max, size, volume, area, openEdges, sharedEdges, watertight,
  pieces }`, with lengths in the mesh's own unit.

## What the numbers mean

- `volume`: the sum of the tetrahedra each triangle makes with the origin. It is exact for a closed body and means
  little for an open one.
- `openEdges`: edges only one triangle uses, which is a hole.
- `sharedEdges`: edges more than two triangles use, which is what shapes that touch without overlapping leave behind.
- `watertight`: there are triangles, and no open and no shared edges.
- `pieces`: groups of triangles joined by common corners. Two boxes apart are two pieces and can still be watertight.

An STL repeats a corner in every triangle that uses it, so corners at exactly the same position count as one.
