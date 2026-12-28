# PageMenuItems

`extensions/site-extensions/exposure/PageMenuItems.js`

The "Create site extension for <site>" item in the right-click menu of a web page, registered through
`context.pageMenu` ([PageMenuSurface](../../../core/shell/extensions/PageMenuSurface.md)).

## Methods

- `new PageMenuItems({ browser, launcher, announce })`.
- `contribution()`: `{ id: 'site-extensions.create', items }`, what `context.pageMenu.register` takes.
- `items({ tabId, url, params, zoomFactor })`: one item naming the site; none on a page that is not a site.
- `create(tabId, params, zoomFactor)`: what a click does. Reads the element under the pointer
  ([PageScripts](../runtime/PageScripts.md)`.elementAt`, at the right-click's point divided by the page's zoom),
  starts the builder with it ([BuilderLauncher](../builder/BuilderLauncher.md)) and hands the answer to
  `announce`, which the extension broadcasts as `ext.site-extensions.openBuilder`. A page that cannot say what is
  there still starts the builder, without an element.
