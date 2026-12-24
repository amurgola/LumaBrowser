import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from './AssistantOffNote.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import TaskChrome from './TaskChrome.js';
import TaskDelegation from './TaskDelegation.js';
import TaskSignals from './TaskSignals.js';
import WidgetDom from './WidgetDom.js';

export default class HubTaskDetail {
  static OFF_TEXT = 'The assistant is off. Handing a task off, and the signals behind a problem, show here once it is on.';
  static NOTE_DIRECTION = 'note';
  static NOTE_LABEL = 'Session note';
  static LOADING = 'loading';
  static READY = 'ready';
  static FAILED = 'failed';

  static MARKUP = '<div class="hub-empty" res-display="phase === \'loading\'">Loading</div>'
    + '<div class="hub-error" res="loadError" res-display="phase === \'failed\'"></div>'
    + '<div class="hub-detail-head" res-display="phase === \'ready\'">'
    + '<div class="hub-detail-titles"><div class="hub-detail-source" res="source"></div><h3 class="hub-detail-title" res="title"></h3></div>'
    + `<button class="hub-btn" res-display="url" res-onclick="res.openUrl">${HubWidgetTemplates.icon('open')}<span res="openLabel"></span></button>`
    + '<button class="hub-btn hub-hide" res-display="canHide" res-attr="{ title: hide.title }" res-onclick="res.toggleHidden">'
    + `${TaskChrome.iconSlot('hide.icon', 'res')}<span res="hide.label"></span></button>`
    + HubWidgetTemplates.closeButton('close')
    + '</div>'
    + '<div class="hub-detail-body" res-display="phase === \'ready\'">'
    + '<dl class="hub-detail-meta" res="meta" res-use="metaRow" res-container></dl>'
    + '<div class="hub-detail-slot"><div class="hub-detail-slot" res="offNotes" res-use="offNote" res-container></div>'
    + '<div class="hub-detail-slot hub-detail-signals" res-scope></div></div>'
    + '<section class="hub-detail-handoff" res-display="assistantOn"><div class="hub-detail-delegation" res-scope></div></section>'
    + '<section res-display="description"><h4 class="hub-section-label">Description</h4><div class="hub-detail-desc" res="description"></div></section>'
    + '<section><h4 class="hub-section-label" res="messagesTitle"></h4>'
    + '<div class="hub-msgs" res="messages" res-use="message" res-empty="noMessages" res-container></div></section>'
    + '</div>'
    + '<div class="hub-error" res="sendError" res-display="sendError"></div>'
    + '<div class="hub-compose" res-display="phase === \'ready\'">'
    + '<textarea data-writing-help="Task message" data-writing-prompt="The text is a message the writer adds to a work task; teammates read it in the task tool." '
    + 'placeholder="Write a message (synced to the task). Ctrl+Enter sends." res="draft" res-onkeydown="res.composeKey"></textarea>'
    + '<button class="hub-btn hub-primary hub-send" res-attr="{ disabled: sending }" res-onclick="res.send">Send</button>'
    + '</div>';

  static META_ROW = '<div class="hub-detail-meta-row"><dt res-prop="label"></dt>'
    + '<dd res-prop="parts" res-use="metaPart" res-use-by="kind"></dd></div>';

  static META_PARTS = {
    metaPart: '<span res-prop="text"></span>',
    'metaPart:status': TaskChrome.STATUS_PILL,
    'metaPart:pending': '<span class="hub-pending" res-prop="text"></span>',
    'metaPart:badge': '<span class="hub-badge" res-prop="text"></span>',
    'metaPart:syncError': '<span class="hub-sync-error" res-prop="text"></span>',
    'metaPart:priority': '<span class="hub-prio" res-prop="text" res-style="\'p-\' + item.text"></span>',
    'metaPart:person': '<span class="hub-person"><span class="hub-avatar" res-prop="initials"></span><span res-prop="text"></span></span>',
  };

  static MESSAGE = '<div class="hub-msg" res-style="own ? \'is-local\' : \'\'" res-attr="{ \'data-direction\': item.direction }">'
    + '<div class="hub-msg-head"><span class="hub-author" res-prop="author"></span><span res-prop="when"></span>'
    + '<span class="hub-unsynced" res-prop="unsynced" res-display="unsynced"></span></div>'
    + '<div class="hub-msg-body" res-prop="body"></div></div>';

  constructor(root, host, { onChange = () => {}, onHide = null } = {}) {
    this._root = root;
    this._host = host;
    this._onChange = onChange;
    this._onHide = onHide;
    this._el = null;
    this._view = null;
    this._task = null;
    this._taskId = null;
  }

  isOpen() {
    return !!this._el;
  }

  async open(taskId) {
    this.close();
    this._taskId = taskId;
    this._mountOverlay();
    if (await this._loadTask(taskId)) this._mountAssistant(taskId);
  }

  close() {
    if (this._el && this._el.parentNode) this._el.parentNode.removeChild(this._el);
    this._el = null;
    this._view = null;
    this._task = null;
    this._taskId = null;
  }

