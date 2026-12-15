import HubWidgetTemplates from '../widgets/HubWidgetTemplates.js';
import WidgetDom from '../widgets/WidgetDom.js';
import WorkLogHandoffs from './WorkLogHandoffs.js';

export default class WorkLogContextView {
  static NO_CONTEXT = 'No context';
  static EMPTY = 'Nothing recorded in these days.';

  constructor({ rows, contexts }) {
    this._rows = rows;
    this._contexts = contexts;
  }

  block(days) {
    const groups = this._groups(days);
    if (!groups.length) return { key: 'empty', kind: 'empty', text: WorkLogContextView.EMPTY };
    return { key: 'groups:context', kind: 'groups', groups: groups.map((group) => this._group(group)) };
  }


  _groups(days) {
    const known = [...this._contexts().keys()];
    const byContext = new Map();
    for (const { day, entries } of days) {
      for (const entry of entries) {
        const key = entry.contextId && known.includes(entry.contextId) ? entry.contextId : '';
        if (!byContext.has(key)) byContext.set(key, new Map());
        const perDay = byContext.get(key);
        if (!perDay.has(day)) perDay.set(day, []);
        perDay.get(day).push(entry);
      }
    }
    return [...known, ''].filter((key) => byContext.has(key))
      .map((key) => ({ contextId: key || null, days: [...byContext.get(key)].map(([day, entries]) => ({ day, entries })) }));
  }

  _group(group) {
    const context = group.contextId ? this._contexts().get(group.contextId) : null;
    const entries = group.days.flatMap((day) => day.entries);
    const handoffs = WorkLogHandoffs.part(entries);
    return {
      key: `context:${group.contextId || 'none'}`,
      contextKey: group.contextId || 'none',
      taskKey: null,
      parts: [
        context
          ? { key: 'head', kind: 'contextHead', title: context.name, color: context.color || 'var(--hub-muted)' }
          : { key: 'head', kind: 'groupHead', title: WorkLogContextView.NO_CONTEXT, ...HubWidgetTemplates.contextTagFields(null) },
        ...(handoffs ? [handoffs] : []),
        ...group.days.flatMap(({ day, entries: dayEntries }) => [
          { key: `day:${day}`, kind: 'day', text: WidgetDom.dayLabel(day) },
          ...dayEntries.map((entry) => this._rows.row(entry, { withContext: false })),
        ]),
      ],
    };
  }
}
