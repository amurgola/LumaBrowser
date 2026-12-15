import HubWidgetBase from './HubWidgetBase.js';
import HubSettingsPanel from './HubSettingsPanel.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import StatusPicker from './StatusPicker.js';
import TaskChrome from './TaskChrome.js';
import ThreadSnapshots from './ThreadSnapshots.js';
import WidgetDom from './WidgetDom.js';

export default class HubInboxWidget extends HubWidgetBase {
  static ATTENTION_AREA = 'queue';
  static REFRESH_EVENTS = ['thread.changed', 'summary.changed', 'context.changed', 'contact.changed'];
  static SUMMARY = 'summary';
  static DETAIL = 'detail';
  static MODES = [{ mode: 'summary', label: 'Summary' }, { mode: 'detail', label: 'Detail' }];
  static MODE_STORAGE_KEY = 'hub.activity.mode';
  static TICK_MS = 60000;
  static ALL_APPS = '*';
  static PAGE = 100;
  static DISMISSED = 'done';
  static UNDO_MS = 12000;
  static LOCAL_TARGET = '';
  static TARGET_SEPARATOR = '::';
  static TARGET_STORAGE_KEY = 'hub.board.addTarget';
  static EMPTY_DETAIL = 'Nothing yet. Notifications from your chat, mail, calendar and other tabs show up here as they arrive.';
  static EMPTY_SUMMARY = 'Nothing going on. Activity from your chat, mail, calendar and other tabs is summed up here by context.';

  static APPS = {
    slack: { short: 'Slack', color: '#4a154b' },
    teams: { short: 'Teams', color: '#5059c9' },
    gmail: { short: 'Gmail', color: '#d93025' },
    outlook: { short: 'Outlook', color: '#0f6cbd' },
    messages: { short: 'SMS', color: '#1a73e8' },
    clickup: { short: 'ClickUp', color: '#7b68ee' },
    proton: { short: 'Proton', color: '#6d4aff' },
    discord: { short: 'Discord', color: '#5865f2' },
    whatsapp: { short: 'WhatsApp', color: '#25d366' },
    telegram: { short: 'Telegram', color: '#2aabee' },
    'google-calendar': { short: 'Calendar', color: '#1a73e8' },
    'calendar.google.com': { short: 'Calendar', color: '#1a73e8' },
  };

  static KINDS = { chat: 'Chat', mail: 'Mail', calendar: 'Calendar', task: 'Task', other: 'Notification' };

  static MARKUP = HubWidgetTemplates.head('Activity', ''
    + '<div class="hub-seg hub-mode" role="tablist" aria-label="Activity view"><span res="modes" res-use="modeTab"></span></div>'
    + '<div class="hub-chips hub-apps"><span res="apps" res-use="appChip"></span></div>'
    + '<span class="hub-spacer"></span>'
    + '<span class="hub-dismissed-slot">'
    + '<button class="hub-toggle hub-show-dismissed" res-display="mode === \'detail\'" res-style="showDismissed ? \'is-on\' : \'\'" '
    + 'res-attr="{ title: showDismissed ? \'Stop showing dismissed items\' : \'Also show the items you dismissed, to restore them\', \'aria-pressed\': showDismissed ? \'true\' : \'false\' }" '
    + 'res-onclick="res.toggleDismissed"><span style="display:inline-flex" res="dismissedIcon" res-html></span><span>Dismissed</span></button>'
    + '</span>'
    + HubWidgetTemplates.settingsButton('openSettings'))
    + HubWidgetTemplates.ERROR_LINE
    + '<div class="hub-undo" res-display="undoText"><span class="hub-undo-text" res="undoText"></span>'
    + '<button class="hub-row-action hub-undo-btn" res-onclick="res.undo">Undo</button></div>'
    + '<div class="hub-body hub-threads"><div res="feed" res-use="feed" res-use-by="rowType"></div></div>';

  static MODE_TAB = '<button role="tab" res-prop="label" res-style="on ? \'is-on\' : \'\'" '
    + 'res-attr="{ \'data-mode\': item.mode, \'aria-selected\': item.on ? \'true\' : \'false\' }" res-onclick="res.setMode"></button>';

