import ArtifactViewUrl from './ArtifactViewUrl.js';

export default class HostConversations {
  constructor(calls) {
    this._calls = calls;
  }

  surface() {
    const call = (method) => (...args) => this._calls.invoke(method, ...args);
    return {
      list: call('list'),
      get: call('get'),
      create: call('create'),
      rename: call('rename'),
      delete: call('delete'),
      pin: call('pin'),
      archive: call('archive'),
      messages: call('messages'),
      addMessage: async () => ({ success: false, error: 'not available from this device' }),
      deleteMessage: call('deleteMessage'),
      updateMessage: (messageId, patch) => this._calls.invoke('updateMessage', messageId, { content: patch && patch.content }),
      clearMessages: call('clearMessages'),
      search: (q) => this._calls.invoke('search', q, {}),
      autotitle: call('autotitle'),
      setTools: call('setTools'),
      setReasoningEffort: call('setReasoningEffort'),
      setVariant: call('setVariant'),
      variants: call('variants'),
      artifacts: (id) => this.artifacts(id),
      meta: { get: call('meta.get'), set: call('meta.set') },
    };
  }

  async artifacts(id) {
    const reply = await this._calls.invoke('artifacts', id);
    if (!reply || !reply.success) return reply;
    return { success: true, artifacts: (reply.artifacts || []).map((a) => ({ ...a, url: ArtifactViewUrl.of(a.id) })) };
  }
}
