import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import ContactAbout from '../settings/ContactAbout.js';
import HubSettingsPanel from '../widgets/HubSettingsPanel.js';
import HubWidgetStyles from '../widgets/HubWidgetStyles.js';
import ContextView from './ContextView.js';
import DetailSwitch from './DetailSwitch.js';
import PeopleIndexView from './PeopleIndexView.js';
import PeoplePageStyles from './PeoplePageStyles.js';
import PersonView from './PersonView.js';
import TimelineView from './TimelineView.js';
import ToSortView from './ToSortView.js';

export default class HubPeoplePage {
  static REFRESH_EVENTS = new Set(['contact.changed', 'context.changed']);
  static DEBOUNCE_MS = 300;
  static NOTICE_MS = 4000;

  static MARKUP = '<div class="hub-widget" style="flex:1;min-height:0"><div class="hub-pp" res-style="isOpen ? \'has-open\' : \'\'">'
    + '<aside class="hub-pp-index" res-scope data-slot="index"></aside><main class="hub-pp-detail">'
    + '<button type="button" class="hub-toggle hub-pp-back" res-onclick="res.back">Back to the list</button>'
    + '<div class="hub-pp-notice" role="status" res="notice" res-style="noticeError ? \'is-error\' : \'\'"></div>'
    + '<div><div class="hub-pp-blank" res-display="shown === \'blank\'"><h2>People and contexts</h2>'
    + '<p>Pick someone on the left to see where they work with you, every address they write from, and what passed with them, day by day. '
    + 'A context shows its people and its own timeline.</p></div>'
    + '<div class="hub-pp-blank" res="failure" res-display="shown === \'failure\'"></div>'
    + '<div res-scope data-slot="detail" res-display="shown === \'detail\'"></div></div></main></div></div>';

  static VIEWS = { person: PersonView, context: ContextView, sort: ToSortView };

  static mount(root, host) {
    return new HubPeoplePage(root, host).mount();
  }

  constructor(root, host) {
    this._root = root;
    this._host = host;
    this._doc = root.ownerDocument;
    this._index = null;
    this._selected = null;
    this._query = '';
    this._seq = 0;
    this._timer = null;
    this._noticeTimer = null;
    this._detaches = [];
    this._modes = new Map();
    this._detail = null;
    this._detailKey = null;
    this._about = new ContactAbout({ call: (...args) => this.call(...args), act: (fn, message) => this.act(fn, message), notify: (message, ok) => this.notify(message, ok) });
    this._timeline = new TimelineView({ host, contexts: () => this.contexts(), notify: (message, ok) => this.notify(message, ok) });
    this._indexView = new PeopleIndexView({ open: (target) => this.open(target), search: (query) => this._searchFor(query) });
    this._view = new ResonantView({
      markup: HubPeoplePage.MARKUP,
      state: { isOpen: false, notice: '', noticeError: false, shown: 'blank', failure: '' },
      handlers: { back: () => this.back() },
    });
  }

  async mount() {
    HubWidgetStyles.ensure(this._doc);
    PeoplePageStyles.ensure(this._doc);
    this._view.mount(this._root);
    this._indexView.mount(this._slot('index'));
    this._subscribe();
    await this._loadIndex();
    return () => this.dispose();
  }

  dispose() {
    clearTimeout(this._timer);
    clearTimeout(this._noticeTimer);
    this._indexView.dispose();
    for (const detach of this._detaches) { try { detach(); } catch (_) {} }
    this._detaches = [];
  }


  async open(target) {
    if (!target) return;
    this._selected = target;
    this._view.state.isOpen = true;
    this._indexView.update(this._index, this._selected);
    await this._loadDetail({ fresh: true });
  }

  call(method, ...args) {
    return this._host.call(method, ...args);
  }

  async act(fn, message = '') {
    try {
      await fn();
      if (message) this.notify(message, true);
    } catch (err) {
      this.notify((err && err.message) || String(err), false);
    }
    await this.refresh();
  }

  async refresh() {
    await this._loadIndex();
    await this._loadDetail({ fresh: false });
  }

