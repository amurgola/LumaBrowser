# ModelLoaders

`extensions/models-3d/ui/viewer/ModelLoaders.js`

Turns the bytes of a 3D file into a three.js object. Each format's reader is imported only when a file of its kind is
opened.

## Formats

| Format | Up axis | Lengths |
|---|---|---|
| `glb`, `gltf` | Y | the file's own units |
| `stl`, `3mf` | Z | millimetres |
| `obj`, `ply` | Y | the file's own units |
| `3ds` | Z | the file's own units |

STL carries no unit; millimetres is the convention in printing, and OpenSCAD follows it.

## Methods

- `ModelLoaders.formatOf(name)`: the format of a file name, or null.
- `ModelLoaders.extensions()`: every format.
- `ModelLoaders.parse(format, bytes)` -> `{ object, zUp, millimetres }`: `bytes` is an `ArrayBuffer`. Rejects for a
  format it has no reader for.

## Details

- Only the bytes of the one file are read. A `.gltf` that keeps its geometry or textures in separate files, the
  materials file of an OBJ and the textures of a 3DS are not found.
- GLB and glTF files with meshopt compression are read; no Draco or KTX2 decoder is vendored.
- An STL or PLY gets a plain grey material, or its own vertex colours when it has them. A PLY without faces is shown
  as a point cloud.
