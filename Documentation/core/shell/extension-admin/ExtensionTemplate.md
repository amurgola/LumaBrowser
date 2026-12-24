# ExtensionTemplate

`core/shell/extension-admin/ExtensionTemplate.js`

Scaffolds a new extension from the name the user typed in the Extensions tab.

## Methods

- `new ExtensionTemplate({ extensionManager })` (`userExtensionsDir`, `extensionsDir`).
- `create(extName)` makes `<Slug.from(name)>` in the user extensions folder (the
  bundled one is inside the read-only app.asar in an installed app), with
  `manifest.js` (id, name, version 1.0.0, a settings tab), `main.js` (activate /
  deactivate skeleton) and `renderer.js` (registers the settings tab, exposed as
  `window.__ext_<id with _>`). `{ success: true, extensionId, dir }`, or
  `{ success: false, error: 'Extension directory "<id>" already exists' }` when the
  user or the bundled folder has it; a name without a letter or digit is refused.
- `ExtensionTemplate.manifest(id, name)`, `main(name)`, `renderer(id, name)` the file texts.
