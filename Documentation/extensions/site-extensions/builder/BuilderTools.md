# BuilderTools

`extensions/site-extensions/builder/BuilderTools.js`

The handlers of the builder's tools ([BuilderToolSpecs](BuilderToolSpecs.md)). Each reads the conversation's site
from its meta ([BuilderMeta](BuilderMeta.md)) and never reaches another site's extensions.

## Methods

- `new BuilderTools({ service, browser, getChatStore })`; `build()` answers the specs with their handlers.
- `list(params, ctx)` -> `{ success, site, extensions }`.
- `save(params, ctx)`:
  - Without `id`: creates an extension for the conversation's site (a `site` the model passes is ignored),
    linked to the conversation.
  - With `id`: replaces that extension of this site. The save carries the whole extension: `css` or `js` left out
    means none. A switched-off extension is switched back on, since the model saves to try it.
  - The conversation's meta then names the saved extension (`extensionId`): the Code editor opens that one's
    code for the conversation, and the next turn is told to change it instead of adding another.
  - Then applies it to the conversation's tab ([WorkTab](WorkTab.md)) with `service.syncTab`. When the page
    answers stale (JavaScript that already ran must be replaced) the tab is reloaded
    (`browser.refresh`, `waitForLoad` up to `RELOAD_TIMEOUT_MS`) and synced again.
  - Answers `{ success, extension, triedOnTab, runsOnThisPage, reloaded, pageError, note }`. The note tells the
    model to look at the page before saying it works, or to fix the error and save again with the same id.
  - With no tab open on the site: `{ triedOnTab: false, note }`, saved untried.
  - A definition that is wrong (no code, JavaScript that does not compile): `{ success: false, error }`.
- `setEnabled({ id, enabled }, ctx)`, `remove({ id }, ctx)`.

A conversation without a site answers `NOT_BOUND` from every tool.
