import EditorClient from '../editor/EditorClient.js';

export default class WritingHelpSetting {
  constructor(client = null) {
    this._client = client;
  }

  async read() {
    try {
      return WritingHelpSetting.fromCapabilities(await this._editorClient().capabilities());
    } catch (_) {
      return null;
    }
  }

  async save(changes) {
    try {
      return WritingHelpSetting.fromCapabilities(await this._editorClient().chooseAi(changes));
    } catch (_) {
      return null;
    }
  }

  async models() {
    try {
      const listed = await this._editorClient().models();
      return Array.isArray(listed && listed.models) ? listed.models : [];
    } catch (_) {
      return [];
    }
  }

  static fromCapabilities(capabilities) {
    const choice = capabilities && capabilities.choice;
    if (!choice) return null;
    return { enabled: !!choice.enabled, model: choice.model || '', waitsForModel: capabilities.reason === 'no-model' };
  }

  _editorClient() {
    if (!this._client) this._client = EditorClient.shared();
    return this._client;
  }
}
