# RoleplayData

`extensions/roleplay-mode/ui/RoleplayData.js`

The shape of the roleplay data the page writes: normalising what the setup and edit forms return (ids and seeds for new characters and scenes, profiles, options, the kept memory), the profile in the shape the form edits, and the resets for Restart and Clear story state.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `RoleplayData.normalize(data, previous)`: the saved shape (see [chat-ui](../chat-ui.md) for the rules).
- `RoleplayData.normalizeProfile(character)`, `RoleplayData.profileFormView(current)`: the profile stored and as the form edits it.
- `RoleplayData.resetMemory(data)`, `clearedCopy(current)`, `restart(data)`: the memory wipe, Clear story state and Restart.
- `RoleplayData.currentScene(data)`, `RoleplayData.newId(prefix, index)`.
- `LENGTH_MODES`, `IMAGE_PROFILES`, `HARMONIZE_MODES`.
