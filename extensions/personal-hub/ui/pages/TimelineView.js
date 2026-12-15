import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubInboxWidget from '../widgets/HubInboxWidget.js';
import HubWidgetTemplates from '../widgets/HubWidgetTemplates.js';
import ThreadSnapshots from '../widgets/ThreadSnapshots.js';
import WidgetDom from '../widgets/WidgetDom.js';
import PeopleTemplates from './PeopleTemplates.js';

export default class TimelineView {
  static CHANNELS = { calendar: 'Calendar', tasks: 'Tasks' };
  static OTHER_APP = { color: '#6b7280' };

  static MARKUP = '<div class="hub-pp-timeline"><div class="hub-pp-tl-bar">'
    + '<div class="hub-chips hub-sources" res="appChips" res-use="chip" res-container res-display="appChips.length"></div>'
    + '<div class="hub-chips hub-sources" res="contextChips" res-use="chip" res-container res-display="contextChips.length"></div>'
    + '<select class="hub-pp-select" aria-label="Only through one identity" res="identity" res-options="identityOptions" '
    + 'res-display="identityOptions.length" res-onchange="res.pickIdentity"></select>'
    + '<span class="hub-spacer"></span>'
    + '<button class="hub-toggle" res-display="dayMode" res-attr="{ disabled: !olderDay }" res-onclick="res.dayBefore">Day before</button>'
    + '<button class="hub-toggle" res-display="dayMode" res-attr="{ disabled: !newerDay }" res-onclick="res.dayAfter">Day after</button>'
    + '<button class="hub-toggle" res-display="dayMode" res-onclick="res.recentDays">Recent days</button>'
    + '<label class="hub-pp-day"><span class="hub-pp-day-label">Go to a day</span>'
    + '<input type="date" class="hub-pp-input" title="Go to a day" res="dayValue" res-onchange="res.goToDay"></label></div>'
    + '<div res="items" res-use="tlItem" res-use-by="kind" res-container></div>'
    + '<div class="hub-pp-tl-foot" res-display="hasEarlier"><button class="hub-btn" res-onclick="res.earlier">Earlier</button></div></div>';

  static TEMPLATES = {
    chip: '<button class="hub-chip" res-style="on ? \'is-on\' : \'\'" res-attr="{ \'aria-pressed\': on ? \'true\' : \'false\' }" '
      + `res-onclick="res.pickChip">${PeopleTemplates.SWATCH}<span res-prop="label"></span></button>`,
    tlItem: '<div class="hub-pp-entry" res-attr="{ \'data-entry\': id, \'data-type\': type }">'
      + '<div class="hub-pp-entry-top" role="button" tabindex="0" res-attr="{ \'aria-expanded\': open ? \'true\' : \'false\' }" '
      + 'res-onclick="res.toggle" res-onkeydown="res.toggleKey">'
      + '<span class="hub-pp-entry-time" res-prop="time"></span>'
      + '<span class="hub-badge hub-app" res-prop="appShort" res-attr="{ style: \'--hub-app:\' + appColor }"></span>'
      + '<span class="hub-pp-entry-title" res-prop="title"></span>'
      + `<span class="${PeopleTemplates.CONTENTS}" res-prop="tags" res-use="contextTag"></span>`
      + '<span class="hub-count" res-prop="countText" res-display="countText" res-attr="{ title: countTitle }"></span></div>'
      + '<div class="hub-pp-entry-from" res-prop="from" res-display="from"></div>'
      + '<div class="hub-pp-entry-text" res-prop="preview" res-display="!open && preview"></div>'
      + '<div class="hub-pp-entry-more" res-display="open">'
      + `<div class="${PeopleTemplates.CONTENTS}" res-prop="messages" res-use="message"></div>`
      + `<div class="${PeopleTemplates.CONTENTS}" res-prop="snapshot" res-use="snapshot" res-use-by="kind"></div>`
      + '<div class="hub-pp-entry-actions" res-prop="actions" res-use="entryAction"></div></div></div>',
    'tlItem:day': '<div class="hub-pp-tl-day" res-prop="text"></div>',
    'tlItem:empty': '<div class="hub-pp-empty" res-prop="text"></div>',
    contextTag: `<span class="hub-pp-tag">${PeopleTemplates.SWATCH}<span res-prop="name"></span></span>`,
    message: '<div class="hub-pp-msg"><span class="hub-pp-msg-at" res-prop="at"></span><span res-prop="text"></span></div>',
    entryAction: '<button class="hub-row-action" res-prop="label" res-attr="{ title: title }" res-onclick="res.entryAction"></button>',
    ...HubWidgetTemplates.SNAPSHOT_TEMPLATES,
  };

