import TimeText from '../../ui-kit/ui/TimeText.js';

export default class WatcherListView {
  static rows(watchers) {
    return watchers.map((watcher) => WatcherListView._row(watcher));
  }

  static handlers(actions) {
    return {
      toggleWatcher: (watcher, event) => actions.onToggle(watcher.id, !!event.target.checked),
      deleteWatcher: (watcher) => actions.onDelete(watcher.id),
    };
  }

  static _row(watcher) {
    return {
      key: String(watcher.id),
      id: watcher.id,
      enabled: !!watcher.enabled,
      urlPattern: String(watcher.urlPattern || ''),
      note: watcher.note ? String(watcher.note) : '',
      methodText: watcher.method === '*' ? 'Any method' : String(watcher.method || ''),
      sendTo: String(watcher.sendTo || ''),
      sendToText: `to ${watcher.sendTo || ''}`,
      capturesText: WatcherListView._capturesText(watcher),
    };
  }

  static _capturesText(watcher) {
    if (!(watcher.triggerCount > 0)) return 'No captures yet';
    const plural = watcher.triggerCount !== 1 ? 's' : '';
    return `${watcher.triggerCount} capture${plural}, last ${TimeText.formatRelative(watcher.lastTriggered)}`;
  }
}
