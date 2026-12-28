# ScriptBundle

`extensions/tab-share/mirror/ScriptBundle.js`

Joins the mirror's class files into the two scripts a Live page share runs
outside the main process. Each class file is a plain `class` declaration with a
guarded `module.exports` (for the unit tests); a bundle is those files, in
dependency order, inside one function scope, so nothing but what a boot script
sets leaks into the page.

## Methods

- `ScriptBundle.page()`: the script [PageMirror](PageMirror.md) injects into
  the shared tab's page: `SHARED`, the `page/` classes, then
  [page/boot](page/boot.md).
- `ScriptBundle.frame()`: the script [MirrorFramePage](MirrorFramePage.md)
  inlines in the guest's frame: `SHARED`, the `frame/` classes, then
  [frame/boot](frame/boot.md).
- `SHARED`: the classes both ends must agree on
  ([MirrorNodeIds](shared/MirrorNodeIds.md),
  [MirrorNodePolicy](shared/MirrorNodePolicy.md),
  [RelativePosition](shared/RelativePosition.md)).

Each bundle is read from disk once.
