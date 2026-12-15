import DownloadText from './DownloadText.js';
import FileKind from './FileKind.js';

export default class DownloadRowView {
  static KIND_ICON = '<svg class="dl-kind" aria-hidden="true"><use res-attr="{ href: kindIcon }"></use></svg>';

  static PLAIN_NAME = '<span class="dl-name" res-prop="name" res-attr="{ title: path }"></span>';

  static OPEN_NAME = '<button type="button" class="dl-name" data-action="open" res-prop="name" res-attr="{ title: path }" '
    + 'res-onclick="res.open"></button>';

  static META = '<div class="dl-meta"><span class="dl-status" res-prop="status"></span>'
    + '<span class="dl-source" res-prop="source" res-attr="{ hidden: !source }"></span></div>';

  static BAR = '<div class="dl-bar" res-style="sized ? \'\' : \'is-indeterminate\'"><div class="dl-fill" res-attr="{ style: fillStyle }"></div></div>';

  static ACTIONS = '<div class="dl-actions" res-prop="actions" res-use="downloadAction" res-use-by="kind"></div>';

  static ICON_ACTION = '<button type="button" class="dl-act" res-onclick="res.act" '
    + 'res-attr="{ title: label, \'aria-label\': label, \'data-action\': id }">'
    + '<svg class="dl-act-icon" aria-hidden="true"><use res-attr="{ href: icon }"></use></svg></button>';

  static CANCEL_ACTION = '<button type="button" class="dl-button" data-action="cancel" res-onclick="res.act">Cancel</button>';

  static TEMPLATES = {
    downloadRow: DownloadRowView._rowTemplate(DownloadRowView.PLAIN_NAME, ''),
    'downloadRow:openable': DownloadRowView._rowTemplate(DownloadRowView.OPEN_NAME, ''),
    'downloadRow:progress': DownloadRowView._rowTemplate(DownloadRowView.PLAIN_NAME, DownloadRowView.BAR),
    downloadAction: DownloadRowView.ICON_ACTION,
    'downloadAction:cancel': DownloadRowView.CANCEL_ACTION,
  };

  static row(d) {
    const id = String(d.id);
    return {
      key: id,
      id,
      shape: DownloadRowView._shape(d),
      stateClass: `is-${d.state}${d.missing ? ' is-missing' : ''}`,
      kindIcon: `#dl-kind-${FileKind.of(DownloadText.name(d))}`,
      name: DownloadText.name(d),
      path: d.savePath || d.url || '',
      status: DownloadText.pageStatus(d),
      source: DownloadText.source(d),
      sized: !!d.total,
      fillStyle: d.total ? `width: ${DownloadText.percent(d)}%;` : null,
      actions: DownloadRowView._actions(d, id),
    };
  }

  static _rowTemplate(name, bar) {
    return '<li class="dl-row" res-style="stateClass" res-attr="{ \'data-id\': id }">'
      + DownloadRowView.KIND_ICON
      + `<div class="dl-main">${name}${DownloadRowView.META}${bar}</div>`
      + DownloadRowView.ACTIONS
      + '</li>';
  }

  static _shape(d) {
    if (d.state === 'progress') return 'progress';
    return d.state === 'done' && !d.missing ? 'openable' : 'plain';
  }

  static _actions(d, downloadId) {
    const action = (id, kind, label, icon) => ({ key: id, id, kind, label, icon, downloadId });
    const actions = [];
    if (d.url) actions.push(action('copy', 'icon', 'Copy download link', '#dl-act-link'));
    if (d.state === 'progress') return actions.concat(action('cancel', 'cancel', 'Cancel', ''));
    if (d.state === 'done' && !d.missing) actions.push(action('folder', 'icon', 'Show in folder', '#dl-act-folder'));
    actions.push(action('remove', 'icon', 'Remove from list', '#dl-act-remove'));
    return actions;
  }
}
