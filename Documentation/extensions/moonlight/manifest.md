# manifest

`extensions/moonlight/manifest.js`

The manifest of the Moonlight add-on: what the shell reads to load it.

## Fields

- `id` `moonlight`, `name` Moonlight, `version`, `description`.
- `distributable: true`: taken out of `app.asar` and shipped as its own zip (`npm run build:extensions`).
- `dependencies.required`: `core:database` (the stored settings and the relay account) and `core:browser` (opening
  and driving stream tabs).
- `ui['settings-tab']`: the Moonlight settings tab ([renderer](renderer.md)).
- `main`, `renderer` and `mcpTools` name the three entry files beside it.
