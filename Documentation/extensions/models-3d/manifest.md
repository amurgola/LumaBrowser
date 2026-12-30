# manifest

`extensions/models-3d/manifest.js`

The manifest of the 3D Models add-on.

## Fields

- `id` `models-3d`, `name` 3D Models, `version`, `description` (which names both engines, their licences and
  when each is installed).
- `distributable: true`: taken out of `app.asar` and shipped as its own zip (`npm run build:extensions`). Its
  requires into core (`../../core/...`) still resolve once it is installed into userData, through core's
  [AddonModuleResolver](../../core/shell/extensions/AddonModuleResolver.md).
- `dependencies.required`: `core:browser`, for opening the viewer's tab.
- `main`, `mcpTools` and `routes` name the entry files beside it. There is no `renderer`: the add-on draws nothing in
  the main window.
- `setupTab`: the "3D Models" tab in Setup, group `engines` (beside LLM, Image and Music, since it installs a local
  engine), entry `setup-ui.js` ([setup-ui](setup-ui.md)). `assets` lists the stylesheet and the `ui/setup/` modules,
  because the asset gate serves only declared files.
