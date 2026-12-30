# StlMesh

`extensions/models-3d/mesh/StlMesh.js`

Reads a binary STL into its triangles, as [MeshMeasurements](MeshMeasurements.md) needs them.

## Methods

- `StlMesh.parse(buffer)` -> `{ triangleCount, positions }`: `positions` is a `Float32Array` of nine numbers per
  triangle (three corners of x, y, z). The normals in the file are skipped.

Throws when the file is too short, and when the triangle count in it does not match its length. That one check finds
both a file that is cut off and a text STL, which this class does not read.
