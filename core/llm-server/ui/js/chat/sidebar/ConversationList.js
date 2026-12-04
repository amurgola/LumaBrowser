import ChatIcons from '../ChatIcons.js';
import ChatModals from '../common/ChatModals.js';
import TriggerText from '../tasks/TriggerText.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';
import ConversationGroups from './ConversationGroups.js';

export default class ConversationList {
  static SHOW_BACKGROUND_KEY = 'luma.chat.showBackgroundConversations';
  static LOCAL_ONLY_TAG = 'This device';

  constructor(ctx) {
    this._ctx = ctx;
    this._source = [];
    this._shownGroups = new Map();
    this._searchTerm = '';
    this._remoteReload = false;
    this._remoteAgain = false;
    this._pendingDeletes = new Set();
    ctx.state.showBackground = ConversationList._storedShowBackground();
  }

  registerTemplates() {
    const R = this._ctx.resonant;
    R.transform('cmConvTitle', (title, item) =>
      (item.pinned ? '<span class="cm-pin-dot">&#9679;</span> ' : '') + HtmlEscaper.escape(title));
    R.registerTemplate('cmConvRow', ConversationList.ROW_TEMPLATE);
    R.registerTemplate('cmEmptyChats', '<div class="cm-empty">No conversations yet</div>');
    R.handler('open', (item) => this._open(item));
    R.handler('menu', (item, e) => this._menu(item, e));
    R.handler('groupdel', (item, e) => { e.stopPropagation(); this.deleteGroup(item._head); });
  }

  registerList() {
    this._ctx.resonant.add('cm', { visible: [] });
  }

  render(list) {
    this._source = (list || []).filter((c) => !this._pendingDeletes.has(c.id));
    this._ctx.artsSidebar.applyMode();
    this.rebuild();
  }

  rebuild() {
    const rows = this._ctx.state.searchOn ? [] : this._taskRows().concat(this._triggerRows());
    const all = rows.concat(this._conversationRows());
    try { this._ctx.resonant.data.cm.visible.update(all); } catch (_) {}
    this._applyBackgroundToggle();
    this._ctx.sideModes.applyActive();
  }

  async refresh() {
    const { api, state } = this._ctx;
    await this._loadConversations();
    if (api.schedTasks) state.schedTasks = await ConversationList._listed(() => api.schedTasks.list(), 'tasks');
    if (api.triggers) state.triggers = await ConversationList._listed(() => api.triggers.list(), 'triggers');
    this.repaintCurrent();
  }

  repaintCurrent() {
    const { state, artsSidebar } = this._ctx;
    if (state.sideMode === 'artifacts') artsSidebar.renderScoped();
    else if (state.sideMode === 'all-artifacts') artsSidebar.renderAll();
    else this.render(state.conversations);
  }

  async search(q) {
    const term = (q || '').trim();
    this._searchTerm = term;
    if (!term) { this.render(this._ctx.state.conversations); return; }
    try {
      const r = await this._ctx.api.conv.search(term, { includeBackground: this._ctx.state.showBackground });
      this.render((r && r.success && r.conversations) || []);
    } catch (_) {
      this.render([]);
    }
  }

  async applyRemoteChange(change) {
    if (change && change.listChanged === false) return;
    if (this._remoteReload) { this._remoteAgain = true; return; }
    this._remoteReload = true;
    try {
      do {
        this._remoteAgain = false;
        await this._reloadInPlace();
      } while (this._remoteAgain);
    } finally {
      this._remoteReload = false;
    }
  }

  async _reloadInPlace() {
    const { state } = this._ctx;
    await this._loadConversations();
    if (state.sideMode === 'artifacts' || state.sideMode === 'all-artifacts') { this._applyBackgroundToggle(); return; }
    if (state.searchOn && this._searchTerm) await this.search(this._searchTerm);
    else this.render(state.conversations);
    this._ctx.main.syncActiveTitle();
  }

  async toggleBackground() {
    const { state } = this._ctx;
    state.showBackground = !state.showBackground;
    ConversationList._storeShowBackground(state.showBackground);
    await this.refresh();
  }

