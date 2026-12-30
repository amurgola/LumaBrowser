# PictureSource

`extensions/models-3d/engine/PictureSource.js`

Finds the picture a 3D model is to be made from.

## Methods

- `new PictureSource({ artifacts, fsOps })`: `artifacts()` gives the app's artifact store or null (default:
  [ChatArtifacts](../chat/ChatArtifacts.md)); `fsOps` is a test seam.
- `read({ image, imagePath }, chat)` -> `{ bytes, mime, name, title }`: `image` is the artifact id of a picture in the chat
  and wins when both are given; `imagePath` is a PNG, JPEG or WebP file of at most 40 MB.

Inside a chat only the pictures of that conversation are found; an id from another one reads as unknown. An MCP client
has no chat (`chat` is null) and may name any picture.

It throws a reason the chat model can act on: nothing given, an unknown id, an artifact that is not a picture, a
missing file, another kind of file.
