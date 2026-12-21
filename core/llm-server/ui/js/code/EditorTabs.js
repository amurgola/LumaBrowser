import WorkspacePath from './WorkspacePath.js';

export default class EditorTabs {
  static render(layout, openFiles) {
    const rows = openFiles.entries().map(([path, file]) => EditorTabs._row(path, file, path === openFiles.activePath));
    layout.set({ tabRows: rows, tabsShown: rows.length > 0 });
    layout.revealActiveTab();
  }

  static _row(path, file, active) {
    return { key: path, path, name: WorkspacePath.baseName(path), active, dirty: !!file.dirty };
  }
}
