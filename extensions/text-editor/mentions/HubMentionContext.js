const MAX_CHARACTERS = 4000;
const RECENT_ENTRIES = 12;
const RECENT_MESSAGES = 10;
const LINE_CHARACTERS = 280;

class HubMentionContext {
  static build(hub, kind, id) {
    const builder = HubMentionContext.BUILDERS[kind];
    if (!hub || !builder) return '';
    const lines = builder(hub, id).filter((line) => line != null && line !== '');
    return lines.join('\n').slice(0, MAX_CHARACTERS);
  }

  static _person(hub, id) {
    const detail = hub.personDetail(id);
    if (!detail || !detail.contact) return [];
    const { contact } = detail;
    const ties = (detail.affiliations || []).map((tie) => `${tie.contextName || 'a context'}${tie.role ? ` (${tie.role})` : ''}${tie.current === false ? ', earlier' : ''}`);
    const relations = (detail.relations || []).map((relation) => `${relation.is} of ${relation.otherName}`);
    return [
      `Person: ${contact.name}`,
      contact.role ? `Role: ${contact.role}` : '',
      contact.about ? `About: ${contact.about}` : '',
      ties.length ? `Belongs to: ${ties.join('; ')}` : '',
      relations.length ? `Relations: ${relations.join('; ')}` : '',
      ...HubMentionContext._recent(hub, { contactId: id }),
    ];
  }

  static _context(hub, id) {
    const detail = hub.contextDetail(id);
    if (!detail || !detail.context) return [];
    const people = (detail.people || []).filter((person) => person.current !== false)
      .map((person) => `${person.name}${person.role ? ` (${person.role})` : ''}`);
    const summary = detail.summary || {};
    return [
      `Hub context: ${detail.context.name}`,
      summary.headline ? `Latest: ${summary.headline}` : '',
      summary.summary ? `Summary: ${summary.summary}` : '',
      people.length ? `People: ${people.join(', ')}` : '',
      ...HubMentionContext._recent(hub, { contextId: id }),
    ];
  }

  static _thread(hub, id) {
    const found = hub.getThread(id);
    if (!found || !found.thread) return [];
    const { thread } = found;
    const people = (thread.participants || thread.people || []).map((person) => (typeof person === 'string' ? person : person.name || person.label)).filter(Boolean);
    const messages = (found.notifications || []).slice(-RECENT_MESSAGES)
      .map((note) => `- ${HubMentionContext._day(note.receivedAt)} ${note.sender || note.title || ''}: ${HubMentionContext._line(note.body)}`);
    return [
      `Conversation: ${thread.title}${thread.app ? ` (${thread.app})` : ''}`,
      people.length ? `With: ${people.join(', ')}` : '',
      thread.summary ? `Summary: ${thread.summary}` : '',
      messages.length ? 'Latest messages:' : '',
      ...messages,
    ];
  }

  static _task(hub, id) {
    const found = hub.getTask(id);
    if (!found || !found.task) return [];
    const { task } = found;
    const comments = (found.messages || []).slice(-RECENT_MESSAGES)
      .map((message) => `- ${message.author || 'someone'}: ${HubMentionContext._line(message.body)}`);
    return [
      `Task: ${task.title}`,
      task.columnKey ? `Status: ${task.columnKey}` : '',
      task.dueAt ? `Due: ${HubMentionContext._day(task.dueAt)}` : '',
      task.description ? `Description: ${HubMentionContext._line(task.description, MAX_CHARACTERS / 4)}` : '',
      comments.length ? 'Comments:' : '',
      ...comments,
    ];
  }

  static _recent(hub, subject) {
    let timeline;
    try { timeline = hub.contactTimeline(subject); } catch (_) { return []; }
    const entries = ((timeline && timeline.days) || []).flatMap((day) => day.entries || [])
      .sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, RECENT_ENTRIES);
    if (!entries.length) return [];
    return ['Recent activity:', ...entries.map((entry) => HubMentionContext._entryLine(entry))];
  }

  static _entryLine(entry) {
    const last = (entry.messages || [])[entry.messages ? entry.messages.length - 1 : 0];
    const said = last ? ` - ${last.sender || ''}: ${HubMentionContext._line(last.text)}` : '';
    return `- ${HubMentionContext._day(entry.at)} ${entry.type || ''}${entry.app ? ` on ${entry.app}` : ''}: ${HubMentionContext._line(entry.title)}${said}`;
  }

  static _day(value) {
    return value ? String(value).slice(0, 10) : '';
  }

  static _line(text, max = LINE_CHARACTERS) {
    const flat = String(text || '').replace(/\s+/g, ' ').trim();
    return flat.length > max ? `${flat.slice(0, max - 3)}...` : flat;
  }
}

HubMentionContext.BUILDERS = {
  person: HubMentionContext._person,
  context: HubMentionContext._context,
  thread: HubMentionContext._thread,
  task: HubMentionContext._task,
};

module.exports = HubMentionContext;
