import ChatIcons from '../ChatIcons.js';
import ScheduledTaskView from './ScheduledTaskView.js';
import TaskButtonAction from './TaskButtonAction.js';
import TaskTemplates from './TaskTemplates.js';
import TriggerHeaderRows from './TriggerHeaderRows.js';
import TriggerSections from './TriggerSections.js';
import Clipboard from '../../dom/Clipboard.js';
import Dom from '../../dom/Dom.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class TriggerView {
  static COPY_FLASH_MS = 1500;

  static HEAD = '<div class="cm-sched-head">'
    + '<div class="cm-sched-facts" res="trigFacts" res-use="taskFact" res-container></div>'
    + '<div class="cm-run-error" res="trigPaused" res-display="trigPaused"></div>'
    + '<div class="cm-run-error" res-display="trigDrift"><span res="trigDrift"></span> <span res="trigAdopt" res-use="trigLink"></span></div>'
    + '<div class="cm-trig-approval" res-display="trigApproval">'
    + '<div class="cm-trig-last error">A run is waiting for your approval: <code res="trigApprovalTool"></code> <span res="trigApprovalDetail"></span></div>'
    + '<code class="cm-trig-approval-params" res="trigApprovalParams" res-display="trigApprovalParams"></code>'
    + '<div class="cm-sched-actions" res="trigApprove" res-use="taskButton" res-container></div>'
    + '</div>'
    + '<div style="display:contents" res="trigSources" res-use="trigSource" res-use-by="kind" res-container></div>'
    + '<details class="cm-sched-prompt"><summary>Instruction</summary><div class="cm-sched-prompt-body" res="trigPrompt"></div></details>'
    + '<details class="cm-sched-prompt" res-display="trigSample"><summary>Sample event</summary><pre class="cm-run-event" res="trigSample"></pre></details>'
    + '<div class="cm-sched-actions" res="trigActions" res-use="taskButton" res-container></div>'
    + '</div>';

  static TEMPLATES = {
    trigLink: '<button type="button" class="cm-trig-link" res-prop="text" res-onclick="res.press" '
      + 'res-attr="{ disabled: item.busy === true, \'data-act\': item.act }"></button>',
    trigCopy: '<button type="button" class="cm-trig-icon" res-prop="icon" res-format="trigIcon" res-onclick="res.copy" '
      + 'res-attr="{ title: item.title, \'data-copy\': item.value }"></button>',
    trigSource: '<div class="cm-trig-url"><span class="cm-trig-url-scope" res-prop="scope"></span>'
      + '<code class="cm-trig-url-text" res-prop="text" res-attr="{ title: item.title || null }"></code>'
      + '<span style="display:contents" res-prop="copy" res-use="trigCopy"></span></div>',
    'trigSource:secret': '<div class="cm-trig-url"><span class="cm-trig-url-scope">secret</span>'
      + '<input type="password" class="cm-trig-secret" data-secret autocomplete="off" res-prop="value" res-attr="{ placeholder: item.placeholder }">'
      + '<span style="display:contents" res-prop="save" res-use="taskButton"></span></div>',
    'trigSource:error': '<div class="cm-run-error" res-prop="text"></div>',
    'trigSource:curl': '<details class="cm-sched-prompt"><summary>curl example</summary><pre class="cm-trig-curl" res-prop="text"></pre></details>',
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._view = null;
    this._host = null;
  }

  async open(triggerId) {
    const ctx = this._ctx;
    const { api, state } = ctx;
    if (!api.triggers) return;
    ScheduledTaskView.enterRunsView(ctx, true);
    state.activeTriggerId = triggerId;
    const info = await this._fetchTrigger(triggerId);
    if (!info.t) {
      state.activeTriggerId = null;
      ctx.landing.render();
      ctx.convList.render(state.conversations);
      return;
    }
    const lists = await this._fetchLists(triggerId);
    this._render(info, lists);
    ctx.convList.render(state.conversations);
    ctx.codeSurface.report();
  }

  async _fetchTrigger(triggerId) {
    try {
      const r = await this._ctx.api.triggers.get(triggerId);
      const t = (r && r.success && r.trigger) || null;
      if (t) t._agent = (r && r.agent) || null;
      return { t, baseUrls: (r && r.baseUrls) || null, watch: (r && r.watch) || null, secret: (r && r.secret) || null, pending: (r && r.pending) || null };
    } catch (_) {
      return { t: null };
    }
  }

  async _fetchLists(triggerId) {
    const triggers = this._ctx.api.triggers;
    const runs = await TriggerView._list(() => triggers.runs(triggerId, { limit: 100 }), 'runs');
    let deliveries = [];
    let deliveryCounts = {};
    try {
      const d = await triggers.deliveries(triggerId, { limit: 60 });
      deliveries = (d && d.success && d.deliveries) || [];
      deliveryCounts = (d && d.success && d.counts) || {};
    } catch (_) {}
    const versions = await TriggerView._list(() => triggers.versions(triggerId), 'versions');
    return { runs, deliveries, deliveryCounts, versions };
  }

  static async _list(call, key) {
    try {
      const r = await call();
      return (r && r.success && r[key]) || [];
    } catch (_) {
      return [];
    }
  }

  _render(info, lists) {
    const { els, triggerSections } = this._ctx;
    this._ctx.main.showStaticView(info.t.title);
    this._host = Dom.el('div', 'cm-sched-view');
    this._view = new ResonantView({
      markup: TriggerView.HEAD + TriggerSections.MARKUP,
      templates: { ...TaskTemplates.TEMPLATES, ...TriggerView.TEMPLATES, ...TriggerSections.TEMPLATES },
      transforms: { ...TaskTemplates.TRANSFORMS, trigIcon: (icon) => ChatIcons[icon] || '' },
      state: { ...TriggerHeaderRows.state(info), ...triggerSections.state({ t: info.t, ...lists }) },
      handlers: {
        press: (button) => this._press(button, info),
        copy: (entry) => this._copy(entry),
      },
    }).mount(this._host).flush();
    els.scroll.appendChild(this._host);
    els.scroll.scrollTop = 0;
  }

  _press(button, info) {
    const { t } = info;
    const api = this._ctx.api;
    const reopen = () => this._reopen(t);
    if (this._ctx.triggerSections.press(button, t, this._host)) return;
    switch (button.act) {
      case 'adopt': TaskButtonAction.run(button, () => api.triggers.adoptLatestEvent(t.id), { fallback: 'could not adopt', plainText: true, onSuccess: reopen }); break;
      case 'approve': TaskButtonAction.run(button, () => api.triggers.approve(info.pending.approval.runId, button.decision), { fallback: 'could not answer', onSuccess: reopen }); break;
      case 'secret': this._saveSecret(button, t); break;
      case 'test': TaskButtonAction.run(button, () => api.triggers.test(t.id), { fallback: 'could not start', restore: true }); break;
      case 'arm': TaskButtonAction.run(button, () => api.triggers.update(t.id, { enabled: true }), { fallback: 'could not arm', keepEnabled: true, onSuccess: reopen }); break;
      case 'pause': this._pause(t); break;
      case 'edit': this._ctx.conversation.open(t.conversationId); break;
      default: break;
    }
  }

  async _reopen(t) {
    await this._ctx.convList.refresh();
    this.open(t.id);
  }

  async _pause(t) {
    try { await this._ctx.api.triggers.update(t.id, { enabled: false }); } catch (_) {}
    await this._reopen(t);
  }

  async _copy(entry) {
    const ok = await Clipboard.copyText(entry.value);
    entry.icon = ok ? 'check' : 'x';
    setTimeout(() => { entry.icon = 'copy'; }, TriggerView.COPY_FLASH_MS);
  }

  async _saveSecret(button, t) {
    const row = this._view.state.trigSources.find((source) => source.kind === 'secret');
    const value = row ? String(row.value || '').trim() : '';
    if (!value) { TaskButtonAction.flash(button, 'x', 'Nothing entered'); return; }
    await TaskButtonAction.run(button, () => this._ctx.api.triggers.setSecret(t.id, value),
      { fallback: 'could not save', restore: true, onSuccess: () => this._reopen(t) });
  }
}
