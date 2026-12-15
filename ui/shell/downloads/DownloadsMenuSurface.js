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
    const canClear = list.some((d) => d.state !== 'progress');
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
      indeterminate: running && !d.total,
      barStyle: running ? `width:${DownloadText.percent(d)}%` : null,
      actions: DownloadsMenuSurface._actions(d),
    };
  }

  static _actions(d) {
    const action = (name, label, title) => ({ key: name, action: name, id: String(d.id), label, title, cls: '' });
    if (d.state === 'progress') return [action('cancel', 'Cancel', 'Cancel')];
    if (d.state !== 'done' || d.missing) return [];
    return [action('open', 'Open', 'Open'), action('folder', 'Folder', 'Show in folder')];
  }
}
