# ChatArtifacts

`extensions/models-3d/chat/ChatArtifacts.js`

The add-on's one way to the app's chat artifact store. Core hands the store to no extension directly, so it is found
through the chat router ([ExtensionGlobals](../../../core/shell/extensions/ExtensionGlobals.md)).

## Methods

- `ChatArtifacts.store(globals)`: the store (`create`, `createVersion`, `get`), or null. `globals` is a test seam.

It is looked up again on every call, so the order the app starts its parts in does not matter.

## Used by

[ModelArtifactPublisher](ModelArtifactPublisher.md) and [PictureSource](../engine/PictureSource.md).
