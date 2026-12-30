# ModelFormats

`extensions/models-3d/assets/ModelFormats.js`

The 3D file formats the add-on stores and serves, by file extension, with the content type each is sent as: `glb`,
`gltf`, `stl`, `obj`, `3mf`, `ply`, `3ds`. The page has its own list of what it can read
([ModelLoaders](../ui/viewer/ModelLoaders.md)); a new format goes into both.

## Methods

- `ModelFormats.of(name)`: the format of a file name or a bare extension, in any letter case, or null.
- `ModelFormats.mime(format)`: its content type, `application/octet-stream` for an unknown one.
- `ModelFormats.list()`: every format.