  _mountOverlay() {
    this._el = this._root.ownerDocument.createElement('div');
    this._el.className = 'hub-detail';
    this._root.appendChild(this._el);
    this._view = new ResonantView({
      markup: HubTaskDetail.MARKUP,
      templates: {
        metaRow: HubTaskDetail.META_ROW,
        ...HubTaskDetail.META_PARTS,
        message: HubTaskDetail.MESSAGE,
        noMessages: '<div class="hub-sub">No messages yet.</div>',
        offNote: AssistantOffNote.TEMPLATE,
      },
      state: {
        phase: HubTaskDetail.LOADING, loadError: '', source: '', title: '', url: '', openLabel: '', canHide: !!this._onHide,
        hide: { title: '', icon: '', label: '' }, meta: [], offNotes: [], assistantOn: false, description: '',
        messagesTitle: '', messages: [], draft: '', sending: false, sendError: '',
      },
      handlers: {
        openUrl: () => this._host.openTab(this._task.url),
        toggleHidden: () => this._toggleHidden(),
        close: () => this.close(),
        composeKey: (item, event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) this._send(); },
        send: () => this._send(),
        openAssistantSettings: AssistantOffNote.opener(this._host, this._root.ownerDocument),
      },
    }).mount(this._el);
  }

  async _loadTask(taskId) {
    const view = this._view;
    try {
      const { task, messages, source } = await this._host.call('getTask', taskId);
      if (this._view !== view) return false;
      this._task = task;
      view.set({ phase: HubTaskDetail.READY, ...HubTaskDetail._taskState(task, messages || [], source || null) });
      await view.settled();
      return true;
    } catch (err) {
      if (this._view === view) view.set({ phase: HubTaskDetail.FAILED, loadError: String((err && err.message) || err) });
      return false;
    }
  }

  static _taskState(task, messages, source) {
    return {
      source: (source && source.label) || task.sourceLabel || 'Local task',
      title: task.title || 'Untitled task',
      url: task.url || '',
      openLabel: task.sourceKind === 'clickup' ? 'Open in ClickUp' : 'Open',
      hide: {
        title: task.hidden ? 'Show this task on the board again' : 'Hide this task from the board',
        icon: TaskChrome.ICONS[task.hidden ? 'show' : 'hide'],
        label: task.hidden ? 'Unhide' : 'Hide',
      },
      meta: HubTaskDetail._metaRows(task, source),
      description: task.description || '',
      messagesTitle: messages.length ? `Messages (${messages.length})` : 'Messages',
      messages: messages.map((message, index) => HubTaskDetail._messageRow(message, index)),
    };
  }

  async _toggleHidden() {
    const task = this._task;
    const hidden = !task.hidden;
    await this._onHide(task.id, hidden);
    if (hidden) this.close();
    else if (this._taskId === task.id) await this._loadTask(task.id);
  }

  async _mountAssistant(taskId) {
    const view = this._view;
    const on = await AssistantTier.isOn(this._host);
    if (this._view !== view || this._taskId !== taskId) return;
    if (on === false) {
      view.set({ offNotes: [{ key: 'off', offText: HubTaskDetail.OFF_TEXT }] });
      return;
    }
    if (!on) return;
    view.set({ assistantOn: true });
    new TaskSignals(this._el.querySelector('.hub-detail-signals'), this._host).render(taskId);
    new TaskDelegation(this._el.querySelector('.hub-detail-delegation'), this._host, { onChange: () => this._onChange() }).open(taskId);
  }

  static _metaRows(task, source) {
    const where = [(source && source.label) || task.sourceLabel, task.spaceName, task.listName].filter(Boolean).join(' / ');
    const status = TaskChrome.statusFields(task);
    const rows = [
      ['Status', [
        status.statusText ? { kind: 'status', ...status } : null,
        task.pendingStatus ? { kind: 'pending', text: `Moving to "${task.pendingStatus}" (not synced yet)` } : null,
        task.hidden ? { kind: 'badge', text: 'Hidden' } : null,
      ]],
      ['Sync', [task.syncError ? { kind: 'syncError', text: task.syncError } : null]],
      ['List', [where ? { kind: 'text', text: where } : null]],
      ['Assignees', TaskChrome.names(task.assignees).map((name) => ({ kind: 'person', text: name, initials: TaskChrome.initials(name) }))],
      ['Due', [task.dueAt ? { kind: 'text', text: WidgetDom.formatDate(task.dueAt) } : null]],
      ['Priority', [task.priority ? { kind: 'priority', text: task.priority } : null]],
      ['Tags', (task.tags || []).map((tag) => ({ kind: 'badge', text: String(tag) }))],
    ];
    return rows
      .map(([label, parts]) => ({ key: label, label, parts: parts.filter(Boolean).map((part, index) => ({ key: `${part.kind}${index}`, ...part })) }))
      .filter((row) => row.parts.length);
  }

  static _messageRow(message, index) {
    const note = message.direction === HubTaskDetail.NOTE_DIRECTION;
    const unsynced = message.direction === 'local' && !message.synced;
    return {
      key: message.id || `m${index}`,
      direction: message.direction || '',
      own: note || message.direction === 'local',
      author: note ? HubTaskDetail.NOTE_LABEL : (message.author || (message.direction === 'local' ? 'You' : 'Remote')),
      when: WidgetDom.relativeTime(message.at),
      unsynced: unsynced ? (message.syncError ? `Not sent: ${message.syncError}` : 'Sending') : '',
      body: message.body,
    };
  }

  async _send() {
    const state = this._view.state;
    const body = state.draft.trim();
    if (!body || !this._taskId || state.sending) return;
    state.sending = true;
    try {
      await this._host.call('addTaskMessage', this._taskId, body, {});
      state.draft = '';
      state.sendError = '';
      await this._loadTask(this._taskId);
      this._onChange();
    } catch (err) {
      state.sendError = String((err && err.message) || err);
    } finally {
      state.sending = false;
    }
  }
}