  static backgroundLabel(count, shown) {
    if (shown) return 'Hide background conversations';
    if (!count) return '';
    return 'Show ' + count + ' background conversation' + (count === 1 ? '' : 's');
  }

  async deleteGroup(label) {
    const ids = this._groupIds(label);
    if (!ids.length || !(await this._confirmGroupDelete(label, ids.length))) return;
    ids.forEach((id) => this._pendingDeletes.add(id));
    this._dropRows(ids);
    let failed = [];
    try {
      failed = await this._deleteOnHost(ids);
    } finally {
      ids.forEach((id) => this._pendingDeletes.delete(id));
    }
    await this.refresh();
    await this._ctx.landing.refreshStarts();
    if (failed.length) await this._reportFailures(failed.length);
  }

  _groupIds(label) {
    if (!label) return [];
    const shown = this._shownGroups.get(label) || [];
    return this._source.filter((c) => shown.includes(c.id)).map((c) => c.id);
  }

  _confirmGroupDelete(label, n) {
    return ChatModals.confirm(this._ctx.root,
      'Delete ' + n + ' conversation' + (n === 1 ? '' : 's') + ' in "' + label + '"? This cannot be undone.',
      { danger: true, confirmLabel: 'Delete' });
  }

  _dropRows(ids) {
    const gone = new Set(ids);
    const { state } = this._ctx;
    state.conversations = (state.conversations || []).filter((c) => !gone.has(c.id));
    if (gone.has(state.activeId)) { state.activeId = null; this._ctx.landing.render(); }
    this.render(this._source);
  }

  async _deleteOnHost(ids) {
    const conv = this._ctx.api.conv;
    if (typeof conv.deleteMany !== 'function') return ConversationList._deleteEach(conv, ids);
    try {
      const reply = await conv.deleteMany(ids);
      return reply && reply.success ? (reply.failed || []) : ids;
    } catch (_) {
      return ids;
    }
  }

  static async _deleteEach(conv, ids) {
    const done = await Promise.all(ids.map((id) => conv.delete(id).then((r) => !!(r && r.success), () => false)));
    return ids.filter((_, i) => !done[i]);
  }

  _reportFailures(n) {
    return ChatModals.alert(this._ctx.root,
      n + ' conversation' + (n === 1 ? '' : 's') + ' could not be deleted and ' + (n === 1 ? 'is' : 'are') + ' still in the list.');
  }

  modeTag(mode) {
    if (!mode || mode === 'chat') return '';
    const def = this._ctx.modeDef(mode);
    return (def && def.label) || mode;
  }

  static ROW_TEMPLATE =
    '<div>'
    +   '<div class="cm-recents-head" res-display="_head">'
    +     '<span class="cm-recents-head-label" res-prop="_head"></span>'
    +     '<button type="button" class="cm-recents-head-del" res-display="_canDel" res-onclick="res.groupdel" title="Delete group">' + ChatIcons.trash + '</button>'
    +   '</div>'
    +   '<div class="cm-conv" res-style="active ? \'active\' : \'\'" res-onclick="res.open">'
    +     '<span class="cm-conv-nest" res-display="_child"></span>'
    +     '<span class="cm-conv-title" res-prop="title" res-format="cmConvTitle"></span>'
    +     '<span class="cm-conv-badge" res-display="badge" res-prop="badge"></span>'
    +     '<span class="cm-conv-tag" res-display="tag" res-prop="tag"></span>'
    +     '<button type="button" class="cm-conv-menu" res-onclick="res.menu" title="More">' + ChatIcons.dots + '</button>'
    +   '</div>'
    + '</div>';

  static async _listed(call, key) {
    try {
      const r = await call();
      return (r && r.success && r[key]) || [];
    } catch (_) {
      return [];
    }
  }

  async _loadConversations() {
    const { api, state } = this._ctx;
    let reply = null;
    try { reply = await api.conv.list({ includeBackground: state.showBackground }); } catch (_) { reply = null; }
    const ok = !!(reply && reply.success);
    state.conversations = (ok && reply.conversations) || [];
    state.backgroundCount = (ok && reply.backgroundCount) || 0;
  }

