# SiteExtensionService

`extensions/site-extensions/SiteExtensionService.js`

The API the panel, the builder chat and the page injector share. It is what `activate()` returns.

## Methods

- `new SiteExtensionService({ store, emit })`; `attachInjector(injector)` once the
  [PageInjector](runtime/PageInjector.md) exists.
- `list()`, `get(id)`, `forSite(site)`.
- `enabledFor(url)`: the enabled extensions covering a page ([SiteMatch](SiteMatch.md)`.covers`). The injector
  asks this on every navigation.
- `create({ name, site, description?, css?, js?, conversationId? })`: normalized by
  [SiteExtensionSpec](SiteExtensionSpec.md) (throws what is wrong), stored enabled.
- `update(id, { name?, description?, css?, js? })`: the site never changes. Only what differs is written, so the
  code's version moves only when the code does; a patch that changes nothing stores and announces nothing. New
  code starts without the error of the old. Null when the extension is gone; throws when the result would have
  no code.
- `adoptCode(id, { css, js })`: the code as the Code editor's files hold it
  ([CodeFolderSync](files/CodeFolderSync.md)). Code a page can run is stored like any update. Code it cannot
  run is not: the extension keeps what it had and its `lastError` becomes `Not applied: <reason>`
  (`NOT_APPLIED` is the prefix), until files that can be stored are saved. True when the files and the extension
  now agree.
- `setEnabled(id, enabled)`, `remove(id)`.
- `linkConversation(id, conversationId)`: remembers the builder chat that wrote it.
- `recordError(extension, error)`: a page reported an error, or null when it ran clean. A clean run does not
  clear a "Not applied" note: the stored code ran clean, the files still could not be stored. An unchanged error
  announces nothing.
- `pageStatus(tabId)`: `{ tabId, url, site, activeIds, stale }` as the tab's page was last synced.
- `overview(tabId)`: what the panel and the badge show:
  `{ site, stale, activeIds, here, others }`. `here`: every extension of the page's site, switched on or not;
  `activeIds`: the ones running in the page; `others`: the rest.
- `syncTab(tabId, url)`: brings one tab's page in line now, waits for its scripts to have run (so an error is
  recorded), answers `pageStatus`. The builder's save uses it.

Every stored change syncs the open tabs (not awaited) and emits `changed { id }`.
