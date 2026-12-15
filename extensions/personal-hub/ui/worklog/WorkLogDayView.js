import WidgetDom from '../widgets/WidgetDom.js';

export default class WorkLogDayView {
  static EMPTY_TODAY = 'Nothing recorded yet today.';

  constructor({ rows }) {
    this._rows = rows;
  }

  block(days) {
    return { key: 'days', kind: 'days', items: this._items(days) };
  }

  _items(days) {
    const items = [];
    const today = WidgetDom.dayKey(null);
    let emptyRun = [];
    const closeRun = () => {
      if (emptyRun.length) items.push({ key: `quiet:${emptyRun[0]}`, kind: 'quiet', text: WorkLogDayView.emptyRunLine(emptyRun) });
      emptyRun = [];
    };
    for (const { day, entries } of days) {
      if (!entries.length && day !== today) { emptyRun.push(day); continue; }
      closeRun();
      items.push({ key: `day:${day}`, kind: 'dayHead', text: WidgetDom.dayLabel(day) });
      if (!entries.length) items.push({ key: `empty:${day}`, kind: 'empty', text: WorkLogDayView.EMPTY_TODAY });
      for (const entry of entries) items.push(this._rows.row(entry));
    }
    closeRun();
    return items;
  }

  static emptyRunLine(run) {
    const newest = WorkLogDayView._dayWords(run[0]);
    if (run.length === 1) return newest === 'yesterday' ? 'Nothing recorded yesterday' : `Nothing recorded on ${newest}`;
    return `Nothing recorded from ${WorkLogDayView._dayWords(run[run.length - 1])} to ${newest}`;
  }

  static _dayWords(day) {
    const label = WidgetDom.dayLabel(day);
    return label === 'Yesterday' ? 'yesterday' : label;
  }
}
