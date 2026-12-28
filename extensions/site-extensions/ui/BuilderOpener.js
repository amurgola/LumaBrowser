import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';

export default class BuilderOpener {
  constructor(invoke) {
    this._invoke = invoke;
  }

  async start(input) {
    let result;
    try {
      result = await this._invoke('openBuilder', input);
    } catch (err) {
      result = { success: false, error: err && err.message ? err.message : String(err) };
    }
    return this.show(result);
  }

  async show(result) {
    if (!result || !result.success) {
      await Dialogs.alert(`Could not start a site extension: ${(result && result.error) || 'unknown error'}`);
      return false;
    }
    BuilderOpener._bringTabForward(result.tabId);
    if (!(await BuilderOpener._showInSidePanel(result))) await this._invoke('openInChatTab', result.conversationId);
    return true;
  }

  static _bringTabForward(tabId) {
    if (tabId != null && window.tabAPI && typeof window.tabAPI.switch === 'function') window.tabAPI.switch(tabId);
  }

  static async _showInSidePanel(result) {
    const panel = window.lumaAiChatPanel;
    if (!panel || typeof panel.showConversation !== 'function') return false;
    try {
      return await panel.showConversation(result.conversationId, { placeholder: `Describe what to change on ${result.site}` });
    } catch (_) {
      return false;
    }
  }
}
