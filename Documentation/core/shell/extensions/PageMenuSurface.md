# PageMenuSurface

`core/shell/extensions/PageMenuSurface.js`

`context.pageMenu`: lets an add-on add items to the right-click menu of the pages the user browses. The items sit
in a block of their own above Inspect element, and are removed with the add-on
([ExtensionTeardown](ExtensionTeardown.md)).

## Methods

- `new PageMenuSurface({ registry = PageMenuRegistry.shared })`; `key` is `pageMenu`.
- `forExtension(extensionId)` -> `{ register(contribution), unregister(contributionId) }`:
  - `register(contribution)`: registers it in
    [PageMenuRegistry](../context-menu/PageMenuRegistry.md) under the add-on and returns its id. Throws on a
    contribution without an id or without `items`.
  - `unregister(contributionId)`: true when it existed.

## For add-on authors

```js
context.pageMenu.register({
  id: 'my-addon.item',
  // Called for every right-click on a web page in a regular tab. Answer the items to show, or nothing.
  items({ tabId, url, params, zoomFactor }) {
    if (!url.startsWith('https://')) return [];
    return [{ label: 'Do something with this page', click: () => doSomething(tabId, params) }];
  },
});
```

- `items` runs in the main process while the menu is being built: answer at once, without awaiting anything.
  The work belongs in `click`, which may be async.
- An item is `{ label, click, enabled? }`. Nothing else reaches the menu.
- `params` is Electron's context-menu params (`x`, `y`, `linkURL`, `selectionText`, `mediaType`, ...). To ask
  the page what is at the pointer, use `params.x / zoomFactor` and `params.y / zoomFactor`.
- The menu is the native one, so it cannot be drawn into: only labelled items.
- An older app has no `context.pageMenu`: check for it before registering.

Used by Site Extensions ([PageMenuItems](../../../extensions/site-extensions/exposure/PageMenuItems.md)).