  _applyBackgroundToggle() {
    const { els, state } = this._ctx;
    const button = els.backgroundToggle;
    if (!button) return;
    const label = ConversationList.backgroundLabel(state.backgroundCount, state.showBackground);
    button.textContent = label;
    button.hidden = !label;
    button.setAttribute('aria-pressed', state.showBackground ? 'true' : 'false');
  }

  static _storedShowBackground() {
    try { return localStorage.getItem(ConversationList.SHOW_BACKGROUND_KEY) === '1'; } catch (_) { return false; }
  }

  static _storeShowBackground(shown) {
    try {
      if (shown) localStorage.setItem(ConversationList.SHOW_BACKGROUND_KEY, '1');
      else localStorage.removeItem(ConversationList.SHOW_BACKGROUND_KEY);
    } catch (_) {}
  }

  _taskRows() {
    const { state } = this._ctx;
    return state.schedTasks.map((t, i) => ({
      id: 'stask:' + t.id, taskId: t.id, _task: true,
      title: t.title + (t.enabled ? '' : ' (paused)'),
      pinned: false, badge: String(t.runCount || 0), tag: '',
      active: t.id === state.activeTaskId,
      _head: i === 0 ? 'Scheduled' : '', _canDel: false, _child: false,
    }));
  }

  _triggerRows() {
    const { state } = this._ctx;
    return state.triggers.map((t, i) => ({
      id: 'trig:' + t.id, triggerId: t.id, _trigger: true,
      title: t.title + TriggerText.suffix(t),
      pinned: false, badge: String(t.enabled ? (t.fireCount || 0) : (t.runCount || 0)), tag: '',
      active: t.id === state.activeTriggerId,
      _head: i === 0 ? 'Triggers' : '', _canDel: false, _child: false,
    }));
  }

  _conversationRows() {
    const rows = [];
    const { top, children } = ConversationList.nest(this._source);
    this._shownGroups = new Map();
    for (const [g, items] of ConversationGroups.group(top)) {
      const ids = [];
      items.forEach((c, i) => {
        rows.push(this._row(c, { _head: i === 0 ? g : '', _canDel: i === 0 && g !== ConversationGroups.PINNED, _child: false }));
        ids.push(c.id);
        for (const child of children.get(c.id) || []) {
          rows.push(this._row(child, { _head: '', _canDel: false, _child: true }));
          ids.push(child.id);
        }
      });
      this._shownGroups.set(g, ids);
    }
    return rows;
  }

  _row(c, extra) {
    return {
      id: c.id, title: c.title, pinned: !!c.pinned, badge: '', tag: c.localOnly ? ConversationList.LOCAL_ONLY_TAG : this.modeTag(c.mode),
      active: c.id === this._ctx.state.activeId,
      ...extra,
    };
  }

  static nest(list) {
    const ids = new Set((list || []).map((c) => c.id));
    const top = [];
    const children = new Map();
    for (const c of list || []) {
      const parent = c.parentConversationId;
      if (parent && parent !== c.id && ids.has(parent)) {
        if (!children.has(parent)) children.set(parent, []);
        children.get(parent).push(c);
      } else {
        top.push(c);
      }
    }
    return { top, children };
  }

  _open(item) {
    if (item._task) { this._ctx.tasks.open(item.taskId); return; }
    if (item._trigger) { this._ctx.triggers.open(item.triggerId); return; }
    this._ctx.conversation.open(item.id);
  }

  _menu(item, e) {
    e.stopPropagation();
    const { state } = this._ctx;
    if (item._task) {
      const task = state.schedTasks.find((t) => t.id === item.taskId);
      if (task) this._ctx.taskMenu.open(e, task);
      return;
    }
    if (item._trigger) {
      const trig = state.triggers.find((t) => t.id === item.triggerId);
      if (trig) this._ctx.triggerMenu.open(e, trig);
      return;
    }
    this._ctx.convMenu.open(e, state.conversations.find((c) => c.id === item.id) || { id: item.id });
  }
}
