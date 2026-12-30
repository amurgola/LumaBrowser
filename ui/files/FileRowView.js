import FileText from './FileText.js';

export default class FileRowView {
  static ICON = '<svg class="fx-kind" aria-hidden="true"><use res-attr="{ href: icon }"></use></svg>';

  static NAME = '<span class="fx-name"><span class="fx-name-text" res-prop="name"></span>'
    + '<span class="fx-where" res-prop="where" res-attr="{ hidden: !where }"></span></span>';

  static NAME_BOX = '<span class="fx-name"><input class="fx-rename" type="text" spellcheck="false" autocomplete="off" '
    + 'aria-label="New name" res-prop="draft" res-onkeydown="res.renameKey" res-onblur="res.renameDone"></span>';

  static CELLS = '<span class="fx-cell fx-modified" res-prop="modifiedText"></span>'
    + '<span class="fx-cell fx-size" res-prop="sizeText"></span>'
    + '<span class="fx-cell fx-kindtext" res-prop="kindText"></span>';

  static TEMPLATES = {
    fileRow: FileRowView._template(FileRowView.NAME, 'res-onclick="res.select" res-ondblclick="res.open" res-oncontextmenu="res.rowMenu"'),
    'fileRow:editing': FileRowView._template(FileRowView.NAME_BOX, ''),
  };

  static row(entry, { selected = false, editing = false, where = '', now = Date.now() } = {}) {
    return {
      key: entry.path,
      path: entry.path,
      name: entry.name,
      draft: entry.name,
      folder: entry.folder,
      shape: editing ? 'editing' : 'plain',
      rowClass: FileRowView.rowClass(entry, selected),
      icon: `#fx-kind-${entry.kind}`,
      where,
      modifiedText: FileText.modified(entry.modifiedMs, now),
      sizeText: FileText.size(entry),
      kindText: FileText.kind(entry),
    };
  }

  static rowClass(entry, selected) {
    return [selected ? 'is-selected' : '', entry.hidden ? 'is-hidden' : '', entry.folder ? 'is-folder' : ''].filter(Boolean).join(' ');
  }

  static _template(name, events) {
    return `<li class="fx-row" role="row" res-style="rowClass" res-attr="{ 'data-path': path, title: path }" ${events}>`
      + `${FileRowView.ICON}${name}${FileRowView.CELLS}</li>`;
  }
}
