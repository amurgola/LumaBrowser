const TITLES = {
  suggestion: 'Accepted a suggestion',
  rewrite: 'Rewrite this',
  assist: 'The star',
  restore: 'Restored an earlier version',
  restoreArea: 'Restored an earlier passage',
  replace: 'Text replaced',
  mention: 'Mentioned',
  compose: 'Wrote from an @ prompt',
};
const INPUT_TITLES = { historyUndo: 'Undo', historyRedo: 'Redo', insertFromPaste: 'Pasted', insertFromDrop: 'Dropped text' };
const SNIPPET_CHARACTERS = 60;
const MINUTE_MS = 60000;
const JUST_NOW_MS = 45000;
const HOUR_MS = 60 * MINUTE_MS;

export default class HistoryLabels {
  static title(entry) {
    if (entry.source !== 'typing') return entry.label || TITLES[entry.source] || 'Changed';
    if (INPUT_TITLES[entry.inputType]) return INPUT_TITLES[entry.inputType];
    const removes = entry.hunks.some((hunk) => hunk.removed);
    const inserts = entry.hunks.some((hunk) => hunk.inserted);
    if (inserts && !removes) return 'Typed';
    if (removes && !inserts) return 'Deleted';
    return 'Edited';
  }

  static snippet(entry) {
    const first = entry.hunks[0] || { removed: '', inserted: '' };
    const more = Math.max(0, entry.hunks.length - 1);
    return { removed: HistoryLabels._short(first.removed), inserted: HistoryLabels._short(first.inserted), more };
  }

  static when(at, now = Date.now()) {
    const age = now - at;
    if (age < JUST_NOW_MS) return 'just now';
    if (age < HOUR_MS) return `${Math.max(1, Math.round(age / MINUTE_MS))} min ago`;
    const date = new Date(at);
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (date.toDateString() === new Date(now).toDateString()) return time;
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`;
  }

  static _short(text) {
    const flat = String(text).replace(/\s+/g, ' ').trim();
    return flat.length > SNIPPET_CHARACTERS ? `${flat.slice(0, SNIPPET_CHARACTERS - 3)}...` : flat;
  }
}
