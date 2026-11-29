const ActivityKind = require('../inbox/ActivityKind');
const IdentityKey = require('../contacts/IdentityKey');

class TimelineService {
  static DEFAULT_DAYS = 14;
  static MAX_NOTIFICATIONS = 3000;
  static MAX_EVENTS = 500;
  static MAX_TASK_MESSAGES = 500;
  static LOOKBACK_DAYS = 120;
  static MESSAGE_CHARS = 600;
  static MIN_PATTERN = 2;
  static CALENDAR = 'calendar';
  static TASKS = 'tasks';
  static DAY = /^\d{4}-\d{2}-\d{2}$/;

  constructor({ notifications, threads, taskMessages = null, calendar = null, contacts, contexts, now = () => new Date() }) {
    this._notifications = notifications;
    this._threads = threads;
    this._taskMessages = taskMessages;
    this._calendar = calendar;
    this._contacts = contacts;
    this._contexts = contexts;
    this._now = now;
  }

  timeline(query = {}) {
    const subject = this._subject(query);
    const range = this._range(query);
    const contexts = this._contexts.list();
    const all = this._entries(subject, range, contexts);
    const shown = TimelineService._filter(all, query);
    return {
      subject: { type: subject.type, id: subject.id, name: subject.name },
      from: range.from,
      to: range.to,
      day: range.single ? range.from : null,
      days: TimelineService._byDay(shown),
      facets: TimelineService._facets(all, contexts),
      olderDay: this._nearestDay(subject, query, contexts, TimelineService._shift(range.from, -TimelineService.LOOKBACK_DAYS), range.from),
      newerDay: range.single ? this._nearestDay(subject, query, contexts, TimelineService._shift(range.to, 1), TimelineService._shift(this._today(), 1), true) : null,
    };
  }


  _subject({ contactId = null, contextId = null }) {
    if (contactId) {
      const contact = this._contacts.get(contactId);
      if (!contact) throw new Error('Contact not found.');
      return { type: 'person', id: contact.id, name: contact.name, contact };
    }
    const context = contextId ? this._contexts.list().find((c) => c.id === contextId) : null;
    if (!context) throw new Error('Name a person or a context.');
    return { type: 'context', id: context.id, name: context.name, context };
  }

  _range({ from = null, to = null, day = null }) {
    if (day) {
      const one = TimelineService._dayOrThrow(day);
      return { from: one, to: one, single: true, ...TimelineService._isoBounds(one, one) };
    }
    const last = to ? TimelineService._dayOrThrow(to) : this._today();
    const first = from ? TimelineService._dayOrThrow(from) : TimelineService._shift(last, 1 - TimelineService.DEFAULT_DAYS);
    return { from: first, to: last, single: false, ...TimelineService._isoBounds(first, last) };
  }


  _entries(subject, range, contexts) {
    return [...this._messages(subject, range, contexts), ...this._events(subject, range), ...this._taskComments(subject, range)]
      .sort((a, b) => String(b.at).localeCompare(String(a.at)));
  }

  _messages(subject, range, contexts) {
    const senders = subject.type === 'person' ? TimelineService._senderPatterns(subject.contact) : null;
    const notes = this._notifications.listBetween({ from: range.fromIso, to: range.toIso, senders, limit: TimelineService.MAX_NOTIFICATIONS });
    const threads = this._threads.getMany(notes.map((n) => n.threadId));
    const groups = new Map();
    for (const note of notes) {
      const fact = this._messageFact(note, threads.get(note.threadId), contexts);
      if (!TimelineService._belongs(fact, subject)) continue;
      const key = `${note.threadId || note.id}|${fact.day}`;
      if (!groups.has(key)) groups.set(key, TimelineService._messageEntry(key, fact));
      TimelineService._addMessage(groups.get(key), fact);
    }
    return [...groups.values()];
  }

