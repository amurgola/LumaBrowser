# SiteExtensionBuilderMode

`extensions/site-extensions/builder/SiteExtensionBuilderMode.js`

The `site-extension-builder` chat mode.

## Methods

- `new SiteExtensionBuilderMode({ service, browser, getChatStore, codeSync })`; throws without the service.
  `codeSync` is the [CodeFolderSync](../files/CodeFolderSync.md), or null where extensions have no folders.
- `descriptor()`: `{ id, label: 'Site extension', requirements: ['llm'], hidden: true, agent: true,
  choices: false, keepsTitle: true, buildTurn, workspaceRoot }`. Hidden: conversations are started from a tab's or a page's
  right-click or from the panel, never from the mode picker. The title ("Site extension: <site>") is kept.
- `buildTurn({ meta, conversationId })`:
  - Reads `{ site, tabId, element, extensionId }` ([BuilderMeta](BuilderMeta.md)).
  - Finds the tab to work in ([WorkTab](WorkTab.md)) and pins the turn to it (`workTabId`): the user's own tab,
    so they watch the page change.
  - System prompt from [BuilderPrompt](BuilderPrompt.md); temperature 0.2; at most 30 agent iterations.
  - Tools: the four of [BuilderTools](BuilderTools.md). `allowedTools`: those plus `PAGE_TOOLS` (observe, read,
    screenshot, and the acting tools needed to try a change; no `create_tab` or `get_tabs`).
  - With no tab on the site: `noBrowser`, the builder tools only.
  - A conversation without a site (not opened by a right-click): a turn that only says how to start one.

- `workspaceRoot({ meta, conversationId })`: the folder the Code editor edits for this conversation, as
  `{ root, label }`: the code folder of the extension its meta names (`extensionId`), labelled with the
  extension's name. Null until the conversation is about an extension, when that extension is gone, or without
  `codeSync`. Core calls it on every file call of the editor, so it only opens the folder
  (`codeSync.open`, cheap once the folder is watched).
