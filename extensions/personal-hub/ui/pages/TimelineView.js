import HubInboxWidget from '../widgets/HubInboxWidget.js';
import ThreadSnapshots from '../widgets/ThreadSnapshots.js';
import WidgetDom from '../widgets/WidgetDom.js';

export default class TimelineView {
  static CHANNELS = { calendar: 'Calendar', tasks: 'Tasks' };

  constructor({ host, contexts, notify }) {
    this._host = host;
    this._contexts = contexts;
    this._notify = notify;
    this._root = WidgetDom.el('div', { class: 'hub-pp-timeline' });
    this._subject = null;
    this._snapshots = new ThreadSnapshots({ host, repaint: () => this._paint(), alive: () => this._root.isConnected });
    this._reset();
  }

  element() {
    return this._root;
  }

  async show(subject) {
    this._subject = subject;
    this._reset();
    await this._load();
  }

  async reload() {
    if (this._subject) await this._load();
  }

  _reset() {
    this._filters = { app: null, context: null, identity: null };
    this._day = null;
    this._pages = [];
    this._facets = { channels: [], contexts: [], identities: [] };
    this._open = new Set();
  }

  async _load() {
    this._pages = [];
    const page = await this._fetch(this._day ? { day: this._day } : {});
    if (!page) return;
    this._facets = page.facets;
    this._pages = [page];
    this._paint();
  }

  async _earlier() {
    const last = this._pages[this._pages.length - 1];
    if (!last || !last.olderDay) return;
    const to = last.olderDay;
    const page = await this._fetch({ to, from: WidgetDom.shiftDay(to, -13) });
    if (!page) return;
    this._pages.push(page);
    this._paint();
  }

  async _fetch(range) {
    try {
      return await this._host.call('contactTimeline', { ...this._subject, ...range, ...this._filters });
    } catch (err) {
      this._notify((err && err.message) || String(err), false);
      return null;
    }
  }

  _paint() {
    this._root.innerHTML = '';
    this._root.appendChild(this._bar());
    const days = this._pages.flatMap((p) => p.days);
    if (!days.length) this._root.appendChild(WidgetDom.el('div', { class: 'hub-pp-empty', text: this._day ? 'Nothing on this day.' : 'Nothing in these days.' }));
    for (const day of days) {
      this._root.appendChild(WidgetDom.el('div', { class: 'hub-pp-tl-day', text: WidgetDom.dayLabel(day.day) }));
      for (const entry of day.entries) this._root.appendChild(this._entry(entry));
    }
    const foot = this._foot();
    if (foot) this._root.appendChild(foot);
  }

  _bar() {
    const bar = WidgetDom.el('div', { class: 'hub-pp-tl-bar' });
    const facets = this._facets;
    if (facets.channels.length > 1) bar.appendChild(this._chips('app', facets.channels.map((app) => ({ value: app, label: TimelineView._channel(app) }))));
    if (facets.contexts.length > 1) bar.appendChild(this._chips('context', facets.contexts.map((c) => ({ value: c.id, label: c.name, color: c.color }))));
    if (this._subject && this._subject.contactId && facets.identities.length > 1) bar.appendChild(this._identityPicker());
    bar.appendChild(WidgetDom.el('span', { class: 'hub-spacer' }));
    if (this._day) bar.append(...this._dayButtons());
    bar.appendChild(WidgetDom.el('label', { class: 'hub-pp-day' }, [
      WidgetDom.el('span', { class: 'hub-pp-day-label', text: 'Go to a day' }),
      WidgetDom.el('input', {
        type: 'date', class: 'hub-pp-input', title: 'Go to a day', value: this._day || '',
        on: { change: (e) => this._goTo(e.target.value || null) },
      }),
    ]));
    return bar;
  }

  _chips(filter, options) {
    const chips = WidgetDom.el('div', { class: 'hub-chips hub-sources' });
    const chip = (value, label, color = null) => WidgetDom.el('button', {
      class: `hub-chip${this._filters[filter] === value ? ' is-on' : ''}`, 'aria-pressed': this._filters[filter] === value ? 'true' : 'false',
      on: { click: () => this._setFilter(filter, value) },
    }, [color ? WidgetDom.el('span', { class: 'hub-pp-swatch', style: `background:${color}` }) : null, label]);
    chips.appendChild(chip(null, 'All'));
    for (const o of options) chips.appendChild(chip(o.value, o.label, o.color));
    return chips;
  }

  _identityPicker() {
    const select = WidgetDom.el('select', { class: 'hub-pp-select', 'aria-label': 'Only through one identity', on: { change: (e) => this._setFilter('identity', e.target.value || null) } });
    select.appendChild(WidgetDom.el('option', { value: '', text: 'Every address' }));
    for (const identity of this._facets.identities) {
      select.appendChild(WidgetDom.el('option', { value: identity.key, text: identity.label, selected: this._filters.identity === identity.key }));
    }
    return select;
  }

