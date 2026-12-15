import ChatModals from '../common/ChatModals.js';
import RunsMenu from './RunsMenu.js';

export default class TriggerMenu {
  static REFUSED_MS = 2000;

  constructor(ctx) {
    this._ctx = ctx;
  }

  open(e, t) {
    const entries = [
      { id: 'runs', icon: 'doc', text: 'View runs' },
      { id: 'edit', icon: 'edit', text: 'Edit trigger' },
      t.enabled ? { id: 'toggle', icon: 'pause', text: 'Pause' } : { id: 'toggle', icon: 'play', text: 'Arm' },
      { id: 'delete', icon: 'trash', text: 'Delete', danger: true },
    ];
    RunsMenu.open(this._ctx, e, entries, (entry, event) => this._pick(entry, event, t));
  }

  _pick(entry, event, t) {
    const ctx = this._ctx;
    if (entry.id === 'toggle') { this._toggle(entry, event, t); return; }
    ctx.popovers.closeAll();
    if (entry.id === 'runs') ctx.triggers.open(t.id);
    else if (entry.id === 'edit') ctx.conversation.open(t.conversationId);
    else if (entry.id === 'delete') this._delete(t);
  }

  async _toggle(entry, event, t) {
    event.stopPropagation();
    const ctx = this._ctx;
    let res = null;
    try { res = await ctx.api.triggers.update(t.id, { enabled: !t.enabled }); } catch (_) {}
    if (!res || !res.success) {
      entry.icon = 'x';
      entry.text = (res && res.error) || 'could not change';
      setTimeout(() => ctx.popovers.closeAll(), TriggerMenu.REFUSED_MS);
      return;
    }
    ctx.popovers.closeAll();
    await ctx.convList.refresh();
    if (ctx.state.activeTriggerId === t.id) ctx.triggers.open(t.id);
  }

  async _delete(t) {
    const ctx = this._ctx;
    const ok = await ChatModals.confirm(ctx.root, 'Delete the trigger "' + t.title
      + '" and its run history? Its webhook URL stops working. The setup chat stays. This cannot be undone.',
    { danger: true, confirmLabel: 'Delete' });
    if (!ok) return;
    try { await ctx.api.triggers.delete(t.id); } catch (_) {}
    if (ctx.state.activeTriggerId === t.id) { ctx.state.activeTriggerId = null; ctx.landing.render(); }
    await ctx.convList.refresh();
  }
}
