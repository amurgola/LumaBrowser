# CastFaces

`extensions/roleplay-mode/ui/CastFaces.js`

The face a character shows on the page: the art variant that fits a line's emotion (falling back to the neutral face, then the legacy avatar), or, before any art exists, a coloured disc with the name's initial that opens the art studio.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `CastFaces.artFor(character, emotion)`: the stored art (`happy`, `sad`, `angry`, else `base`, else the legacy avatar) as a data URL, or null.
- `CastFaces.emotionOf(text, character)`: the emotion a line shows, read from its words and the character's current state.
- `CastFaces.face(character, emotion)`: the face fields `{ charId, name, src, initial, discStyle, artTitle }` the [RoleplayTemplates](RoleplayTemplates.md) face draws; `initial` is `''` while there is art, so the hidden disc adds no text.
- `CastFaces.discColor(name)`, `CastFaces.dataUrl(image)`: the disc colour hashed from the name, and an image record as a data URL.
