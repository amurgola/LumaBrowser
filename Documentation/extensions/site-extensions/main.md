# main

`extensions/site-extensions/main.js`

Main-process entry of the add-on. One [SiteExtensionsExtension](SiteExtensionsExtension.md) instance behind
`activate(context)`, `deactivate()` and `builderDescriptor()`, which is how [chat-modes.js](chat-modes.md) reaches
the builder mode of the running instance.
