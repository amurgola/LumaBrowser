# ViewerApi

`extensions/models-3d/ui/viewer/ViewerApi.js`

The viewer page's calls to the add-on's [routes](../../web/ViewerRoutes.md). The page sits one folder below the
add-on's address, so every call is relative (`../models`).

## Methods

- `new ViewerApi({ fetchFn })`: a test seam.
- `list()`: the saved records, newest first.
- `record(id)`, `remove(id)`.
- `fileUrl(id)`: the address of the model file, also used as the download link.
- `file(id)`: its bytes as an `ArrayBuffer`.

A refusal is thrown with the reason the add-on gave, or "The 3D Models add-on did not answer." when there is none.
