import DownloadText from '../../downloads/DownloadText.js';
import MenuSurface from '../overlay/MenuSurface.js';

export default class DownloadsMenuSurface {
  static RECENT = 6;

  static SHOW_ALL = { action: 'all', label: 'Show all downloads', hint: 'Ctrl+J', title: 'Open the downloads page' };

  static shown(list) {
    const sorted = [...list].sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
    return sorted.filter((d, index) => index < DownloadsMenuSurface.RECENT || d.state === 'progress');
  }

  static build(list) {
    if (!list.length) return { kind: 'menu', key: 'downloads-empty', rows: [{ kind: 'note', key: 'none', label: 'No downloads yet' }] };
    const rows = [DownloadsMenuSurface._title(list)]
      .concat(DownloadsMenuSurface.shown(list).map((d) => DownloadsMenuSurface._row(d)))
      .concat([{ kind: 'sep', key: 'sep' }, MenuSurface.row(DownloadsMenuSurface.SHOW_ALL, null, 'end')]);
    return { kind: 'downloads', key: 'downloads', rows };
  }

  static _title(list) {
    const canClear = list.some((d) => ['done', 'failed', 'cancelled'].includes(d.state));
    const clear = { key: 'clear', action: 'clear', id: null, label: 'Clear', title: 'Remove finished downloads from the list', cls: 'bd-dl-clear' };
    return { kind: 'dlTitle', key: 'title', actions: canClear ? [clear] : [] };
  }

  static _row(d) {
    const running = d.state === 'progress';
    return {
      kind: 'download',
      key: `dl-${d.id}`,
      state: String(d.state || ''),
      name: d.filename || 'Download',
      path: d.savePath || d.url || '',
      status: DownloadText.status(d),
      running,
      indeterminate: running && !DownloadText.measured(d),
      barStyle: running ? `width:${DownloadText.percent(d)}%` : null,
      actions: DownloadsMenuSurface._actions(d),
    };
  }

  static BUTTONS = { cancel: ['cancel', 'Cancel', 'Cancel'], open: ['open', 'Open', 'Open'], show: ['folder', 'Folder', 'Show in folder'] };

  static _actions(d) {
    const offered = d.actions || [];
    return Object.keys(DownloadsMenuSurface.BUTTONS).filter((name) => offered.includes(name)).map((name) => {
      const [action, label, title] = DownloadsMenuSurface.BUTTONS[name];
      return { key: action, action, id: String(d.id), label, title, cls: '' };
    });
  }
}