  _dayButtons() {
    const page = this._pages[0] || {};
    const step = (label, day) => WidgetDom.el('button', { class: 'hub-toggle', text: label, disabled: !day, on: { click: () => this._goTo(day) } });
    return [
      step('Day before', page.olderDay),
      step('Day after', page.newerDay),
      WidgetDom.el('button', { class: 'hub-toggle', text: 'Recent days', on: { click: () => this._goTo(null) } }),
    ];
  }

  _foot() {
    if (this._day) return null;
    const last = this._pages[this._pages.length - 1];
    if (!last || !last.olderDay) return null;
    return WidgetDom.el('div', { class: 'hub-pp-tl-foot' }, [WidgetDom.el('button', { class: 'hub-btn', text: 'Earlier', on: { click: () => this._earlier() } })]);
  }

  _setFilter(filter, value) {
    this._filters[filter] = value;
    return this._load();
  }

  _goTo(day) {
    this._day = day;
    return this._load();
  }


  _entry(entry) {
    const open = this._open.has(entry.id);
    const first = (entry.messages || [])[0];
    return WidgetDom.el('div', { class: 'hub-pp-entry', data: { entry: entry.id, type: entry.type } }, [
      WidgetDom.el('div', { class: 'hub-pp-entry-top', role: 'button', tabindex: '0', 'aria-expanded': open ? 'true' : 'false', on: { click: () => this._toggle(entry.id), keydown: (e) => { if (e.key === 'Enter') this._toggle(entry.id); } } }, [
        WidgetDom.el('span', { class: 'hub-pp-entry-time', text: entry.type === 'event' && entry.allDay ? 'All day' : WidgetDom.formatTime(entry.at) }),
        TimelineView._appBadge(entry.app),
        WidgetDom.el('span', { class: 'hub-pp-entry-title', text: entry.title || '(no title)' }),
        ...entry.contexts.map((id) => this._contextTag(id)),
        entry.count > 1 ? WidgetDom.el('span', { class: 'hub-count', text: String(entry.count), title: `${entry.count} messages that day` }) : null,
      ]),
      this._from(entry),
      !open && first ? WidgetDom.el('div', { class: 'hub-pp-entry-text', text: first.text }) : null,
      open ? this._more(entry) : null,
    ]);
  }

  _from(entry) {
    const text = entry.type === 'event'
      ? [entry.sourceLabel, (entry.people || []).join(', ')].filter(Boolean).join(': ')
      : (entry.senders || []).map((s) => s.label).join(', ') || [...new Set((entry.messages || []).map((m) => m.sender).filter(Boolean))].join(', ');
    return text ? WidgetDom.el('div', { class: 'hub-pp-entry-from', text }) : null;
  }

  _more(entry) {
    const messages = (entry.messages || []).slice().reverse().map((m) => WidgetDom.el('div', { class: 'hub-pp-msg' }, [
      WidgetDom.el('span', { class: 'hub-pp-msg-at', text: `${WidgetDom.formatTime(m.at)}${m.sender ? ` ${m.sender}` : ''}` }), m.text || '',
    ]));
    const actions = WidgetDom.el('div', { class: 'hub-pp-entry-actions' }, this._actions(entry));
    return WidgetDom.el('div', { class: 'hub-pp-entry-more' }, [...messages, entry.threadId ? this._snapshots.element(entry.threadId) : null, actions]);
  }

  _actions(entry) {
    const button = (text, fn, title) => WidgetDom.el('button', { class: 'hub-row-action', text, title, on: { click: fn } });
    if (entry.type === 'message' && entry.threadId) {
      return [
        entry.canOpen ? button('Open', () => this._openThread(entry.threadId), 'Open it where you are signed in to it') : null,
        button(this._snapshots.has(entry.threadId) ? 'Hide' : 'Read', () => this._snapshots.toggle(entry.threadId), 'Read the conversation from its tab, without opening it'),
      ];
    }
    if (entry.type === 'task' && entry.url) return [button('Open', () => this._host.openTab(entry.url), 'Open the task in its tracker')];
    return [];
  }

  async _openThread(threadId) {
    try {
      const opened = await this._host.call('openThread', threadId);
      if (opened && opened.success === false) this._notify(opened.error || 'It could not be opened.', false);
    } catch (err) {
      this._notify((err && err.message) || String(err), false);
    }
  }

  _toggle(id) {
    if (this._open.has(id)) this._open.delete(id);
    else this._open.add(id);
    this._paint();
  }

  _contextTag(id) {
    const context = this._contexts().get(id);
    if (!context) return null;
    return WidgetDom.el('span', { class: 'hub-pp-tag' }, [WidgetDom.el('span', { class: 'hub-pp-swatch', style: `background:${context.color || 'var(--hub-muted)'}` }), context.name]);
  }

  static _appBadge(app) {
    const meta = HubInboxWidget.APPS[app] || { short: TimelineView._channel(app), color: '#6b7280' };
    return WidgetDom.el('span', { class: 'hub-badge hub-app', style: `--hub-app:${meta.color}`, text: meta.short });
  }

  static _channel(app) {
    return TimelineView.CHANNELS[app] || (HubInboxWidget.APPS[app] || {}).short || app || 'web';
  }
}
