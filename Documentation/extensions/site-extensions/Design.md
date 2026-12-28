# Site Extensions: design

`extensions/site-extensions`

A site extension is a small script of the user's own (CSS, JavaScript or both) that LumaBrowser adds to every page of
one site on every visit, the way a userscript manager does. The user does not write it: they right-click a page or a
tab, choose Create site extension, and tell the chat model what should change ("remove this banner", "press Submit
when I hit Enter"). The model reads the page, writes the script, saves it, and checks the page.

## The pieces

| Piece | Where | What it does |
|---|---|---|
| Storage | [SiteExtensionSchema](SiteExtensionSchema.md), [SiteExtensionStore](SiteExtensionStore.md), [SiteExtensionSpec](SiteExtensionSpec.md) | One row per extension; every write is checked |
| Which pages | [SiteMatch](SiteMatch.md) | A site is a host name without `www.`; an extension covers it and its subdomains |
| API | [SiteExtensionService](SiteExtensionService.md) | List, create, change, switch, delete; what runs on a tab |
| Running | [PageInjector](runtime/PageInjector.md), [PageScripts](runtime/PageScripts.md) | Puts the scripts in each page at the start of every navigation |
| Editing by hand | [CodeFolders](files/CodeFolders.md), [CodeFolderSync](files/CodeFolderSync.md), [BuilderChatHooks](ui/BuilderChatHooks.md) | The extension's code as two files in the Code editor |
| Writing | [SiteExtensionBuilderMode](builder/SiteExtensionBuilderMode.md), [BuilderTools](builder/BuilderTools.md), [BuilderPrompt](builder/BuilderPrompt.md), [BuilderLauncher](builder/BuilderLauncher.md) | The builder chat |
| Entry points | [PageMenuItems](exposure/PageMenuItems.md) (page right-click), [SiteExtensionsRenderer](ui/SiteExtensionsRenderer.md) (tab right-click, panel) | Start a builder chat |
| Seeing | [AddressBarBadge](ui/AddressBarBadge.md), [PanelView](ui/PanelView.md) | What runs on the page in front of the user |

## A site extension

`{ id, site, name, description, css, js, enabled, conversationId, lastError, createdAt, updatedAt }`.

- `site`: a host name such as `example.com`. It runs on that host and every subdomain, in every regular tab,
  whatever the session. There are no path patterns: a script that should act on one kind of page checks
  `location` itself.
- `css` is added to the document before it is drawn. `js` runs once per page load after the DOM is ready, in
  the page's own world, as the body of an async function.
- `updatedAt` moves only when `css` or `js` changes. Pages read it as the version of the code.
- `conversationId`: the builder chat that wrote it, reopened by "Change in chat".
- `lastError`: what the script threw in the last page it ran in, or "Not applied: ..." when code saved in the
  editor could not be stored, or null.

## How a page gets its extensions

`context.browser.onTabNavigated` fires when a navigation commits (and on same-document navigations).
[PageInjector](runtime/PageInjector.md) then makes one call into the page with every enabled extension covering
the address, through `browser.executeJsNow`: the document's own call, which does not wait for the page to finish
loading (the usual `executeJs` does, and a hidden element would flash on every visit).

The page keeps what ran in `window.__lumaSiteExtensions`, keyed by extension id:

- An extension that is not there yet gets its CSS (a constructed style sheet in `document.adoptedStyleSheets`,
  which a page's `style-src` policy does not block) and its JavaScript (started at `DOMContentLoaded`, sent as
  source and not as a string to evaluate, so a `script-src` policy without `unsafe-eval` does not block it).
- The same version again changes nothing, so same-document navigations cost one cheap call.
- New CSS replaces the old at once. New JavaScript cannot replace a script that already ran in the document:
  the page answers `stale`, and only a reload brings it in line. The same when an extension whose JavaScript
  ran is switched off or deleted (its CSS goes at once).

A second call (`settled`) resolves when the scripts have run and reports what each threw; the injector hands a
changed error to the service, which stores it as `lastError`.

A page that navigates away never answers a call that was in flight. So every call has a time limit, no call waits
for another, and a sync that a later one overtook never overwrites the later one's status.

Tabs the user does not browse are left alone: automation's silent tabs (agent work tabs, Site API replays, page
monitors) and the app's own pages.

## The builder chat

A conversation in the hidden mode `site-extension-builder`, whose meta holds
`{ site, tabId, element, extensionId, openCode }`.
Each turn is pinned to the user's own tab on that site (`workTabId`), so the page tools read and act on the page the
user is looking at, and the model gets four tools of its own: `list_site_extensions`, `save_site_extension`,
`set_site_extension_enabled`, `delete_site_extension`.