  _messageFact(note, thread, contexts) {
    const item = { ...(thread || { app: note.app, title: note.title, participants: note.sender ? [note.sender] : [], context: {} }), lastNotification: TimelineService._brief(note) };
    const badges = this._contexts.badgesForItem(item, contexts);
    const known = note.sender ? this._contacts.sender({ app: note.app, sender: note.sender, place: badges.place }) : null;
    return { note, item, badges, known, day: TimelineService._dayOf(note.receivedAt) };
  }

  static _belongs(fact, subject) {
    if (subject.type === 'person') return !!fact.known && fact.known.contact && fact.known.contact.id === subject.id;
    return fact.badges.filed === subject.id || fact.badges.sender === subject.id;
  }

  static _messageEntry(key, { note, item, day }) {
    return {
      id: key, type: 'message', threadId: note.threadId || null, app: note.app, kind: ActivityKind.of(item),
      title: item.title || note.title || '', day, at: note.receivedAt, count: 0, contexts: [], senders: [], messages: [],
      canOpen: !!(item.url || note.url || note.partition),
    };
  }

  static _addMessage(entry, { note, badges, known }) {
    entry.count += 1;
    for (const id of [badges.filed, badges.place, badges.sender]) if (id && !entry.contexts.includes(id)) entry.contexts.push(id);
    const identity = TimelineService._identityOf(note, known);
    if (!entry.senders.some((s) => s.key === identity.key)) entry.senders.push(identity);
    entry.messages.push({ at: note.receivedAt, text: TimelineService._clip(note.body || note.title), sender: note.sender, identityKey: identity.key });
  }

  static _identityOf(note, known) {
    if (!known) return { key: `raw|${note.sender}`, label: note.sender || note.app, app: note.app, name: note.sender || '', contactId: null, contextId: null };
    const address = known.identityKey.startsWith(`${IdentityKey.MAIL}${IdentityKey.SEPARATOR}`);
    return {
      key: known.identityKey,
      label: address ? known.identityKey.slice(IdentityKey.MAIL.length + 1) : `${known.contact.name} on ${note.app}`,
      app: note.app, name: known.contact.name, contactId: known.contact.id, contextId: known.identityContextId || null,
    };
  }

  _events(subject, range) {
    if (!this._calendar) return [];
    const events = this._calendar.listEvents({ from: range.fromIso, to: range.toIso }) || [];
    const wanted = subject.type === 'person'
      ? TimelineService._withPerson(subject.contact)
      : (e) => this._contexts.forSource('calendar', e.sourceId) === subject.id;
    return events.filter(wanted).slice(0, TimelineService.MAX_EVENTS).map((e) => ({
      id: `event|${e.id}`, type: 'event', app: TimelineService.CALENDAR, kind: ActivityKind.CALENDAR, title: e.title || '', day: TimelineService._dayOf(e.startsAt),
      at: e.startsAt, endsAt: e.endsAt || null, allDay: !!e.allDay, sourceLabel: e.sourceLabel || '',
      contexts: [this._contexts.forSource('calendar', e.sourceId)].filter(Boolean),
      people: (e.attendees || []).map((a) => a.name || a.email).filter(Boolean).slice(0, 8), count: 1,
    }));
  }

  static _withPerson(contact) {
    const addresses = new Set(contact.identities.map((i) => i.handle).filter(IdentityKey.isAddress));
    const name = String(contact.name || '').toLowerCase();
    return (e) => [e.organizer, ...(e.attendees || []).map((a) => a.email)].some((address) => addresses.has(String(address || '').toLowerCase()))
      || (e.attendees || []).some((a) => !a.email && String(a.name || '').toLowerCase() === name);
  }