  static APP_CHIP = '<button class="hub-chip" res-prop="label" res-style="on ? \'is-on\' : \'\'" res-attr="{ \'data-app\': item.value }" res-onclick="res.filterApp"></button>';

  static THREAD = '<div class="hub-thread" res-style="dismissed ? \'is-dismissed\' : \'\'" res-attr="{ \'data-thread\': item.id, \'data-kind\': item.kind }">'
    + '<div class="hub-thread-main"><div class="hub-thread-top">'
    + '<span class="hub-badge hub-app" res-prop="appShort" res-attr="{ style: \'--hub-app:\' + item.appColor, title: item.kindLabel }"></span>'
    + '<span class="hub-thread-title" res-prop="title"></span>'
    + '<span class="hub-prio" res-prop="priority" res-display="notable" res-style="\'p-\' + priority"></span>'
    + '<span class="hub-count" res-prop="count" res-display="count > 1" res-attr="{ title: item.count + \' notifications\' }"></span>'
    + '<span class="hub-thread-time" res-prop="when" res-attr="{ title: item.fullTime }"></span>'
    + '</div>'
    + '<div class="hub-thread-people" res-prop="peopleParts" res-use="peoplePart" res-use-by="partType" res-display="peopleParts.length > 0"></div>'
    + '<div class="hub-thread-text" res-prop="text" res-display="text"></div>'
    + '<span class="hub-task-mark" res-display="onBoard">On the board</span>'
    + HubWidgetTemplates.SNAPSHOT_LIST
    + '<div class="hub-task-form" res-display="forming">'
    + '<select class="hub-task-column" aria-label="Board column" res-prop="formColumn" res-options="formColumns" res-onchange="res.pickColumn"></select>'
    + '<select class="hub-task-target" aria-label="Where the task is created" res-prop="formTarget" res-options="formTargets" res-onchange="res.pickTarget"></select>'
    + '<button class="hub-btn hub-primary hub-task-add" res-prop="addLabel" res-attr="{ disabled: item.formBusy || !item.formReady }" res-onclick="res.submitTask"></button>'
    + '<button class="hub-btn hub-task-cancel" res-attr="{ disabled: item.formBusy }" res-onclick="res.cancelTask">Cancel</button>'
    + '</div>'
    + '<div class="hub-thread-actions" res-display="!forming">'
    + '<button class="hub-row-action hub-open-url" title="Open it where you are signed in to it" res-display="canOpen" res-onclick="res.openThread">Open</button>'
    + '<button class="hub-row-action hub-read-hide" title="Hide the conversation text" res-display="reading" res-onclick="res.toggleRead">Hide</button>'
    + '<button class="hub-row-action hub-read" title="Read the conversation from its tab, without opening it" res-display="!reading" res-onclick="res.read">Read</button>'
    + '<button class="hub-row-action hub-to-task" title="Make a board task from this" res-display="!onBoard" res-onclick="res.openTaskForm">To task</button>'
    + '<button class="hub-row-action hub-restore" title="Put it back in the feed" res-display="dismissed" res-onclick="res.restore">Restore</button>'
    + '<button class="hub-row-action hub-dismiss" title="Take it out of the feed; new activity brings it back" res-display="!dismissed" res-onclick="res.dismiss">Dismiss</button>'
    + '</div></div></div>';

  static PEOPLE_PARTS = {
    peoplePart: '<span res-prop="text"></span>',
    'peoplePart:person': '<button class="hub-link hub-person-link" res-prop="name" res-attr="{ title: item.about }" res-onclick="res.openPerson"></button>',
    'peoplePart:personRole': '<span><button class="hub-link hub-person-link" res-prop="name" res-attr="{ title: item.about }" res-onclick="res.openPerson"></button>'
      + '<span class="hub-person-role" res-prop="roleText"></span></span>',
  };

