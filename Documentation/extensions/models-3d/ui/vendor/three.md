# three.js (vendor)

`extensions/models-3d/ui/vendor/three/`

[three.js](https://threejs.org) 0.188.0 (`REVISION` 188), MIT (`LICENSE` beside it), copied unchanged from the npm
tarball `three-0.188.0.tgz`, sha256 `6a831e501974e52888e996ef7f02dd6e4d964e469717f3171249a14049d8b8d9`. Third-party
code: it is not held to the house rules and is never edited here.

## Files

Only what the viewer uses. `build/` has the tarball's layout; `addons/` is its `examples/jsm/` folder.

- `build/three.module.js`, `build/three.core.js` (the first imports the second).
- `addons/controls/OrbitControls.js`, `addons/environments/RoomEnvironment.js`: the view
  ([ModelScene](../viewer/ModelScene.md)).
- `addons/loaders/GLTFLoader.js`, `STLLoader.js`, `OBJLoader.js`, `3MFLoader.js`, `PLYLoader.js`, `TDSLoader.js`: one
  reader per format ([ModelLoaders](../viewer/ModelLoaders.md)).
- `addons/exporters/STLExporter.js`: the STL download ([StlExport](../viewer/StlExport.md)).
- `addons/libs/meshopt_decoder.module.js` (set on the GLTF reader), `addons/libs/fflate.module.js` (the 3MF reader),
  `addons/utils/BufferGeometryUtils.js` (the GLTF and 3MF readers), `addons/utils/SkeletonUtils.js` (the GLTF reader).

## How it is loaded

The page's import map (`ui/viewer/index.html`) gives `three` and `three/addons/` these files, so both the viewer and
the addons themselves use the names from three.js's own documentation. There is no bundler and no npm dependency: the
folder travels inside the add-on's zip, and [ViewerRoutes](../../web/ViewerRoutes.md) serves it.

In tests, two `moduleNameMapper` lines in `jest.config.js` send the same two names to this folder, so the tests run the
copy that ships.

## Updating

1. Download the new version's npm tarball and note its sha256.
2. Copy the files listed above over these, unchanged, and the `LICENSE`.
3. Check the relative imports of the copied files: a new version may need a file that is not here yet.
4. Update the version, the checksum and the list on this page.
