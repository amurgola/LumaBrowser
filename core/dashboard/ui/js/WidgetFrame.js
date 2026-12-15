import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';

export default class WidgetFrame {
  static KIND_LIVE = 'live';
  static KIND_EXTENSION = 'extension';
  static TOMBSTONE_TITLE = 'Missing module';
  static TOMBSTONE_TEXT = 'This widget\'s artifact was deleted. Remove the card, or rebuild the module in chat.';

  static HOST = '<div class="db-card grid-stack-item-content" '
    + 'res-attr="{ \'data-root-id\': rootId, \'data-kind\': tombstone ? null : kind, \'data-tombstone\': tombstone ? \'1\' : null }"></div>';

  static MARKUP = '<div class="card-header db-card-head">'
    + '<span class="db-card-title" res="title"></span>'
    + '<span class="db-task-badge" title="This widget refreshes on a schedule" res-attr="{ hidden: !scheduled }">Scheduled</span>'
    + '<span class="db-card-actions" res="actions" res-use="dbCardAction" res-container></span>'
    + '</div>'
    + '<div class="db-tombstone" res-display="tombstone">' + WidgetFrame.TOMBSTONE_TEXT + '</div>'
    + '<div class="db-card-body" res="dbCardRootSlot" res-use="dbCardRoot" res-container res-display="!tombstone"></div>';

  static ACTION = '<button class="db-ghost" type="button" res-prop="label" res-style="\'db-\' + id" '
    + 'res-attr="{ title: item.title || null }" res-onclick="res.cardAction"></button>';

  static ROOT = '<div class="cm-live-root" res-scope></div>';

  static ACTIONS = {
    schedule: { label: 'Schedule', title: 'Scheduled updates and run history' },
    reload: { label: 'Reload', title: 'Reload this widget' },
    chat: { label: 'Chat', title: 'Open the conversation that built this widget' },
    remove: { label: 'Remove', title: 'Remove from dashboard' },
  };

  constructor(doc, { rootId = null, title = '', kind = WidgetFrame.KIND_LIVE, tombstone = false }, handlers) {
    this._rootId = rootId;
    this._kind = kind === WidgetFrame.KIND_EXTENSION ? WidgetFrame.KIND_EXTENSION : WidgetFrame.KIND_LIVE;
    this._scheduleTitle = title;
    this._handlers = handlers;
    this._slot = 0;
    this.element = WidgetFrame._hostElement(doc);
    this._view = new ResonantView({
      markup: WidgetFrame.MARKUP,
      templates: { dbCardAction: WidgetFrame.ACTION, dbCardRoot: WidgetFrame.ROOT },
      state: {
        rootId,
        kind: this._kind,
        tombstone: false,
        title: '',
        scheduled: false,
        actions: [],
        dbCardRootSlot: [],
      },
      handlers: { cardAction: (action) => this._onAction(action) },
    }).mount(this.element);
    if (tombstone) this.showTombstone();
    else this._showWidget(title);
  }

  get rootId() {
    return this._rootId;
  }

  liveRoot() {
    return this.element.querySelector('.cm-live-root');
  }

  resetRoot() {
    this._slot += 1;
    this._view.set({ dbCardRootSlot: [{ key: this._slot }] });
    this._view.flush();
    return this.liveRoot();
  }

  setTitle(title) {
    if (!title || this._view.state.tombstone) return;
    this._view.set({ title });
    this._view.flush();
  }

  setScheduled(scheduled) {
    this._view.set({ scheduled: !!scheduled && !this._view.state.tombstone });
    this._view.flush();
  }

  showTombstone() {
    this._view.set({
      tombstone: true,
      title: WidgetFrame.TOMBSTONE_TITLE,
      scheduled: false,
      actions: [WidgetFrame._action('remove', { title: null })],
      dbCardRootSlot: [],
    });
    this._view.flush();
  }

  _showWidget(title) {
    const isExtension = this._kind === WidgetFrame.KIND_EXTENSION;
    const ids = isExtension ? ['reload', 'remove'] : ['schedule', 'reload', 'chat', 'remove'];
    this._view.set({ title: title || (isExtension ? 'Extension widget' : 'Live module'), actions: ids.map((id) => WidgetFrame._action(id)) });
    this.resetRoot();
  }

  _onAction(action) {
    if (action.id === 'remove') this._handlers.remove(this.element);
    else if (action.id === 'reload') this._handlers.reload(this._rootId, this);
    else if (action.id === 'chat') this._handlers.chat(this._rootId);
    else if (action.id === 'schedule') this._handlers.schedule(this._rootId, this._scheduleTitle);
  }

  static _action(id, overrides = {}) {
    return { key: id, id, ...WidgetFrame.ACTIONS[id], ...overrides };
  }

  static _hostElement(doc) {
    const holder = doc.createElement('div');
    holder.innerHTML = WidgetFrame.HOST;
    return holder.firstElementChild;
  }
}
