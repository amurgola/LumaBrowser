import WorkLogHandoffs from './WorkLogHandoffs.js';
import WorkLogReading from './WorkLogReading.js';

export default class WorkLogTaskView {
  static NO_TASK = 'Not tied to a task';
  static UNNAMED_TASK = 'A task';
  static EMPTY = 'Nothing recorded in these days.';

  constructor({ rows }) {
    this._rows = rows;
  }

  block(days) {
    const groups = WorkLogTaskView._groups(days.flatMap((day) => day.entries));
    if (!groups.length) return { key: 'empty', kind: 'empty', text: WorkLogTaskView.EMPTY };
    return { key: 'groups:task', kind: 'groups', groups: groups.map((group) => this._group(group)) };
  }


  static _groups(entries) {
    const byTask = new Map();
    for (const entry of WorkLogReading.forDisplay([...entries])) {
      const key = entry.taskId || '';
      if (!byTask.has(key)) byTask.set(key, { taskId: entry.taskId || null, title: '', contextId: null, entries: [] });
      const group = byTask.get(key);
      group.entries.push(entry);
      group.title = (entry.refs && entry.refs.taskTitle) || group.title;
      group.contextId = entry.contextId || group.contextId;
    }
    const last = (group) => group.entries[group.entries.length - 1].at;
    const tasks = [...byTask.values()].filter((group) => group.taskId).sort((a, b) => String(last(b)).localeCompare(String(last(a))));
    return byTask.has('') ? [...tasks, byTask.get('')] : tasks;
  }

  _group(group) {
    const handoffs = WorkLogHandoffs.part(group.entries);
    return {
      key: `task:${group.taskId || 'none'}`,
      contextKey: null,
      taskKey: group.taskId || 'none',
      parts: [
        {
          key: 'head',
          kind: 'groupHead',
          title: group.taskId ? (group.title || WorkLogTaskView.UNNAMED_TASK) : WorkLogTaskView.NO_TASK,
          ...this._rows.contextTag(group.taskId ? group.contextId : null),
        },
        ...(handoffs ? [handoffs] : []),
        ...group.entries.map((entry) => this._rows.row(entry, { withDate: true, withTask: !group.taskId, withContext: !group.taskId || entry.contextId !== group.contextId })),
      ],
    };
  }
}
