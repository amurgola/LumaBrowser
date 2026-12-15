import ChatIcons from '../ChatIcons.js';
import ConversationMarkdown from './ConversationMarkdown.js';
import ChatModals from '../common/ChatModals.js';
import TaskTemplates from '../tasks/TaskTemplates.js';
import TurnView from '../turns/TurnView.js';
import Clipboard from '../../dom/Clipboard.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class ConversationMenu {
  static RESERVE_PX = 180;
  static FLYOUT_FALLBACK = { width: 190, height: 160 };

  static HOST = '<div class="cm-menu" res="menuEntries" res-use="convMenuItem" res-use-by="kind" res-container '
    + 'res-onmouseover="res.foldShare"></div>';

  static TEMPLATES = {
    convMenuItem: '<button res-prop="text" res-format="taskFace" res-onclick="res.pick" '
      + 'res-style="item.danger ? \'danger\' : \'\'" res-attr="{ disabled: item.busy }"></button>',
    'convMenuItem:share': '<button class="cm-menu-parent" res-style="item.open ? \'open\' : \'\'" res-onclick="res.openShare" '
      + 'res-onmouseenter="res.openShare"><span style="display:contents" res-prop="text" res-format="taskFace"></span>'
      + `<span class="cm-menu-parent-caret">${ChatIcons.chevron}</span></button>`,
    'convMenuItem:sub': '<div class="cm-menu cm-menu-sub" res-attr="{ hidden: !item.open, style: item.place }" '
      + 'res-prop="entries" res-use="convMenuItem" res-container></div>',
  };

  constructor(ctx) {
    this._ctx = ctx;
  }

  open(e, c) {
    this._ctx.popovers.closeAll();
    const link = this._linkEntry();
    const flyout = ConversationMenu._entry('sub', '', '', { kind: 'sub', open: false, place: '', entries: [
      ConversationMenu._entry('copyMarkdown', 'copy', 'Copy as Markdown'),
      ...(link && this._ctx.state.shareAvail ? [link] : []),
      ...this._downloadEntries(),
    ] });
    const entries = [
      ConversationMenu._entry('rename', 'edit', 'Rename'),
      ConversationMenu._entry('pin', 'pin', c.pinned ? 'Unpin' : 'Pin'),
      ConversationMenu._entry('share', 'share', 'Share', { kind: 'share', open: false }),
      flyout,
      ...(this._ctx.state.debugEnabled ? [ConversationMenu._entry('logs', 'copy', 'Copy Logs')] : []),
      ConversationMenu._entry('restart', 'retry', 'Restart'),
      ConversationMenu._entry('delete', 'trash', 'Delete', { danger: true }),
    ];
    const menu = this._draw(entries, c);
    this._lateLink(menu, link);
    this._ctx.popovers.showMenuAt(menu.element, e, ConversationMenu.RESERVE_PX);
  }

  async restart(c) {
    const ctx = this._ctx;
    ctx.popovers.closeAll();
    if (ctx.state.streaming || !c || !c.id || ctx.state.heldConversations.has(c.id)) return;
    const ok = await ChatModals.confirm(ctx.root, 'Restart "' + (c.title || 'this scene')
      + '"? This deletes every message and generated image and begins again.', { danger: true, confirmLabel: 'Restart' });
    if (!ok) return;
    if (c.id !== ctx.state.activeId) { try { await ctx.conversation.open(c.id); } catch (_) {} }
    await ctx.modeCtx.callHookAsync('onRestart', ctx.modeCtx.forEvents());
    try { await ctx.api.conv.clearMessages(c.id); } catch (_) {}
    ctx.state.messages = [];
    try { await ctx.conversation.open(c.id); } catch (_) {}
    await ctx.convList.refresh();
    const data = (ctx.state.activeMeta && ctx.state.activeMeta.data) || {};
    await ctx.modeCtx.callHookAsync('startConversation', ctx.api, ctx.modeCtx.forEvents(), data);
  }

  static _entry(id, icon, text, extra = {}) {
    return { key: id, id, kind: 'row', icon, text, danger: false, busy: false, ...extra };
  }

  _draw(entries, c) {
    const element = TurnView.element(ConversationMenu.HOST);
    const view = new ResonantView({
      templates: ConversationMenu.TEMPLATES,
      transforms: TaskTemplates.TRANSFORMS,
      state: { menuEntries: entries },
      handlers: {
        pick: (entry, event) => this._pick(entry, event, c, menu),
        openShare: (entry, event) => this._openShare(menu, event),
        foldShare: (entry, event) => this._foldShare(menu, event),
      },
    });
    const menu = { element, view };
    view.mount(element).flush();
    return menu;
  }

  _pick(entry, event, c, menu) {
    const outcome = (icon, text) => { entry.icon = icon; entry.text = text; menu.view.flush(); };
    if (entry.id === 'copyMarkdown') { event.stopPropagation(); this._copyMarkdown(c, outcome); return; }
    if (entry.id === 'logs') { event.stopPropagation(); this._copyLogs(outcome); return; }
    if (entry.id === 'link') { event.stopPropagation(); this._copyLink(c, outcome); return; }
    if (entry.id === 'pdf' || entry.id === 'png') { event.stopPropagation(); this._download(c, entry, menu, outcome); return; }
    if (entry.id === 'restart') { this.restart(c); return; }
    this._ctx.popovers.closeAll();
    if (entry.id === 'rename') this._rename(c);
    else if (entry.id === 'pin') this._pin(c);
    else if (entry.id === 'delete') this._delete(c);
  }

  async _rename(c) {
    const ctx = this._ctx;
    const next = await ChatModals.prompt(ctx.root, 'Rename conversation', c.title);
    if (!next || !next.trim()) return;
    await ctx.api.conv.rename(c.id, next.trim());
    await ctx.convList.refresh();
    if (c.id === ctx.state.activeId) ctx.main.setTitle(next.trim());
  }

  async _pin(c) {
    await this._ctx.api.conv.pin(c.id, !c.pinned);
    await this._ctx.convList.refresh();
  }

  async _delete(c) {
    const ctx = this._ctx;
    const ok = await ChatModals.confirm(ctx.root, 'Delete "' + c.title + '"? This cannot be undone.', { danger: true, confirmLabel: 'Delete' });
    if (!ok) return;
    await ctx.api.conv.delete(c.id);
    if (c.id === ctx.state.activeId) { ctx.state.activeId = null; ctx.landing.render(); }
    await ctx.convList.refresh();
  }

  async _copyLogs(outcome) {
    let lines = [];
    try { const r = await this._ctx.api.debug.getLogs(); lines = (r && r.lines) || []; } catch (_) {}
    this._copyWithFeedback(lines.length ? lines.join('\n') : '(no logs captured)', outcome);
  }

  async _copyMarkdown(c, outcome) {
    let msgs = [];
    try {
      const r = await this._ctx.api.conv.messages(c.id);
      msgs = (r && r.success && r.messages) || [];
    } catch (_) {}
    this._copyWithFeedback(ConversationMarkdown.build(c, msgs), outcome);
  }

  _linkEntry() {
    return this._ctx.api.share ? ConversationMenu._entry('link', 'link', 'Link') : null;
  }

  async _copyLink(c, outcome) {
    const url = await this._ctx.share.copyLink('conversation', c.id, c.title);
    if (url) outcome('check', 'Link copied');
    else outcome('x', 'Share failed');
    setTimeout(() => this._ctx.popovers.closeAll(), 1100);
  }

  _lateLink(menu, link) {
    if (!link) return;
    this._ctx.share.refreshStatus().then((ok) => {
      const flyout = menu.view.state.menuEntries.find((entry) => entry.kind === 'sub');
      if (!ok || !menu.element.isConnected || !flyout || flyout.entries.some((entry) => entry.id === 'link')) return;
      flyout.entries.splice(1, 0, link);
      menu.view.flush();
    });
  }

  _downloadEntries() {
    const api = this._ctx.api;
    if (!(api.conv && typeof api.conv.export === 'function')) return [];
    return [ConversationMenu._entry('pdf', 'download', 'Download as PDF'), ConversationMenu._entry('png', 'download', 'Download as PNG')];
  }

  async _download(c, entry, menu, outcome) {
    if (entry.busy) return;
    const idle = { icon: entry.icon, text: entry.text };
    entry.busy = true;
    outcome('clock', 'Exporting ' + entry.id.toUpperCase() + '…');
    let r = null;
    try { r = await this._ctx.api.conv.export(c.id, entry.id); } catch (err) { r = { success: false, error: err && err.message }; }
    entry.busy = false;
    if (r && r.canceled) { outcome(idle.icon, idle.text); return; }
    if (r && r.success) outcome('check', 'Saved');
    else outcome('x', 'Export failed');
    setTimeout(() => this._ctx.popovers.closeAll(), r && r.success ? 900 : 1600);
  }

  _openShare(menu, event) {
    if (event && event.type === 'click') event.stopPropagation();
    const [share, flyout] = ConversationMenu._shareEntries(menu);
    if (flyout.open) return;
    share.open = true;
    flyout.open = true;
    menu.view.flush();
    const shareRow = menu.element.querySelector('.cm-menu-parent');
    const flyoutElement = menu.element.querySelector('.cm-menu-sub');
    const r = shareRow.getBoundingClientRect();
    const w = flyoutElement.offsetWidth || ConversationMenu.FLYOUT_FALLBACK.width;
    const h = flyoutElement.offsetHeight || ConversationMenu.FLYOUT_FALLBACK.height;
    let left = r.right + 2;
    if (left + w > window.innerWidth - 8) left = Math.max(8, r.left - w - 2);
    const top = Math.min(r.top - 5, window.innerHeight - h - 8);
    flyout.place = 'left: ' + left + 'px; top: ' + Math.max(8, top) + 'px;';
    menu.view.flush();
  }

  _foldShare(menu, event) {
    const row = event.target && event.target.closest ? event.target.closest('button') : null;
    if (!row || row.parentNode !== menu.element || row.classList.contains('cm-menu-parent')) return;
    const [share, flyout] = ConversationMenu._shareEntries(menu);
    if (!flyout.open) return;
    share.open = false;
    flyout.open = false;
    menu.view.flush();
  }

  static _shareEntries(menu) {
    const entries = menu.view.state.menuEntries;
    return [entries.find((entry) => entry.kind === 'share'), entries.find((entry) => entry.kind === 'sub')];
  }

  _copyWithFeedback(text, outcome) {
    Clipboard.copyText(text).then((ok) => {
      if (ok) outcome('check', 'Copied');
      else outcome('x', 'Copy failed');
      setTimeout(() => this._ctx.popovers.closeAll(), 900);
    });
  }
}