  constructor({ host, contexts, notify }) {
    this._host = host;
    this._contexts = contexts;
    this._notify = notify;
    this._subject = null;
    this._root = document.createElement('div');
    this._snapshots = new ThreadSnapshots({ host, repaint: () => this._paint(), alive: () => this._root.isConnected });
    this._view = new ResonantView({
      markup: TimelineView.MARKUP,
      templates: TimelineView.TEMPLATES,
      state: {
        appChips: [], contextChips: [], identity: '', identityOptions: [], dayMode: false, olderDay: '', newerDay: '', dayValue: '',
        items: [], hasEarlier: false,
      },
      handlers: {
        pickChip: (chip) => this._setFilter(chip.filter, chip.value),
        pickIdentity: () => this._setFilter('identity', this._view.state.identity || null),
        dayBefore: () => this._goTo((this._pages[0] || {}).olderDay),
        dayAfter: () => this._goTo((this._pages[0] || {}).newerDay),
        recentDays: () => this._goTo(null),
        goToDay: () => this._goTo(this._view.state.dayValue || null),
        earlier: () => this._earlier(),
        toggle: (row) => this._toggle(row.id),
        toggleKey: (row, event) => { if (event.key === 'Enter') this._toggle(row.id); },
        entryAction: (action) => this._act(action),
      },
    }).mount(this._root);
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
    const first = this._pages[0] || {};
    const last = this._pages[this._pages.length - 1];
    this._view.set({
      ...this._bar(),
      dayMode: !!this._day,
      olderDay: first.olderDay || '',
      newerDay: first.newerDay || '',
      dayValue: this._day || '',
      items: this._items(),
      hasEarlier: !this._day && !!(last && last.olderDay),
    });
  }

  _bar() {
    const facets = this._facets;
    const person = !!(this._subject && this._subject.contactId);
    return {
      appChips: facets.channels.length > 1 ? this._chips('app', facets.channels.map((app) => ({ value: app, label: TimelineView._channel(app), color: '' }))) : [],
      contextChips: facets.contexts.length > 1 ? this._chips('context', facets.contexts.map((c) => ({ value: c.id, label: c.name, color: c.color || '' }))) : [],
      identity: this._filters.identity || '',
      identityOptions: person && facets.identities.length > 1
        ? [{ value: '', label: 'Every address' }, ...facets.identities.map((identity) => ({ value: identity.key, label: identity.label }))]
        : [],
    };
  }

  _chips(filter, options) {
    return [{ value: null, label: 'All', color: '' }, ...options].map((option) => ({
      key: `${filter}:${option.value}`, filter, value: option.value, label: option.label, color: option.color, on: this._filters[filter] === option.value,
    }));
  }

  _items() {
    const days = this._pages.flatMap((page) => page.days);
    if (!days.length) return [{ key: 'empty', kind: 'empty', text: this._day ? 'Nothing on this day.' : 'Nothing in these days.' }];
    return days.flatMap((day) => [
      { key: `day:${day.day}`, kind: 'day', text: WidgetDom.dayLabel(day.day) },
      ...day.entries.map((entry) => this._entry(entry)),
    ]);
  }

  _setFilter(filter, value) {
    this._filters[filter] = value;
    return this._load();
  }

  _goTo(day) {
    this._day = day || null;
    return this._load();
  }


  _entry(entry) {
    const open = this._open.has(entry.id);
    const first = (entry.messages || [])[0];
    const app = HubInboxWidget.APPS[entry.app] || { short: TimelineView._channel(entry.app), ...TimelineView.OTHER_APP };
    return {
      key: entry.id,
      kind: 'entry',
      id: entry.id,
      type: entry.type,
      open,
      time: entry.type === 'event' && entry.allDay ? 'All day' : WidgetDom.formatTime(entry.at),
      appShort: app.short,
      appColor: app.color,
      title: entry.title || '(no title)',
      tags: this._tags(entry.contexts),
      countText: entry.count > 1 ? String(entry.count) : '',
      countTitle: `${entry.count} messages that day`,
      from: TimelineView._from(entry),
      preview: first ? first.text : '',
      messages: open ? TimelineView._messages(entry) : [],
      snapshot: open && entry.threadId ? this._snapshots.entries(entry.threadId) : [],
      actions: open ? this._actions(entry) : [],
    };
  }

  _tags(contextIds) {
    const contexts = this._contexts();
    return contextIds.filter((id) => contexts.has(id)).map((id) => {
      const context = contexts.get(id);
      return { key: id, name: context.name, color: context.color || 'var(--hub-muted)' };
    });
  }

  static _from(entry) {
    if (entry.type === 'event') return [entry.sourceLabel, (entry.people || []).join(', ')].filter(Boolean).join(': ');
    return (entry.senders || []).map((s) => s.label).join(', ') || [...new Set((entry.messages || []).map((m) => m.sender).filter(Boolean))].join(', ');
  }

  static _messages(entry) {
    return (entry.messages || []).slice().reverse().map((message, index) => ({
      key: String(index), at: `${WidgetDom.formatTime(message.at)}${message.sender ? ` ${message.sender}` : ''}`, text: message.text || '',
    }));
  }

  _actions(entry) {
    const action = (does, label, title) => ({ key: does, does, label, title, threadId: entry.threadId || null, url: entry.url || '' });
    if (entry.type === 'message' && entry.threadId) {
      return [
        ...(entry.canOpen ? [action('open', 'Open', 'Open it where you are signed in to it')] : []),
        action('read', this._snapshots.has(entry.threadId) ? 'Hide' : 'Read', 'Read the conversation from its tab, without opening it'),
      ];
    }
    if (entry.type === 'task' && entry.url) return [action('task', 'Open', 'Open the task in its tracker')];
    return [];
  }

  _act(action) {
    if (action.does === 'open') return this._openThread(action.threadId);
    if (action.does === 'read') return this._snapshots.toggle(action.threadId);
    return this._host.openTab(action.url);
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

  static _channel(app) {
    return TimelineView.CHANNELS[app] || (HubInboxWidget.APPS[app] || {}).short || app || 'web';
  }
}
