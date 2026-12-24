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

  static TEXT_ACTION = '<button type="button" class="dl-button" res-onclick="res.act" res-attr="{ \'data-action\': id }">'
    + '<span res-prop="label"></span></button>';

  static BUTTONS = {
    copy: { id: 'copy', kind: 'icon', label: 'Copy download link', icon: '#dl-act-link' },
    pause: { id: 'pause', kind: 'text', label: 'Pause' },
    resume: { id: 'resume', kind: 'text', label: 'Resume' },
    cancel: { id: 'cancel', kind: 'text', label: 'Cancel' },
    show: { id: 'folder', kind: 'icon', label: 'Show in folder', icon: '#dl-act-folder' },
    remove: { id: 'remove', kind: 'icon', label: 'Remove from list', icon: '#dl-act-remove' },
  };

  static RETRY = 'Try again';

  static TEMPLATES = {
    downloadRow: DownloadRowView._rowTemplate(DownloadRowView.PLAIN_NAME, ''),
    'downloadRow:openable': DownloadRowView._rowTemplate(DownloadRowView.OPEN_NAME, ''),
    'downloadRow:progress': DownloadRowView._rowTemplate(DownloadRowView.PLAIN_NAME, DownloadRowView.BAR),
    downloadAction: DownloadRowView.ICON_ACTION,
    'downloadAction:text': DownloadRowView.TEXT_ACTION,
  };

  static row(d) {
    const id = String(d.id);
    return {
      key: id,
      id,
      shape: DownloadRowView._shape(d),
      stateClass: `is-${d.state}${d.missing ? ' is-missing' : ''}`,
      kindIcon: `#dl-kind-${d.kind === 'model' ? 'model' : FileKind.of(DownloadText.name(d))}`,
      name: DownloadText.name(d),
      path: d.savePath || d.url || '',
      status: DownloadText.pageStatus(d),
      source: DownloadText.source(d),
      sized: d.state === 'paused' || DownloadText.measured(d),
      fillStyle: d.state === 'paused' || DownloadText.measured(d) ? `width: ${DownloadText.percent(d)}%;` : null,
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
    if (d.state === 'progress' || d.state === 'paused') return 'progress';
    return (d.actions || []).includes('open') ? 'openable' : 'plain';
  }

  static _actions(d, downloadId) {
    const offered = d.actions || [];
    return Object.keys(DownloadRowView.BUTTONS).filter((name) => offered.includes(name)).map((name) => {
      const button = DownloadRowView.BUTTONS[name];
      const label = name === 'resume' && d.state === 'failed' ? DownloadRowView.RETRY : button.label;
      return { key: button.id, id: button.id, kind: button.kind, label, icon: button.icon || '', downloadId };
    });
  }
}
