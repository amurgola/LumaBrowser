export default class ExtensionIpc {
  static invoker(ipcBridge, extensionId) {
    return (channel, ...args) => ipcBridge.invoke(`ext.${extensionId}.${channel}`, ...args);
  }
}
