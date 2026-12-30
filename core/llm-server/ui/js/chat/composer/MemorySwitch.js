export default class MemorySwitch {
  static NAME = 'Memory';

  static LABEL = 'Use memory in this chat';

  static TITLE = 'This chat can read what you saved to memory, and save something when you ask it to remember. '
    + 'Off, it neither reads nor writes memory. See and edit the entries under Setup > Knowledge.';

  constructor(ctx) {
    this._ctx = ctx;
  }

  available() {
    const api = this._ctx.api;
    return !!(api && api.memory && typeof api.memory.list === 'function');
  }

  on() {
    return this._ctx.state.memoryOn === true;
  }

  set(on) {
    const { state } = this._ctx;
    const next = !!on && this.available();
    if (state.memoryOn === next) return;
    state.memoryOn = next;
    this._ctx.attachments.render();
    this._persist();
  }

  disable() {
    this.set(false);
  }

  async restore(conversationId) {
    const { state } = this._ctx;
    state.memoryOn = false;
    if (!conversationId || !this.available()) return;
    const data = await this._metaData(conversationId);
    state.memoryOn = !!(data && data.memory === true);
  }

  chip() {
    return { key: 'memory', kind: 'memory', name: MemorySwitch.NAME, title: MemorySwitch.TITLE };
  }

  async _persist() {
    const { state, api } = this._ctx;
    const id = state.activeId;
    if (!id) return;
    const data = await this._metaData(id);
    if (!data) return;
    try { await api.conv.meta.set(id, { data: { ...data, memory: state.memoryOn === true } }); } catch (_) {}
  }

  async _metaData(conversationId) {
    const api = this._ctx.api;
    if (!api.conv || !api.conv.meta) return null;
    try {
      const reply = await api.conv.meta.get(conversationId);
      return (reply && reply.success && reply.meta && reply.meta.data) || {};
    } catch (_) {
      return null;
    }
  }
}
