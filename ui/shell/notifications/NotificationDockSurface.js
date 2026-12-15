export default class NotificationDockSurface {
  static build(entries, { now = new Date(), maxHeight = null, activeIndex = -1 } = {}) {
    return {
      kind: 'dock',
      key: 'dock',
      cap: Number.isFinite(maxHeight) ? `max-height:${Math.round(maxHeight)}px` : null,
      head: NotificationDockSurface._head(entries.length > 0),
      rows: NotificationDockSurface._rows(entries, now, activeIndex),
    };
  }

  static _head(hasEntries) {
    const minimise = { key: 'minimise', action: 'notif-minimise' };
    return hasEntries ? [{ key: 'clear', action: 'notif-clear' }, minimise] : [minimise];
  }

  static _rows(entries, now, activeIndex) {
    const firstSeen = entries.findIndex((entry) => entry.seen);
    const rows = [];
    entries.forEach((entry, index) => {
      if (index === firstSeen && index > 0) rows.push({ kind: 'earlier', key: 'earlier' });
      rows.push(NotificationDockSurface._row(entry, index, now, activeIndex));
    });
    return rows;
  }

  static _row(entry, index, now, activeIndex) {
    const classes = [];
    if (entry.kind !== 'plain') classes.push(`is-${entry.kind}`);
    if (entry.seen) classes.push('is-seen');
    return {
      kind: 'entry',
      key: `entry-${entry.id}`,
      index,
      cls: classes.join(' '),
      active: index === activeIndex,
      message: entry.message,
      time: NotificationDockSurface.timeText(entry.time, now),
      actions: entry.action ? [{ key: 'run', action: 'notif-run', id: entry.id, label: entry.action.label }] : [],
    };
  }

  static timeText(time, now = new Date()) {
    const date = time instanceof Date ? time : new Date(time);
    const clock = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (date.toDateString() === now.toDateString()) return clock;
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${clock}`;
  }
}
