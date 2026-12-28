const IpcEnvelope = require('../../../core/shared/ipc/IpcEnvelope');
const ExtensionGlobals = require('../../../core/shell/extensions/ExtensionGlobals');

class SiteExtensionIpcHandlers {
  static CHANNELS = Object.freeze(['overview', 'setEnabled', 'remove', 'openBuilder', 'openInChatTab', 'openCode']);

  static register(ipc, { service, launcher, getLlmServer = () => ExtensionGlobals.llmServerService() }) {
    ipc.handle('overview', async (_event, tabId) => service.overview(tabId));
    ipc.handle('setEnabled', IpcEnvelope.enveloped((_event, id, enabled) => SiteExtensionIpcHandlers._found(service.setEnabled(id, enabled))));
    ipc.handle('remove', IpcEnvelope.enveloped((_event, id) => SiteExtensionIpcHandlers._found(service.remove(id))));
    ipc.handle('openBuilder', IpcEnvelope.enveloped((_event, input) => launcher.open(input || {})));
    ipc.handle('openInChatTab', IpcEnvelope.enveloped((_event, conversationId) => SiteExtensionIpcHandlers._openInChatTab(getLlmServer(), conversationId)));
    ipc.handle('openCode', IpcEnvelope.enveloped((_event, input) => SiteExtensionIpcHandlers._openCode(launcher, getLlmServer(), input || {})));
  }

  static _found(result) {
    return result ? { success: true } : { success: false, error: 'That site extension no longer exists.' };
  }

  static async _openCode(launcher, llm, input) {
    if (!input.extensionId) return { success: false, error: 'openCode needs { extensionId }.' };
    const opened = await launcher.open({ extensionId: input.extensionId, tabId: input.tabId, code: true });
    return opened.success ? SiteExtensionIpcHandlers._openInChatTab(llm, opened.conversationId) : opened;
  }

  static _openInChatTab(llm, conversationId) {
    const opened = !!(llm && typeof llm.openConversation === 'function' && llm.openConversation(conversationId));
    return opened ? { success: true } : { success: false, error: 'The chat tab could not be opened.' };
  }
}

module.exports = SiteExtensionIpcHandlers;
