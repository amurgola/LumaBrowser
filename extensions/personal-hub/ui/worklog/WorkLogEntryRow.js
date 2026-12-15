import HubWidgetTemplates from '../widgets/HubWidgetTemplates.js';
import WidgetDom from '../widgets/WidgetDom.js';

export default class WorkLogEntryRow {
  constructor({ contexts }) {
    this._contexts = contexts;
  }

  row(entry, { withDate = false, withContext = true, withTask = true } = {}) {
    return {
      key: `entry:${entry.id}`,
      kind: 'entry',
      entryId: entry.id,
      entryKind: entry.kind,
      hasDate: withDate,
      time: WorkLogEntryRow._when(entry.at, withDate),
      what: WorkLogEntryRow._what(entry),
      detail: WorkLogEntryRow._detail(entry, withTask),
      ...this.contextTag(withContext ? entry.contextId : null),
    };
  }

  contextTag(contextId) {
    const context = contextId ? this._contexts().get(contextId) : null;
    return HubWidgetTemplates.contextTagFields(context || null);
  }


  static _what(entry) {
    return entry.kind === 'SessionNote' ? `Note: ${entry.summary}` : entry.summary;
  }

  static _detail(entry, withTask) {
    const detail = WorkLogEntryRow._kindDetail(entry);
    const task = withTask ? WorkLogEntryRow._taskLine(entry, detail) : '';
    return [detail.replace(/[.\s]+$/, ''), task].filter(Boolean).join('. ');
  }

  static _kindDetail(entry) {
    const refs = entry.refs || {};
    switch (entry.kind) {
      case 'SessionEnded':
      case 'SessionSkipped': return refs.note ? `Note: ${refs.note}` : '';
      case 'Interrupt': return refs.why ? `Why: ${refs.why}` : '';
      case 'ReplySent': return refs.text || '';
      case 'Delegated': return refs.checkBackAt ? `Check back ${WorkLogEntryRow._moment(refs.checkBackAt)}` : '';
      case 'DelegationAnswered': return refs.replyText ? `They said: ${refs.replyText}` : '';
      case 'TaskParked': return refs.resurfaceAt ? `Comes back ${WorkLogEntryRow._moment(refs.resurfaceAt)}` : '';
      case 'DigestDelivered': return (refs.titles || []).join(', ');
      default: return '';
    }
  }

  static _taskLine(entry, detail) {
    const title = (entry.refs || {}).taskTitle;
    if (!title || String(entry.summary || '').includes(title) || detail.includes(title.replace(/[.\s]+$/, ''))) return '';
    return `Task: ${title}`;
  }

  static _when(iso, withDate) {
    return withDate ? `${WidgetDom.formatDate(iso)} ${WidgetDom.formatTime(iso)}` : WidgetDom.formatTime(iso);
  }

  static _moment(iso) {
    const day = WidgetDom.dayKey(iso);
    const time = WidgetDom.formatTime(iso);
    return day === WidgetDom.dayKey(null) ? `at ${time}` : `${WidgetDom.dayLabel(day)} at ${time}`;
  }
}
