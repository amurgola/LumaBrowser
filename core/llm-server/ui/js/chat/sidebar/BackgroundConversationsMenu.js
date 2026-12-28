import ChatModals from '../common/ChatModals.js';
import RunsMenu from '../tasks/RunsMenu.js';

export default class BackgroundConversationsMenu {
  constructor(ctx) {
    this._ctx = ctx;
  }

  open(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!this._canClear() || !this._ctx.state.backgroundCount) return;
    RunsMenu.open(this._ctx, event, [{ id: 'clear', icon: 'trash', text: 'Clear', danger: true }], () => {
      this._ctx.popovers.closeAll();
      this.clear();
    });
  }

  async clear() {
    if (!(await this._confirm(this._ctx.state.backgroundCount))) return;
    const { deleted, failed } = await this._clearOnHost();
    this._leaveDeleted(deleted);
    await this._ctx.convList.refresh();
    await this._ctx.landing.refreshStarts();
    if (failed) await this._reportFailures(failed);
  }

  _canClear() {
    const conv = this._ctx.api && this._ctx.api.conv;
    return !!(conv && typeof conv.clearBackground === 'function');
  }

  _confirm(count) {
    const what = count === 1 ? 'the background conversation' : 'all ' + count + ' background conversations';
    return ChatModals.confirm(this._ctx.root, 'Delete ' + what + '? This cannot be undone.', { danger: true, confirmLabel: 'Delete' });
  }

  async _clearOnHost() {
    try {
      const reply = await this._ctx.api.conv.clearBackground();
      if (reply && reply.success) return { deleted: reply.deleted || [], failed: (reply.failed || []).length };
    } catch (_) {}
    return { deleted: [], failed: 1 };
  }

  _leaveDeleted(ids) {
    const { state, landing } = this._ctx;
    if (!state.activeId || !ids.includes(state.activeId)) return;
    state.activeId = null;
    landing.render();
  }

  _reportFailures(count) {
    return ChatModals.alert(this._ctx.root,
      count === 1 ? 'A background conversation could not be deleted.' : count + ' background conversations could not be deleted.');
  }
}