  _taskComments(subject, range) {
    if (!this._taskMessages) return [];
    const names = subject.type === 'person' ? new Set([subject.contact.name, ...subject.contact.identities.map((i) => i.display)].map((n) => String(n || '').toLowerCase()).filter(Boolean)) : null;
    const wanted = names ? (m) => names.has(String(m.author || '').toLowerCase()) : (m) => this._contexts.forSource('tasks', m.sourceId) === subject.id;
    const groups = new Map();
    for (const message of this._taskMessages.listBetween({ from: range.fromIso, to: range.toIso, limit: TimelineService.MAX_TASK_MESSAGES }).filter(wanted)) {
      const day = TimelineService._dayOf(message.at);
      const key = `task|${message.taskId}|${day}`;
      if (!groups.has(key)) {
        groups.set(key, {
          id: key, type: 'task', app: TimelineService.TASKS, kind: ActivityKind.TASK, taskId: message.taskId, title: message.taskTitle, day, at: message.at,
          url: message.taskUrl, contexts: [this._contexts.forSource('tasks', message.sourceId)].filter(Boolean), count: 0, messages: [],
        });
      }
      const entry = groups.get(key);
      entry.count += 1;
      entry.messages.push({ at: message.at, text: TimelineService._clip(message.body), sender: message.author });
    }
    return [...groups.values()];
  }

  _nearestDay(subject, query, contexts, from, to, soonest = false) {
    if (from >= to) return null;
    const entries = TimelineService._filter(this._entries(subject, { from, to, ...TimelineService._isoBounds(from, TimelineService._shift(to, -1)) }, contexts), query);
    if (!entries.length) return null;
    return soonest ? entries[entries.length - 1].day : entries[0].day;
  }


  static _filter(entries, { app = null, context = null, identity = null }) {
    return entries
      .filter((e) => !app || e.app === app)
      .filter((e) => !context || e.contexts.includes(context))
      .filter((e) => !identity || (e.type === 'message' && e.messages.some((m) => m.identityKey === identity)))
      .map((e) => (identity ? { ...e, messages: e.messages.filter((m) => m.identityKey === identity) } : e));
  }

  static _byDay(entries) {
    const days = new Map();
    for (const entry of entries) {
      if (!days.has(entry.day)) days.set(entry.day, []);
      days.get(entry.day).push(entry);
    }
    return [...days].map(([day, list]) => ({ day, entries: list }));
  }

  static _facets(entries, contexts) {
    const channels = [...new Set(entries.map((e) => e.app))];
    const contextIds = [...new Set(entries.flatMap((e) => e.contexts))];
    const identities = new Map();
    for (const entry of entries) for (const sender of entry.senders || []) if (sender.contactId && !identities.has(sender.key)) identities.set(sender.key, sender);
    return {
      channels,
      contexts: contexts.filter((c) => contextIds.includes(c.id)).map((c) => ({ id: c.id, name: c.name, color: c.color })),
      identities: [...identities.values()].map((s) => ({ key: s.key, label: s.label, app: s.app, contextId: s.contextId })),
    };
  }

  static _senderPatterns(contact) {
    const patterns = new Set();
    for (const identity of contact.identities) {
      for (const value of [identity.handle, identity.display]) {
        const text = String(value || '').toLowerCase().trim();
        if (text.length >= TimelineService.MIN_PATTERN) patterns.add(text);
      }
    }
    return [...patterns];
  }

  static _brief(note) {
    return { title: note.title, body: note.body, receivedAt: note.receivedAt, sender: note.sender, partition: note.partition || '', host: note.host || '', url: note.url || '', tag: note.tag || '' };
  }

  static _clip(text) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    return s.length > TimelineService.MESSAGE_CHARS ? `${s.slice(0, TimelineService.MESSAGE_CHARS - 1).trimEnd()}...` : s;
  }


  _today() {
    return TimelineService._dayOf(this._now().toISOString());
  }

  static _dayOf(iso) {
    if (TimelineService.DAY.test(String(iso || ''))) return String(iso);
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  static _shift(day, days) {
    const [y, m, d] = day.split('-').map(Number);
    return TimelineService._dayOf(new Date(y, m - 1, d + days, 12).toISOString());
  }

  static _isoBounds(from, to) {
    const midnight = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d).toISOString(); };
    return { fromIso: midnight(from), toIso: midnight(TimelineService._shift(to, 1)) };
  }

  static _dayOrThrow(day) {
    const text = String(day || '').trim();
    if (!TimelineService.DAY.test(text)) throw new Error(`"${day}" is not a day like 2026-11-24.`);
    return text;
  }
}

module.exports = TimelineService;
