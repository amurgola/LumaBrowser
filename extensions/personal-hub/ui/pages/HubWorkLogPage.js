import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from '../widgets/AssistantOffNote.js';
import HubWidgetStyles from '../widgets/HubWidgetStyles.js';
import WidgetDom from '../widgets/WidgetDom.js';
import WorkLogStyles from '../worklog/WorkLogStyles.js';
import WorkLogTemplates from '../worklog/WorkLogTemplates.js';
import WorkLogEntryRow from '../worklog/WorkLogEntryRow.js';
import WorkLogDayView from '../worklog/WorkLogDayView.js';
import WorkLogContextView from '../worklog/WorkLogContextView.js';
import WorkLogTaskView from '../worklog/WorkLogTaskView.js';
import WorkLogReading from '../worklog/WorkLogReading.js';

export default class HubWorkLogPage {
  static STRETCH_DAYS = 7;
  static DEBOUNCE_MS = 400;
  static VIEWS = [{ key: 'day', label: 'By day' }, { key: 'context', label: 'By context' }, { key: 'task', label: 'By task' }];
  static RECORDED_EVENTS = new Set([
    'FocusStarted', 'FocusEnded', 'FocusSkipped', 'DecisionMade', 'ReplySent', 'TaskDelegated', 'DelegationAnswered', 'DelegationOverdue',
    'TaskCreated', 'TaskParked', 'TaskResurfaced', 'TaskCompleted', 'IncidentOpened', 'IncidentResolved', 'DigestDelivered',
  ].map((name) => `assistant.${name}`));
  static REFRESH_EVENTS = new Set(['context.changed']);
  static OFF_TEXT = 'The assistant is off. What gets done, and what broke in, is recorded here once it is on.';

  static MARKUP = '<div class="hub-widget" style="flex:1;min-height:0"><div class="hub-wl"><div class="hub-wl-head">'
    + '<h2 class="hub-wl-title">Work log</h2>'
    + '<div class="hub-seg" role="tablist" aria-label="Group the log" res="modes" res-use="wlMode" res-container res-attr="{ hidden: off }"></div>'
    + '<span class="hub-spacer"></span><span class="hub-wl-range" res="range" res-attr="{ hidden: off }"></span></div>'
    + '<div class="hub-wl-notice" role="status" res="notice" res-style="noticeError ? \'is-error\' : \'\'" '
    + 'res-attr="{ role: noticeError ? \'alert\' : \'status\' }"></div>'
    + '<div class="hub-wl-body"><div class="hub-wl-column" res="blocks" res-use="wlBlock" res-use-by="kind" res-container></div></div></div></div>';

  static TEMPLATES = {
    wlMode: '<button type="button" role="tab" res-prop="label" res-style="item.on ? \'is-on\' : \'\'" '
      + 'res-attr="{ \'aria-selected\': item.on ? \'true\' : \'false\', \'data-view\': item.view }" res-onclick="res.showMode"></button>',
    'wlBlock:off': AssistantOffNote.TEMPLATE,
    'wlBlock:days': '<div class="hub-wl-days" res-prop="items" res-use="wlItem" res-use-by="kind"></div>',
    'wlBlock:groups': '<div res-prop="groups" res-use="wlGroup"></div>',
    'wlBlock:empty': '<div class="hub-wl-empty" res-prop="text"></div>',
    'wlBlock:foot': '<div class="hub-wl-foot"><button type="button" class="hub-btn" res-onclick="res.earlier">Earlier</button></div>',
  };

  static mount(root, host) {
    return new HubWorkLogPage(root, host).mount();
  }

  constructor(root, host) {
    this._root = root;
    this._host = host;
    this._doc = root.ownerDocument;
    this._mode = 'day';
    this._view = null;
    this._days = [];
    this._contexts = new Map();
    this._timer = null;
    this._detaches = [];
    this._off = false;
    this._rows = new WorkLogEntryRow({ contexts: () => this._contexts });
    this._views = {
      day: new WorkLogDayView({ rows: this._rows }),
      context: new WorkLogContextView({ rows: this._rows, contexts: () => this._contexts }),
      task: new WorkLogTaskView({ rows: this._rows }),
    };
  }

  async mount() {
    HubWidgetStyles.ensure(this._doc);
    WorkLogStyles.ensure(this._doc);
    this._buildShell();
    this._subscribe();
    await this._loadContexts();
    await this._loadStretch(WidgetDom.dayKey(null));
    this._paint();
    return () => this.dispose();
  }