  static CARD = '<div class="hub-sum-card" res-style="needsYou ? \'needs-you\' : \'\'" res-attr="{ \'data-card\': item.cardKey }">'
    + '<div class="hub-sum-top">'
    + '<span class="hub-swatch" res-attr="{ style: \'background:\' + item.color }"></span>'
    + '<span class="hub-sum-name" res-prop="name"></span>'
    + '<span class="hub-count" res-prop="countText"></span>'
    + '<span class="hub-spacer"></span>'
    + '<span class="hub-sum-updating" res-display="updating">updating</span>'
    + '<span class="hub-thread-time" res-prop="when" res-attr="{ title: item.fullTime }"></span>'
    + '</div>'
    + '<div class="hub-sum-headline" res-prop="headline"></div>'
    + '<div class="hub-sum-text" res-prop="summary" res-display="summary"></div>'
    + '<div class="hub-sum-needs" res-display="needsYou"><span class="hub-prio p-high">May need you</span><span class="hub-sum-reason" res-prop="reason"></span></div>'
    + '<div class="hub-sum-asks" res-prop="asks" res-use="ask" res-display="asks.length > 0"></div>'
    + '<div class="hub-sum-error" res-prop="errorText" res-display="errorText" res-attr="{ title: item.error }"></div>'
    + '<div class="hub-sum-actions">'
    + '<button class="hub-row-action hub-sum-toggle" title="The notifications behind this card" res-prop="toggleLabel" res-onclick="res.toggleCard"></button>'
    + '<button class="hub-row-action hub-sum-dismiss" title="Take all of this context out of the feed; new activity brings it back" res-onclick="res.dismissCard">Dismiss</button>'
    + '</div>'
    + '<div class="hub-sum-items" res-prop="items" res-use="thread" res-display="open"></div>'
    + '</div>';

  static ASK = '<div class="hub-sum-ask" res-attr="{ \'data-thread\': item.threadId }"><div class="hub-sum-ask-line">'
    + '<span class="hub-sum-ask-text" res-prop="what"></span>'
    + '<button class="hub-row-action hub-ask-context" res-prop="contextLabel" res-attr="{ title: item.contextTitle }" res-onclick="res.toggleContext"></button>'
    + '<span class="hub-task-mark" res-display="onBoard">On the board</span>'
    + '<button class="hub-row-action hub-ask-to-task" title="Make a board task from this" res-display="!onBoard" res-onclick="res.askToTask">To task</button>'
    + '</div>'
    + HubWidgetTemplates.SNAPSHOT_LIST
    + '</div>';

  static FEED = {
    feed: HubInboxWidget.THREAD,
    'feed:day': '<div class="hub-day-label hub-feed-day" res-prop="label"></div>',
    'feed:more': '<div class="hub-feed-more"><button class="hub-btn hub-show-earlier" res-onclick="res.showEarlier">Show earlier</button></div>',
    'feed:empty': '<div class="hub-empty" res-prop="text"></div>',
    'feed:note': '<div class="hub-sum-note"><span>These cards are filled in by rules. </span>'
      + '<button class="hub-link hub-sum-setup" res-onclick="res.setUpSummaries">Have a model write them</button></div>',
    'feed:card': HubInboxWidget.CARD,
  };

  static mount(root, host) {
    return new HubInboxWidget(root, host).mount();
  }

  constructor(root, host) {
    super(root, host);
    this._filter = HubInboxWidget.ALL_APPS;
    this._mode = HubInboxWidget._storedMode();
    this._openCards = new Set();
    this._snapshots = new ThreadSnapshots({ host, repaint: () => this._paint(), alive: () => !this._disposed });
    this._limit = HubInboxWidget.PAGE;
    this._showDismissed = false;
    this._undo = null;
    this._undoTimer = null;
    this._taskForm = null;
    this._columns = null;
    this._targets = [];
    this._picker = new StatusPicker(root);
  }

  dispose() {
    clearTimeout(this._undoTimer);
    HubSettingsPanel.closeCurrent();
    this._picker.close();
    super.dispose();
  }

