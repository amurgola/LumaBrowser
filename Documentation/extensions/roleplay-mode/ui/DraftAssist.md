# DraftAssist

`extensions/roleplay-mode/ui/DraftAssist.js`

The setup form's AI drafting (the shooting-star buttons): a premise rolled from a table of ingredients, a tone and an art style grown from it, a character's name and persona, and a whole new character. Text already in the box is the user's direction. Streamed assists return a spec the form engine streams into the box.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `DraftAssist.scenario`, `style`, `tone`, `characterName`, `characterPersona`, `newCharacter`: the assists the [SetupSchema](SetupSchema.md) fields call with `{ api, rootModel, value, setStatus }` (plus `siblingModel` or `items`).
- `DraftAssist.cleanText`, `cleanStyle`, `cleanName`: tidy a model reply (quotes, labels, thinking).
- `DraftAssist.parseCharacter(text)`: the `{ name, persona, appearance }` of a whole new character.
- `DraftAssist.noThinkMessages(system, user)`: the messages with thinking switched off.
- `INGREDIENTS`, `TIMEOUT_MS`.
