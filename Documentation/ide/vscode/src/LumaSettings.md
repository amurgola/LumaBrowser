# LumaSettings

`ide/vscode/src/LumaSettings.js`

The `luma.*` settings and the workspace folder.

## Methods

- `LumaSettings.read()`: every declared setting with its default. `LumaSettings.workspaceRoot()`: the first `file:`
  folder or ''. `LumaSettings.update(key, value)`: global target.

## inlineSuggestions (2026-12-24)

`luma.inlineSuggestions` (default true): code suggested at the cursor while typing
([CodeSuggestionProvider](CodeSuggestionProvider.md)).