  notify(message, ok) {
    if (!this._view.isMounted) return;
    this._view.set({ notice: message || '', noticeError: !ok });
    clearTimeout(this._noticeTimer);
    if (message && ok) this._noticeTimer = setTimeout(() => { this._view.state.notice = ''; }, HubPeoplePage.NOTICE_MS);
  }

  contexts() {
    return new Map(((this._index && this._index.contexts) || []).map((c) => [c.id, c]));
  }

  index() {
    return this._index || { people: [], toSort: { suggestions: [], unseen: [], unseenMore: 0 }, contexts: [], kinds: [], pairs: [] };
  }

  back() {
    this._selected = null;
    this._seq += 1;
    this._view.set({ isOpen: false, shown: 'blank' });
    this._indexView.update(this._index, null);
  }


  _slot(name) {
    return this._root.querySelector(`[data-slot="${name}"]`);
  }

  _subscribe() {
    this._detaches.push(AssistantTier.onChanged(this._doc, () => this.refresh(), this._host));
    if (typeof this._host.onEvent === 'function') {
      this._detaches.push(this._host.onEvent((event) => {
        if (!event || !HubPeoplePage.REFRESH_EVENTS.has(event.type)) return;
        clearTimeout(this._timer);
        this._timer = setTimeout(() => { this.refresh(); }, HubPeoplePage.DEBOUNCE_MS);
      }));
    }
    if (typeof this._host.onShown === 'function') this._detaches.push(this._host.onShown((params) => this._openFrom(params)));
  }

  _openFrom(params) {
    if (!params) return undefined;
    if (params.contactId) return this.open({ type: 'person', id: params.contactId });
    if (params.contextId) return this.open({ type: 'context', id: params.contextId });
    if (params.view === 'sort') return this.open({ type: 'sort', id: 'sort' });
    return undefined;
  }

  async _searchFor(query) {
    this._query = query;
    await this._loadIndex();
  }

  async _loadIndex() {
    try {
      this._index = await this.call('peopleIndex', { query: this._query });
    } catch (err) {
      this.notify((err && err.message) || String(err), false);
      return;
    }
    this._indexView.update(this._index, this._selected);
  }

  async _loadDetail({ fresh }) {
    const target = this._selected;
    if (!target) return;
    const seq = ++this._seq;
    try {
      const detail = await this._fetch(target);
      if (seq !== this._seq) return;
      const key = HubPeoplePage._key(target);
      if (key !== this._detailKey) this._mountDetail(target, key);
      await this._detail.show(detail, this._modeFor(target, detail), (mode) => this._modes.set(key, mode));
      this._view.state.shown = 'detail';
      const subject = HubPeoplePage._subject(target);
      if (!subject) return;
      if (fresh) await this._timeline.show(subject);
      else await this._timeline.reload();
    } catch (err) {
      if (seq !== this._seq) return;
      this._view.set({ shown: 'failure', failure: (err && err.message) || String(err) });
    }
  }

  _fetch(target) {
    if (target.type === 'person') return this.call('personDetail', target.id);
    if (target.type === 'context') return this.call('contextDetail', target.id);
    return Promise.resolve(this.index().toSort);
  }

  _mountDetail(target, key) {
    const host = this._doc.createElement('div');
    this._slot('detail').replaceChildren(host);
    this._detail = new HubPeoplePage.VIEWS[target.type](this._viewPage()).mount(host);
    this._detailKey = key;
  }

  _modeFor(target, detail) {
    const first = target.type === 'person' && !detail.contact.confirmed ? DetailSwitch.DETAILS : DetailSwitch.ACTIVITY;
    return this._modes.get(HubPeoplePage._key(target)) || first;
  }

  static _key(target) {
    return `${target.type}:${target.id}`;
  }

  static _subject(target) {
    if (target.type === 'person') return { contactId: target.id };
    if (target.type === 'context') return { contextId: target.id };
    return null;
  }

  _viewPage() {
    return {
      call: (...args) => this.call(...args),
      act: (fn, message) => this.act(fn, message),
      open: (target) => this.open(target),
      notify: (message, ok) => this.notify(message, ok),
      openSettings: (pane) => HubSettingsPanel.open(this._host, pane, this._doc),
      refresh: () => this.refresh(),
      contexts: () => this.contexts(),
      index: () => this.index(),
      about: this._about,
      timeline: this._timeline,
    };
  }
}
