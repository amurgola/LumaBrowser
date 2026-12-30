export default class FilesMenu {
  static SEPARATOR = (key) => ({ key, kind: 'sep', id: '', label: '', danger: false, disabled: false });

  static forEntry(entry) {
    const open = entry.folder
      ? [FilesMenu._item('open', 'Open'), FilesMenu._item('terminal', 'Open terminal here')]
      : [FilesMenu._item('open', 'Open'), FilesMenu._item('open-tab', 'Open in a browser tab'), FilesMenu._item('open-system', 'Open with the default program')];
    return [
      ...open,
      FilesMenu.SEPARATOR('sep-1'),
      FilesMenu._item('reveal', 'Show in the system file manager'),
      FilesMenu._item('copy-path', 'Copy path'),
      FilesMenu.SEPARATOR('sep-2'),
      FilesMenu._item('rename', 'Rename'),
      FilesMenu._item('trash', 'Move to trash', { danger: true }),
    ];
  }

  static forFolder({ showHidden }) {
    return [
      FilesMenu._item('new-folder', 'New folder'),
      FilesMenu._item('terminal-here', 'Open terminal here'),
      FilesMenu.SEPARATOR('sep-1'),
      FilesMenu._item('reveal-folder', 'Show in the system file manager'),
      FilesMenu._item('copy-folder-path', 'Copy path'),
      FilesMenu.SEPARATOR('sep-2'),
      FilesMenu._item('toggle-hidden', showHidden ? 'Hide hidden files' : 'Show hidden files'),
    ];
  }

  static _item(id, label, { danger = false } = {}) {
    return { key: id, kind: 'item', id, label, danger, disabled: false };
  }
}
