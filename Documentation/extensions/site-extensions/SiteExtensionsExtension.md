# SiteExtensionsExtension

`extensions/site-extensions/SiteExtensionsExtension.js`

Activation wiring of the add-on.

## Methods

- `new SiteExtensionsExtension({ codeRoot }?)`: `codeRoot` is where the code folders live (default: under the
  app's data folder; tests pass a temporary one).
- `activate(context)`: creates the table ([SiteExtensionSchema](SiteExtensionSchema.md)), builds the
  [SiteExtensionService](SiteExtensionService.md) over a [SiteExtensionStore](SiteExtensionStore.md) and the
  [CodeFolderSync](files/CodeFolderSync.md) the Code editor's folders go through, starts the
  [PageInjector](runtime/PageInjector.md) (which syncs the tabs already open), builds the
  [BuilderLauncher](builder/BuilderLauncher.md) and the [builder mode](builder/SiteExtensionBuilderMode.md),
  registers the page right-click item ([PageMenuItems](exposure/PageMenuItems.md)) and the IPC channels
  ([SiteExtensionIpcHandlers](exposure/SiteExtensionIpcHandlers.md)). Returns the service.
- `deactivate()`: stops the injector and the folder watchers, takes the page item back, drops the rest.

Every `changed` the service announces also goes to `CodeFolderSync.stored(id)`, before it is broadcast.
- `builderDescriptor()`: the builder chat mode descriptor, null while inactive.

## Pushes to the window

Through `RendererBroadcast` under the add-on's IPC namespace:

- `ext.site-extensions.changed { id }`: what is stored changed, or a page reported an error.
- `ext.site-extensions.page { tabId }`: a tab's page was synced.
- `ext.site-extensions.openBuilder`: what the launcher answered for a click on the page item, for the window to
  show ([BuilderOpener](ui/BuilderOpener.md)).

## Without

- No `context.browser` (a test, a headless host): extensions are stored and listed, nothing is injected and no
  page item is registered.
- No `context.pageMenu` (an app older than the add-on): no page item; the tab menu and the panel still work.

The chat store is read from `ExtensionGlobals.chatRouter()` on every call: the router does not exist yet when the
add-on activates.
