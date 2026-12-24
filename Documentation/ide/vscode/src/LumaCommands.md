# LumaCommands

`ide/vscode/src/LumaCommands.js`

Registers every `luma.*` command package.json declares.

## Methods

- `new LumaCommands({ session, view, editorContext })`; `handlers()` (id to handler), `register(context)`.
- `LumaCommands.EXTENSION_ID` (`lumabyte.luma-vscode`, matches VscodeExtensionInstaller), `MAX_ATTACHED_FILES` (12, warning only).

## Agent picker (2026-12-24)

"Answer As" shows each agent's `modelLabel` (the ref when the app sent none).