  _renderShell() {
    this._mountView({
      markup: HubInboxWidget.MARKUP,
      templates: {
        modeTab: HubInboxWidget.MODE_TAB, appChip: HubInboxWidget.APP_CHIP, thread: HubInboxWidget.THREAD, ask: HubInboxWidget.ASK,
        ...HubInboxWidget.FEED, ...HubInboxWidget.PEOPLE_PARTS, ...HubWidgetTemplates.SNAPSHOT_TEMPLATES,
      },
      state: { mode: this._mode, modes: [], apps: [], showDismissed: false, dismissedIcon: '', undoText: '', feed: [] },
      handlers: this._handlers(),
    });
  }

  _handlers() {
    const doc = () => this.root.ownerDocument;
    return {
      setMode: (tab) => this._setMode(tab.mode),
      filterApp: (chip) => { this._filter = chip.value; this._paint(); },
      toggleDismissed: () => { this._showDismissed = !this._showDismissed; this.refresh(); },
      openSettings: () => HubSettingsPanel.open(this.host, 'summary', doc()),
      setUpSummaries: () => HubSettingsPanel.open(this.host, 'summary', doc()),
      undo: () => this._undoDismiss(),
      showEarlier: () => { this._limit += HubInboxWidget.PAGE; this.refresh(); },
      toggleCard: (card) => this._toggleCard(card.cardKey),
      dismissCard: (card) => this._dismissMany([...card.itemIds], card.name),
      toggleContext: (ask) => this._snapshots.toggle(ask.threadId),
      askToTask: (ask) => this.act(() => this.host.call('threadToTask', ask.threadId, {})),
      openPerson: (part) => this._openPerson(part, doc()),
      openThread: (row) => this._openThread(row.id),
      read: (row) => this._snapshots.read(row.id),
      toggleRead: (row) => this._snapshots.toggle(row.id),
      openTaskForm: (row) => this._openTaskForm(row.thread),
      restore: (row) => this._restore(row.id),
      dismiss: (row) => this._dismiss(row.thread),
      pickColumn: (row) => { if (this._taskForm) this._taskForm.columnKey = row.formColumn; },
      pickTarget: (row) => { if (this._taskForm) this._taskForm.target = row.formTarget; },
      submitTask: (row) => this._submitTask(row.thread),
      cancelTask: () => { this._taskForm = null; this._paint(); },
    };
  }

  async _load() {
    if (this._mode === HubInboxWidget.SUMMARY) {
      const listed = (await this.host.call('listSummaries')) || {};
      return { mode: HubInboxWidget.SUMMARY, cards: listed.cards || [], status: listed.status || {} };
    }
    const state = this._showDismissed ? 'all' : 'active';
    const listed = (await this.host.call('listThreads', { state, limit: this._limit + 1 })) || [];
    const threads = listed.slice().sort((a, b) => String(b.lastAt || '').localeCompare(String(a.lastAt || '')));
    return { mode: HubInboxWidget.DETAIL, threads: threads.slice(0, this._limit), hasMore: threads.length > this._limit };
  }

  _tick() {
    if (!this._taskForm) this.refresh();
  }

  _paint() {
    const summary = this._data.mode === HubInboxWidget.SUMMARY;
    this.view.set({
      mode: this._mode,
      modes: HubInboxWidget.MODES.map(({ mode, label }) => ({ key: mode, mode, label, on: this._mode === mode })),
      apps: summary ? [] : this._appChips(this._data.threads),
      showDismissed: this._showDismissed,
      dismissedIcon: TaskChrome.ICONS[this._showDismissed ? 'show' : 'hide'],
      feed: summary ? this._summaryFeed() : this._detailFeed(),
    });
    this._paintUndo();
  }


  _setMode(mode) {
    if (this._mode === mode) return;
    this._mode = mode;
    this._taskForm = null;
    try { window.localStorage.setItem(HubInboxWidget.MODE_STORAGE_KEY, mode); } catch (_) {}
    this.refresh();
  }

  static _storedMode() {
    try {
      return window.localStorage.getItem(HubInboxWidget.MODE_STORAGE_KEY) === HubInboxWidget.DETAIL ? HubInboxWidget.DETAIL : HubInboxWidget.SUMMARY;
    } catch (_) {
      return HubInboxWidget.SUMMARY;
    }
  }

