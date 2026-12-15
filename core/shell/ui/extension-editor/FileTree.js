import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';

export default class FileTree {
  static MARKUP = '<div res="files" res-use="fileItem" res-container></div>';

  static ROW = '<div class="file-item" res-style="item.active ? \'active\' : \'\'" res-attr="{ title: item.name }" '
    + 'res-prop="name" res-onclick="res.open"></div>';

  constructor(el) {
    this._onOpen = () => {};
    this._view = new ResonantView({
      markup: FileTree.MARKUP,
      templates: { fileItem: FileTree.ROW },
      state: { files: [] },
      handlers: { open: (row) => this._onOpen(row.name) },
    }).mount(el);
  }

  render(files, onOpen) {
    this._onOpen = onOpen;
    this._view.set({ files: files.map((name) => ({ key: name, name, active: false })) }).flush();
  }

  markActive(fileName) {
    for (const row of this._view.state.files) row.active = row.name === fileName;
    this._view.flush();
  }
}
