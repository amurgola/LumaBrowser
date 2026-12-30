# ModelAssetStore

`extensions/models-3d/assets/ModelAssetStore.js`

The user's saved 3D models on disk, one folder per model named by its id: `model.<format>`, `asset.json` (the record)
and `source.scad` when the model was built from code.

## Methods

- `new ModelAssetStore({ assetsDir, fsOps, newId, now })`: the last three are test seams.
- `create({ title, format, bytes, kind, source, measurements, conversationId })`: writes the folder and returns the
  record. `kind` says how the model came to be (`part` from code, `generated` from a picture,
  `file` opened by the user). Throws for a format
  [ModelFormats](ModelFormats.md) does not know.
- `get(id)`: the record, or null.
- `list()`: every record, newest first (ids sort by time). A folder with a broken record is passed over.
- `filePath(id)`: the model file's full path, or null.
- `source(id)`: the code, or null.
- `remove(id)`: deletes the folder; false when there is no such model.
- `ModelAssetStore.isId(id)`: whether a value has the shape of an id (`m3d_...`).

The record is `{ id, title, format, kind, file, bytes, hasSource, measurements, conversationId, createdAt }`. A title
is put on one line and cut at 120 characters; without one it is "3D model".

## Decisions

- Ids reach this class from the REST routes and from the chat model, so each one is held to the id pattern before it
  becomes part of a path. An id such as `../m3d_1` is unknown, not an error.
- The record is written last, so a write that failed halfway leaves a folder that is not listed.
- Nothing is removed automatically: a new version of a part is a new saved model beside the old one.
