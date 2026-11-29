import ContactAbout from '../settings/ContactAbout.js';
import HubWidgetStyles from '../widgets/HubWidgetStyles.js';
import WidgetDom from '../widgets/WidgetDom.js';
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
    this._about = new ContactAbout({ call: (...args) => this.call(...args), act: (fn, message) => this.act(fn, message), notify: (message, ok) => this.notify(message, ok) });
    this._timeline = new TimelineView({ host, contexts: () => this.contexts(), notify: (message, ok) => this.notify(message, ok) });
    this._indexView = new PeopleIndexView({ open: (target) => this.open(target), search: (query) => this._searchFor(query) });
  }

  async mount() {
    HubWidgetStyles.ensure(this._doc);
    PeoplePageStyles.ensure(this._doc);
    this._buildShell();
    this._subscribe();
    await this._loadIndex();
    if (!this._selected) this._showBlank();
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
    this._shell.classList.add('has-open');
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
    const line = this._notice;
    if (!line) return;
    line.textContent = message || '';
    line.classList.toggle('is-error', !ok);
    clearTimeout(this._noticeTimer);
    if (message && ok) this._noticeTimer = setTimeout(() => { line.textContent = ''; }, HubPeoplePage.NOTICE_MS);
  }

  contexts() {
    return new Map(((this._index && this._index.contexts) || []).map((c) => [c.id, c]));
  }

  index() {
    return this._index || { people: [], toSort: { suggestions: [], unseen: [], unseenMore: 0 }, contexts: [], kinds: [], pairs: [] };
  }


  _buildShell() {
    this._root.innerHTML = '';
    this._notice = WidgetDom.el('div', { class: 'hub-pp-notice', role: 'status' });
    this._body = WidgetDom.el('div', {});
    const back = WidgetDom.el('button', { type: 'button', class: 'hub-toggle hub-pp-back', text: 'Back to the list', on: { click: () => this.back() } });
    this._shell = WidgetDom.el('div', { class: 'hub-pp' }, [this._indexView.element(), WidgetDom.el('main', { class: 'hub-pp-detail' }, [back, this._notice, this._body])]);
    this._root.appendChild(WidgetDom.el('div', { class: 'hub-widget', style: 'flex:1;min-height:0' }, [this._shell]));
  }

  back() {
    this._selected = null;
    this._seq += 1;
    this._shell.classList.remove('has-open');
    this._indexView.update(this._index, null);
    this._showBlank();
  }

  _subscribe() {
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
      const view = await this._detailFor(target);
      if (seq !== this._seq) return;
      this._swap(view.element, target);
      if (view.after) await view.after();
      if (!view.subject) return;
      if (fresh) await this._timeline.show(view.subject);
      else await this._timeline.reload();
    } catch (err) {
      if (seq !== this._seq) return;
      this._body.innerHTML = '';
      this._body.appendChild(WidgetDom.el('div', { class: 'hub-pp-blank', text: (err && err.message) || String(err) }));
    }
  }

  async _detailFor(target) {
    const onMode = (mode) => this._modes.set(HubPeoplePage._key(target), mode);
    if (target.type === 'person') {
      const detail = await this.call('personDetail', target.id);
      const mode = this._modeFor(target, detail.contact.confirmed ? DetailSwitch.ACTIVITY : DetailSwitch.DETAILS);
      return { element: new PersonView(this._viewPage()).element(detail, mode, onMode), subject: { contactId: target.id } };
    }
    if (target.type === 'context') {
      const detail = await this.call('contextDetail', target.id);
      const view = new ContextView(this._viewPage());
      return { element: view.element(detail, this._modeFor(target, DetailSwitch.ACTIVITY), onMode), subject: { contextId: target.id }, after: () => view.loadRules(target.id) };
    }
    return { element: new ToSortView(this._viewPage()).element(this.index().toSort), subject: null };
  }

  _modeFor(target, first) {
    return this._modes.get(HubPeoplePage._key(target)) || first;
  }

  static _key(target) {
    return `${target.type}:${target.id}`;
  }

  _swap(element, target) {
    const typed = target.type === 'person' ? this._about.unsaved(this._body.querySelector('[data-profile]'), target.id) : null;
    this._body.innerHTML = '';
    this._body.appendChild(element);
    if (target.type === 'person') this._about.drawn(this._body.querySelector('[data-profile]'), typed, this.index().kinds);
  }

  _viewPage() {
    return {
      call: (...args) => this.call(...args),
      act: (fn, message) => this.act(fn, message),
      open: (target) => this.open(target),
      notify: (message, ok) => this.notify(message, ok),
      refresh: () => this.refresh(),
      contexts: () => this.contexts(),
      index: () => this.index(),
      about: this._about,
      timeline: this._timeline,
    };
  }

  _showBlank() {
    this._body.innerHTML = '';
    this._body.appendChild(WidgetDom.el('div', { class: 'hub-pp-blank' }, [
      WidgetDom.el('h2', { text: 'People and contexts' }),
      WidgetDom.el('p', { text: 'Pick someone on the left to see where they work with you, every address they write from, and what passed with them, day by day. A context shows its people and its own timeline.' }),
    ]));
  }
}
