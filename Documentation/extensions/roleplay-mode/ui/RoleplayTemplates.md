# RoleplayTemplates

`extensions/roleplay-mode/ui/RoleplayTemplates.js`

The shapes several roleplay views draw: a character's face (their art, or the initial disc that opens the art studio) in a dialogue line and in the cast roster, and the small turn buttons (redraw an image, remove) of the reply controls, the user turn and the gallery.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `RoleplayTemplates.face(avatarClass, { editable })`: a character's face inside a row that carries the [CastFaces](CastFaces.md)`.face()` fields: the art `img` (`res-display="src"`; `editable` makes it open the studio too, else it is named after the character) and the initial disc button (`.rp-blank-av`, `res-display="!src"`, its colour a `res-attr` style, calling `res.drawArt`). Both sit straight in the line or chip box.
- `RoleplayTemplates.turnButton({ label, on, title, danger, attrs })`, `RoleplayTemplates.removeButton(on, title)`: `UiParts.button` with the `rp-img-btn` classes.
