# boot (page)

`extensions/tab-share/mirror/page/boot.js`

The last file of the page bundle ([ScriptBundle](../ScriptBundle.md)): wires
the host page's mirror parts and leaves the
[PageCapture](PageCapture.md) at `globalThis.__lumaTabMirror`, where
[PageMirror](../PageMirror.md) calls it. It runs inside the bundle's function
scope, in an isolated world, so the page's own scripts never see any of it. It
is not a module and is never required on its own.
