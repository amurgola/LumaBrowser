# WebviewAppBundler

`tools/ide/WebviewAppBundler.js`

Bundles the page's ES-module graph (with the markdown and ResonantJs view modules it imports) into one classic `app.js`, using core's [ModuleScriptBundler](../../core/llm-server/chat/ModuleScriptBundler.md); module URL paths map onto repo files. The vendored classic scripts the modules read as globals (`VENDOR_SCRIPTS`: `core/llm-server/ui/resonant.js`, which defines `window.Resonant`) are copied byte for byte in front of the bundle, so neither host needs another script tag or placeholder.

## Methods

- `WebviewAppBundler.bundle(root, entry = WebviewAppBundler.ENTRY)`: the vendor scripts, then the module bundle.