  _summaryFeed() {
    const { cards, status } = this._data;
    if (!cards.length) return [{ key: 'empty', rowType: 'empty', text: HubInboxWidget.EMPTY_SUMMARY }];
    const feed = status.enabled ? [] : [{ key: 'note', rowType: 'note' }];
    return feed.concat(cards.map((card) => this._cardRow(card, status)));
  }

  _cardRow(card, status) {
    const open = this._openCards.has(card.key);
    return {
      key: `card:${card.key}`,
      rowType: 'card',
      cardKey: card.key,
      name: card.name,
      color: TaskChrome.safeColor(card.color, '#6b7280'),
      countText: `${card.count} item${card.count === 1 ? '' : 's'}`,
      updating: status.enabled && !!status.model && (card.stale || (card.source === 'rules' && !card.error)),
      when: HubInboxWidget._when(card.lastAt),
      fullTime: HubInboxWidget._fullTime(card.lastAt),
      headline: card.headline,
      summary: card.summary && card.summary !== card.headline ? card.summary : '',
      needsYou: !!card.needsYou,
      reason: card.reason || '',
      asks: card.asks.map((ask, index) => this._askRow(card, ask, index)),
      error: card.error || '',
      errorText: card.error ? `Summary not updated: ${card.error}` : '',
      toggleLabel: open ? 'Hide items' : 'Show items',
      open,
      itemIds: card.items.map((t) => t.id),
      items: open ? card.items.map((t) => this._threadRow(t, card.asks.some((ask) => ask.threadId === t.id))) : [],
    };
  }

  _askRow(card, ask, index) {
    const item = card.items.find((t) => t.id === ask.threadId);
    const showing = this._snapshots.has(ask.threadId);
    return {
      key: `${index}:${ask.threadId}`,
      threadId: ask.threadId,
      what: ask.what,
      onBoard: !!(item && item.taskId),
      contextLabel: showing ? 'Hide' : 'Context',
      contextTitle: showing ? 'Hide what was read' : 'Read the conversation or the mail behind this',
      snapshot: this._snapshots.entries(ask.threadId),
    };
  }

  _toggleCard(key) {
    if (this._openCards.has(key)) this._openCards.delete(key);
    else this._openCards.add(key);
    this._paint();
  }


  _appChips(threads) {
    const apps = [...new Set(threads.map((t) => t.app).filter(Boolean))].sort();
    if (apps.length < 2 || (this._filter !== HubInboxWidget.ALL_APPS && !apps.includes(this._filter))) this._filter = HubInboxWidget.ALL_APPS;
    if (apps.length < 2) return [];
    const chip = (label, value) => ({ key: value, value, label, on: this._filter === value });
    return [chip('All', HubInboxWidget.ALL_APPS), ...apps.map((app) => chip(HubInboxWidget._appMeta(app).short, app))];
  }

  _detailFeed() {
    const { threads, hasMore } = this._data;
    const visible = threads.filter((t) => this._filter === HubInboxWidget.ALL_APPS || t.app === this._filter);
    if (!visible.length && !hasMore) return [{ key: 'empty', rowType: 'empty', text: HubInboxWidget.EMPTY_DETAIL }];
    const feed = [];
    let day = null;
    for (const thread of visible) {
      const dayKey = WidgetDom.dayKey(thread.lastAt);
      if (dayKey !== day) {
        day = dayKey;
        feed.push({ key: `day:${dayKey}`, rowType: 'day', label: WidgetDom.dayLabel(dayKey) || 'Undated' });
      }
      feed.push(this._threadRow(thread));
    }
    if (hasMore) feed.push({ key: 'more', rowType: 'more' });
    return feed;
  }

