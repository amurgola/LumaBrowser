export default class EmptyConversationDiscard {
  constructor(ctx) {
    this._ctx = ctx;
  }

  async onLeave() {
    const id = this._untouchedOnScreen();
    if (!id) return false;
    await Promise.resolve();
    if (this._ctx.state.activeId === id) return false;
    if (!(await this._nothingStored(id))) return false;
    if (!(await this._deleteOnHost(id))) return false;
    await this._repaint();
    return true;
  }

  _untouchedOnScreen() {
    const { state } = this._ctx;
    const id = state.activeId;
    if (!id || state.messages.length) return null;
    if (state.streaming && state.streamConvId === id) return null;
    const row = (state.conversations || []).find((c) => c.id === id);
    return row && !row.pinned && !row.background ? id : null;
  }

  async _nothingStored(id) {
    const [messageCount, hasFolder] = await Promise.all([this._storedMessageCount(id), this._hasFolder(id)]);
    return messageCount === 0 && !hasFolder;
  }

  async _storedMessageCount(id) {
    try {
      const reply = await this._ctx.api.conv.messages(id);
      return reply && reply.success && Array.isArray(reply.messages) ? reply.messages.length : null;
    } catch (_) {
      return null;
    }
  }

  async _hasFolder(id) {
    const { api } = this._ctx;
    const probe = api.chat && api.chat.workspace && api.chat.workspace.info;
    if (typeof probe !== 'function') return false;
    try {
      const reply = await probe({ conversationId: id });
      return !!(reply && reply.success);
    } catch (_) {
      return true;
    }
  }

  async _deleteOnHost(id) {
    try {
      const reply = await this._ctx.api.conv.delete(id);
      return !!(reply && reply.success);
    } catch (_) {
      return false;
    }
  }

  async _repaint() {
    try {
      await this._ctx.convList.refresh();
      await this._ctx.landing.refreshStarts();
    } catch (_) {}
  }
}