`save_site_extension` is the whole loop: it stores the script (create, or replace by id), applies it to the tab,
reloads the tab when a script that already ran has to be replaced, and answers whether it runs on the page and what
error the page reported. The model then looks at the page again and saves again with the same id until it is right.

The tools only reach the extensions of the conversation's own site, whatever id or site the model names. A page
could put instructions in front of the model, and this keeps the damage to the site that did it.

The chat opens in the AI Chat panel, beside the page, with "Describe what to change on <site>" in its input
([BuilderOpener](ui/BuilderOpener.md)); the chat tab takes it when the panel cannot.

## Editing the code by hand

"Edit code" on a row opens the extension's code in the Code editor (the LLM tab's Code view, the Monaco editor
with quick open, find in files and problems), with the builder chat docked beside it. The editor opens on the
extension's main file, as it does for any folder
([MainFileDetector](../../core/llm-server/ui/js/code/start/MainFileDetector.md)): `script.js` when it has a
script, else `style.css`.

That editor works on a folder per conversation, named by the conversation's mode (`workspaceRoot`). So:

- Each extension gets a folder of its own, `<app data>/site-extensions/<id>/`, with `style.css` and `script.js`
  ([CodeFolders](files/CodeFolders.md)). It is made the first time the editor asks for it.
- The builder mode names that folder for a conversation whose meta has `extensionId`: the extension it was opened
  to change, or the one it saved last ([BuilderTools](builder/BuilderTools.md) records it).
- The stored code stays what pages run. [CodeFolderSync](files/CodeFolderSync.md) watches the folder: a saved
  file becomes the stored code, and from there reaches the open tabs like any other change (CSS at once, changed
  JavaScript after a reload). Code stored by the builder chat is written to the folder.
- A save a page could not run (JavaScript that does not compile, both files empty) is not stored. The site keeps
  running what it had, the file keeps what the user typed, and the extension carries "Not applied: ..." on its
  row until a save that can be stored.
- While the editor shows, the model's `save_site_extension` makes it re-read its files
  ([BuilderChatHooks](ui/BuilderChatHooks.md)), so the user never types over code that is no longer current.

Any editor can change those two files; the folder watcher does not care who wrote them.

## What the user sees

- **Address bar badge**: a `<>` icon between the address bar and the bookmark star, only while at least one
  site extension is changing the active tab's page. Its hover text says how many; it turns to the warning colour
  when one of them reported an error. A click opens the panel.
- **Panel** (right dock, also behind the toolbar's extensions button): the extensions of the page's site first,
  a green dot on the ones running in it, then the ones of other sites. Each row has its switch, a menu (Edit
  code, Change in chat, Delete) and shows its code on a click. A notice with Reload page shows while the page is stale.

## What core gives it

- `context.pageMenu` ([PageMenuSurface](../../core/shell/extensions/PageMenuSurface.md)): items in the page's
  right-click menu.
- The `url-bar-badge` slot in the shell's toolbar (`index.html`): a wrapper of the add-on's own between the
  address bar and the bookmark star.
- `browser.executeJsNow` ([BrowserService](../../core/browser/BrowserService.md)).
- `LitePanel.showConversation` ([LitePanel](../ai-chat/ui/lite-panel/LitePanel.md)).

Editing by hand needed nothing new from core: a chat mode's `workspaceRoot` and its chat page hooks
(`onOpenConversation`, `ctx.showCode`) were already there for Code mode and Game mode.

On an app older than the add-on each of these is checked for: no page menu item, no badge, the waiting script
call, the chat tab.

## Decisions

- An add-on, not core, like Site APIs and Page Monitors: storage, IPC, the panel and the chat mode all come from
  the extension context. Core only grew the four small hooks above.
- No code is shared with Site APIs or Page Monitors, although the builder chat follows the first and the dock
  panel the second: each of them ships as its own add-on and may not be installed.
- The right-clicked element is described to the model (tag, path, text, markup), not turned into a selector:
  the model reads the page and chooses one that will survive the next visit.
- The saving tools are sandboxed (no approval card): the user opened the conversation to do exactly that, and
  they only reach its own site.
- The stored code, not the files, is what pages run: a half-typed script saved in the editor never reaches a
  site, and the builder's tools keep working without the folder.
- Stale pages are not reloaded behind the user's back from the panel (a form may be half filled); the builder's
  save does reload, because the user is watching that tab be worked on.