  _threadRow(thread, underAsk = false) {
    const meta = HubInboxWidget._appMeta(thread.app);
    const last = thread.lastNotification || {};
    const people = (thread.participants || []).join(', ');
    const forming = !!this._taskForm && this._taskForm.threadId === thread.id;
    return {
      key: thread.id,
      rowType: 'thread',
      thread,
      id: thread.id,
      kind: thread.kind || 'other',
      kindLabel: HubInboxWidget.KINDS[thread.kind] || HubInboxWidget.KINDS.other,
      appShort: meta.short,
      appColor: meta.color,
      title: thread.title || people || '(untitled)',
      priority: thread.priority || '',
      notable: thread.priority === 'high' || thread.priority === 'urgent',
      count: thread.count || 0,
      when: HubInboxWidget._when(thread.lastAt),
      fullTime: HubInboxWidget._fullTime(thread.lastAt),
      peopleParts: HubInboxWidget._peopleParts(thread, people),
      text: thread.summary || last.body || last.title || '',
      onBoard: !!thread.taskId,
      dismissed: thread.state === HubInboxWidget.DISMISSED,
      canOpen: HubInboxWidget._canOpen(thread),
      reading: this._snapshots.has(thread.id),
      snapshot: underAsk ? [] : this._snapshots.entries(thread.id),
      forming,
      ...this._formFields(forming),
    };
  }

  static _peopleParts(thread, people) {
    const known = thread.people || [];
    if (!known.length) return people && people !== thread.title ? [{ key: 'names', partType: '', text: people }] : [];
    const shown = new Set();
    const parts = [];
    for (const participant of thread.participants || []) {
      const person = known.find((k) => k.participant === participant);
      if (person && shown.has(person.contactId)) continue;
      if (person) shown.add(person.contactId);
      if (parts.length) parts.push({ key: `sep${parts.length}`, partType: '', text: ', ' });
      parts.push(person ? HubInboxWidget._personPart(person) : { key: `name:${participant}`, partType: '', text: participant });
    }
    return parts;
  }

  static _personPart(person) {
    return {
      key: `person:${person.contactId}`,
      partType: person.role ? 'personRole' : 'person',
      contactId: person.contactId,
      name: person.name,
      about: person.about || 'What is known about this contact',
      roleText: person.role ? ` (${person.role})` : '',
    };
  }

  async _openPerson(person, doc) {
    const shown = typeof this.host.showPage === 'function' ? await this.host.showPage('people', { contactId: person.contactId }) : false;
    if (!shown) HubSettingsPanel.openPerson(this.host, { contactId: person.contactId, name: person.name }, doc);
  }

  static _canOpen(thread) {
    const last = thread.lastNotification || {};
    return !!(thread.url || last.url || last.partition);
  }

  async _openThread(threadId) {
    try {
      const opened = await this.host.call('openThread', threadId);
      if (opened && opened.success === false) this._showError(opened.error || 'It could not be opened.');
    } catch (err) {
      this._showError(err);
    }
  }

  static _when(iso) {
    if (!iso) return '';
    return WidgetDom.dayKey(iso) === WidgetDom.dayKey(null) ? WidgetDom.formatTime(iso) : WidgetDom.relativeTime(iso);
  }

  static _fullTime(iso) {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
  }


  _dismiss(thread) {
    if (this._taskForm && this._taskForm.threadId === thread.id) this._taskForm = null;
    this._offerUndo({ ids: [thread.id], title: thread.title || (thread.participants || []).join(', ') || 'Item' });
    this.act(() => this.host.call('setThreadState', thread.id, HubInboxWidget.DISMISSED, {}));
  }

  _dismissMany(ids, title) {
    if (!ids.length) return;
    this._taskForm = null;
    this._offerUndo({ ids, title });
    this.act(() => this.host.call('setThreadsState', ids, HubInboxWidget.DISMISSED));
  }

  _restore(id) {
    if (this._undo && this._undo.ids.length === 1 && this._undo.ids[0] === id) this._offerUndo(null);
    this.act(() => this.host.call('setThreadState', id, 'open', {}));
  }

  _undoDismiss() {
    const undo = this._undo;
    if (!undo) return;
    this._offerUndo(null);
    if (undo.ids.length === 1) this.act(() => this.host.call('setThreadState', undo.ids[0], 'open', {}));
    else this.act(() => this.host.call('setThreadsState', undo.ids, 'open'));
  }

  _offerUndo(undo) {
    clearTimeout(this._undoTimer);
    this._undo = undo;
    if (!undo) return;
    this._undoTimer = setTimeout(() => { this._undo = null; if (!this._disposed) this._paintUndo(); }, HubInboxWidget.UNDO_MS);
    if (this._undoTimer && typeof this._undoTimer.unref === 'function') this._undoTimer.unref();
  }

