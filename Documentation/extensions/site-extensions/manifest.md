# manifest

`extensions/site-extensions/manifest.js`

Manifest of the Site Extensions add-on (`id: 'site-extensions'`, distributable). See [Design](Design.md).

- `core:database` with the table `site_extensions`; `core:browser` to run the scripts in pages and read the page
  while one is written.
- `navigationBar`: the toolbar button "Site Extensions" (sprite icon `code`) toggling the right-dock panel
  (`panel.html`, see [panel](panel.md)).
- `main`: [main.js](main.md). `renderer`: [renderer.js](renderer.md). `chatModes`: [chat-modes.js](chat-modes.md).
- `chatUi`: [chat-ui.js](chat-ui.md) with its one asset, `ui/BuilderChatHooks.js`: the builder mode's hooks on
  the chat page, served from `/llm-ui/ext/site-extensions/`.

It has no settings page, REST routes or MCP tools: the panel is where site extensions are managed.
