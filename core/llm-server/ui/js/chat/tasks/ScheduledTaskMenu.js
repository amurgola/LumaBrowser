import ChatModals from '../common/ChatModals.js';
import RunsMenu from './RunsMenu.js';

export default class ScheduledTaskMenu {
  static OUTCOME_MS = 1200;

  constructor(ctx) {
    this._ctx = ctx;
  }

  open(e, t) {
    const entries = [
      { id: 'runs', icon: 'doc', text: 'View runs' },
      { id: 'edit', icon: 'edit', text: 'Edit scheduled task' },
      { id: 'run', icon: 'play', text: 'Run now' },
      t.enabled ? { id: 'toggle', icon: 'pause', text: 'Pause' } : { id: 'toggle', icon: 'play', text: 'Resume' },
      { id: 'delete', icon: 'trash', text: 'Delete', danger: true },
    ];
    RunsMenu.open(this._ctx, e, entries, (entry, event) => this._pick(entry, event, t));
  }

  _pick(entry, event, t) {
    const ctx = this._ctx;
    if (entry.id === 'run') { this._runNow(entry, event, t); return; }
    ctx.popovers.closeAll();
    if (entry.id === 'runs') ctx.tasks.open(t.id);
    else if (entry.id === 'edit') ctx.conversation.open(t.conversationId);
    else if (entry.id === 'toggle') this._toggle(t);
    else if (entry.id === 'delete') this._delete(t);
  }

  async _runNow(entry, event, t) {
    event.stopPropagation();
    let res = null;
    try { res = await this._ctx.api.schedTasks.runNow(t.id); } catch (_) {}
    const ok = !!(res && res.success);
    entry.icon = ok ? 'check' : 'x';
    entry.text = ok ? 'Started' : ((res && res.error) || 'could not start');
    setTimeout(() => this._ctx.popovers.closeAll(), ScheduledTaskMenu.OUTCOME_MS);
  }

  async _toggle(t) {
    const ctx = this._ctx;
    try { await ctx.api.schedTasks.update(t.id, { enabled: !t.enabled }); } catch (_) {}
    await ctx.convList.refresh();
    if (ctx.state.activeTaskId === t.id) ctx.tasks.open(t.id);
  }

  async _delete(t) {
    const ctx = this._ctx;
    const ok = await ChatModals.confirm(ctx.root, 'Delete the scheduled task "' + t.title
      + '" and its run history? The setup chat stays. This cannot be undone.', { danger: true, confirmLabel: 'Delete' });
    if (!ok) return;
    try { await ctx.api.schedTasks.delete(t.id); } catch (_) {}
    if (ctx.state.activeTaskId === t.id) { ctx.state.activeTaskId = null; ctx.landing.render(); }
    await ctx.convList.refresh();
  }
}
