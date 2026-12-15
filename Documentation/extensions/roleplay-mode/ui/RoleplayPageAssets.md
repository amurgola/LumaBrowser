# RoleplayPageAssets

`extensions/roleplay-mode/ui/RoleplayPageAssets.js`

The roleplay chat page's own files: its stylesheet (`#rp-css`), the shared roleplay logic ([shared](../shared.md), `window.RP_SHARED`, `#rp-shared`) and the story timeline ([timeline](../timeline.md), `window.RP_TIMELINE`, `#rp-timeline`), each injected once from `/llm-ui/ext/roleplay-mode/`, and the two globals they publish.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `RoleplayPageAssets.inject(doc)`.
- `RoleplayPageAssets.shared()`, `RoleplayPageAssets.timeline()`: the globals, or undefined before they load.
- `BASE`.