  dispose() {
    clearTimeout(this._timer);
    for (const detach of this._detaches) { try { detach(); } catch (_) {} }
    this._detaches = [];
  }

  show(view) {
    if (!this._views[view]) return;
    this._mode = view;
    this._paint();
  }

  async earlier() {
    const oldest = this._days[this._days.length - 1];
    if (!oldest) return;
    await this._loadStretch(WidgetDom.shiftDay(oldest.day, -1));
    this._paint();
  }

  async refresh() {
    const newest = WidgetDom.dayKey(null);
    const count = Math.max(HubWorkLogPage.STRETCH_DAYS, this._days.length);
    await this._loadContexts();
    const days = await this._fetchDays(newest, count);
    if (!days) return;
    this._days = days;
    this._paint();
  }


  _buildShell() {
    this._view = new ResonantView({
      markup: HubWorkLogPage.MARKUP,
      templates: { ...WorkLogTemplates.TEMPLATES, ...HubWorkLogPage.TEMPLATES },
      state: { off: false, modes: [], range: '', notice: '', noticeError: false, blocks: [] },
      handlers: {
        showMode: (mode) => this.show(mode.view),
        earlier: () => this.earlier(),
        openAssistantSettings: () => AssistantOffNote.opener(this._host, this._doc)(),
      },
    }).mount(this._root);
  }

  _subscribe() {
    this._detaches.push(AssistantTier.onChanged(this._doc, () => this.refresh(), this._host));
    if (typeof this._host.onShown === 'function') this._detaches.push(this._host.onShown(() => this._refreshWhenOff()));
    if (typeof this._host.onEvent !== 'function') return;
    this._detaches.push(this._host.onEvent((event) => {
      const recorded = event && (HubWorkLogPage.RECORDED_EVENTS.has(event.type) || HubWorkLogPage.REFRESH_EVENTS.has(event.type));
      if (!recorded && !(this._off && AssistantTier.isAssistantEvent(event))) return;
      clearTimeout(this._timer);
      this._timer = setTimeout(() => { this.refresh(); }, HubWorkLogPage.DEBOUNCE_MS);
    }));
  }

  _refreshWhenOff() {
    if (this._off) this.refresh();
  }

  async _loadContexts() {
    try {
      const reply = await this._host.call('listContexts');
      const list = Array.isArray(reply) ? reply : ((reply && reply.contexts) || []);
      this._contexts = new Map(list.map((context) => [context.id, context]));
    } catch (err) {
      this._say((err && err.message) || String(err), false);
    }
  }

  async _loadStretch(newest) {
    const days = await this._fetchDays(newest, HubWorkLogPage.STRETCH_DAYS);
    if (days) this._days = [...this._days, ...days];
  }

  async _fetchDays(newest, count) {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const wanted = Array.from({ length: count }, (_, index) => WidgetDom.shiftDay(newest, -index));
    try {
      const lists = await Promise.all(wanted.map((day) => AssistantTier.call(this._host, 'WorkLogService.byDay', [day, { timeZone }])));
      this._off = false;
      this._say('', true);
      return wanted.map((day, index) => ({ day, entries: WorkLogReading.forDisplay([...(lists[index] || [])]) }));
    } catch (err) {
      this._off = await AssistantTier.isOn(this._host) === false;
      this._say(this._off ? '' : (err && err.message) || String(err), this._off);
      return this._off ? [] : null;
    }
  }

  _paint() {
    this._view.set({ off: this._off, modes: this._modeRows(), range: this._off ? '' : this._rangeWords(), blocks: this._blocks() });
  }

  _blocks() {
    if (this._off) return [{ key: 'off', kind: 'off', offText: HubWorkLogPage.OFF_TEXT }];
    const blocks = [this._views[this._mode].block(this._days)];
    if (this._days.length) blocks.push({ key: 'foot', kind: 'foot' });
    return blocks;
  }

  _modeRows() {
    return HubWorkLogPage.VIEWS.map(({ key, label }) => ({ key, view: key, label, on: key === this._mode }));
  }

  _rangeWords() {
    const oldest = this._days[this._days.length - 1];
    return oldest ? `Since ${WidgetDom.dayLabel(oldest.day)}` : '';
  }

  _say(message, ok) {
    this._view.set({ notice: message || '', noticeError: !ok });
  }
}
