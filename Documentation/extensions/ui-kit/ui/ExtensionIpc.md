# ExtensionIpc

`extensions/ui-kit/ui/ExtensionIpc.js`

`ExtensionIpc.invoker(ipcBridge, extensionId)` -> `invoke(channel, ...args)`, which calls `ext.<id>.<channel>`: the
handler the extension's main.js registered with `ipc.handle(channel)`. For renderers in the shell window; a Setup tab
uses [SetupInvoke](../../../core/llm-server/ui/js/setup-ui/extensions/SetupInvoke.md).