  _paintUndo() {
    this.view.state.undoText = this._undo ? `Dismissed "${this._undo.title}"` : '';
  }


  async _openTaskForm(thread) {
    this._taskForm = { threadId: thread.id, columnKey: '', target: HubInboxWidget._storedTarget(), busy: false };
    this._paint();
    if (!this._columns) {
      try {
        const [columns, targets] = await Promise.all([this.host.call('listColumns'), this.host.call('listTaskTargets').catch(() => [])]);
        this._columns = Array.isArray(columns) ? columns : [];
        this._targets = Array.isArray(targets) ? targets : [];
      } catch (err) {
        this._columns = null;
        this._showError(err);
      }
    }
    if (this._disposed || !this._taskForm) return;
    if (this._columns && !this._targetOptions().some((option) => option.value === this._taskForm.target)) this._taskForm.target = HubInboxWidget.LOCAL_TARGET;
    this._paint();
  }

  _formFields(forming) {
    const form = forming ? this._taskForm : null;
    const columns = form ? (this._columns || []).map((c) => ({ value: c.key, label: c.title })) : [];
    const targets = form ? this._targetOptions() : [];
    const target = form && targets.some((option) => option.value === form.target) ? form.target : HubInboxWidget.LOCAL_TARGET;
    return {
      formColumns: columns,
      formColumn: form ? form.columnKey || (columns[0] ? columns[0].value : '') : '',
      formTargets: targets,
      formTarget: target,
      formBusy: !!(form && form.busy),
      formReady: !!this._columns,
      addLabel: form && form.busy ? 'Adding...' : 'Add task',
    };
  }

  _targetOptions() {
    const options = [{ value: HubInboxWidget.LOCAL_TARGET, label: 'Local only' }];
    for (const source of this._targets) {
      const lists = source.lists || [];
      for (const list of lists) {
        options.push({
          value: `${source.sourceId}${HubInboxWidget.TARGET_SEPARATOR}${list.id}`,
          label: lists.length === 1 ? `${source.label} (ClickUp)` : `${source.label} / ${list.name}`,
        });
      }
    }
    return options;
  }

  async _submitTask(thread) {
    const form = this._taskForm;
    if (!form || form.busy) return;
    form.busy = true;
    this._paint();
    const opts = {};
    if (form.columnKey) opts.columnKey = form.columnKey;
    const target = HubInboxWidget._parseTarget(form.target);
    if (target) Object.assign(opts, target);
    try {
      let result = await this.host.call('threadToTask', thread.id, opts);
      if (result && result.needsStatus) {
        const status = await this._picker.pick({
          taskTitle: thread.title || 'This item',
          columnTitle: result.column ? result.column.title : '',
          where: target ? this._targetLabel(target.sourceId) : '',
          statuses: result.statuses || [],
        });
        if (!status) throw new Error('Not added: no ClickUp status was picked.');
        result = await this.host.call('threadToTask', thread.id, { ...opts, status });
        if (result && result.needsStatus) throw new Error(`Not added: "${status}" could not be used for this column.`);
      }
      this._taskForm = null;
      await this.refresh();
    } catch (err) {
      form.busy = false;
      if (!this._disposed) this._paint();
      this._showError(err);
    }
  }

  _targetLabel(sourceId) {
    const source = this._targets.find((t) => t.sourceId === sourceId);
    return source ? source.label : 'ClickUp';
  }

  static _parseTarget(value) {
    const [sourceId, listId] = String(value || '').split(HubInboxWidget.TARGET_SEPARATOR);
    return sourceId && listId ? { sourceId, listId } : null;
  }

  static _storedTarget() {
    try { return window.localStorage.getItem(HubInboxWidget.TARGET_STORAGE_KEY) || HubInboxWidget.LOCAL_TARGET; } catch (_) { return HubInboxWidget.LOCAL_TARGET; }
  }

  static _appMeta(app) {
    return HubInboxWidget.APPS[app] || { short: app || 'web', color: '#6b7280' };
  }
}
