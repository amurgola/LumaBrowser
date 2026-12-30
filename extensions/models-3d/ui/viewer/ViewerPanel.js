import ResonantView from '/llm-ui/js/resonant/ResonantView.js';
import UiParts from '/llm-ui/js/templates/UiParts.js';

export default class ViewerPanel {
  static MODES = [
    { key: 'shaded', label: 'Shaded' },
    { key: 'clay', label: 'Clay' },
    { key: 'wireframe', label: 'Wireframe' },
    { key: 'normals', label: 'Normals' },
  ];

  static DEFAULT_HEIGHT_MM = 80;
  static EMPTY = 'Drop a 3D file here, or open one. GLB, glTF, STL, OBJ, 3MF, PLY and 3DS files are shown.';

  static MODE_BUTTON = '<button type="button" class="luma-btn luma-btn--sm" res-prop="label" '
    + 'res-style="item.selected ? \'primary\' : \'\'" res-attr="{ \'aria-pressed\': item.selected ? \'true\' : \'false\' }" '
    + 'res-onclick="res.pickMode"></button>';

  static TOGGLE_ROW = `<div class="m3-toggle">${UiParts.switch('on', { name: 'Grid', on: 'toggle' })}<span res-prop="label"></span></div>`;

  static SAVED_ROW = '<div class="m3-saved">'
    + '<button type="button" class="m3-saved-open" res-onclick="res.openSaved" res-style="item.current ? \'is-current\' : \'\'">'
    + '<span class="m3-saved-title" res-prop="title"></span><span class="m3-saved-meta" res-prop="meta"></span></button>'
    + UiParts.button({ label: 'Remove', on: 'removeSaved', tone: 'ghost', small: true })
    + '</div>';

  static MARKUP = '<section class="m3-card">'
    + '<header class="m3-head"><h1 class="m3-title" res="title"></h1>'
    +   UiParts.caret({ openExpr: 'detailsOpen', on: 'toggleDetails', name: 'Details' })
    + '</header>'
    + '<p class="m3-notice" role="status" res="notice" res-display="notice"></p>'
    + '<div class="m3-details" res-display="detailsOpen">'
    +   '<p class="m3-sub" res="subtitle" res-display="subtitle"></p>'
    +   '<div class="m3-facts" res="facts" res-use="keyValue" res-container></div>'
    +   '<div class="m3-modes" role="group" aria-label="How the model is drawn" res="modes" res-use="modeButton" res-container res-display="hasModel"></div>'
    +   '<div class="m3-row" res-display="hasModel">'
    +     '<div res="toggles" res-use="toggleRow" res-container></div>'
    +     UiParts.button({ label: 'Reset view', on: 'resetView', small: true })
    +   '</div>'
    +   '<div class="m3-row" res-display="fileUrl">'
    +     '<a class="luma-btn luma-btn--sm" res="fileLabel" res-attr="{ href: fileUrl, download: fileName }"></a>'
    +   '</div>'
    +   '<div class="m3-row" res-display="hasModel && needsHeight">'
    +     '<label class="m3-height">Print height <input type="number" min="1" max="2000" step="1" res="heightMm"> mm</label>'
    +     UiParts.button({ label: 'Download STL', on: 'downloadStl', small: true })
    +   '</div>'
    + '</div>'
    + '</section>'
    + '<section class="m3-card" res-display="!embedded">'
    +   '<label class="luma-btn luma-btn--sm m3-open">Open a file<input type="file" hidden res-attr="{ accept: accept }" res-onchange="res.pickFile"></label>'
    +   '<h2 class="m3-heading" res-display="hasSaved">Saved models</h2>'
    +   '<div class="m3-saved-list" res="saved" res-use="savedRow" res-container></div>'
    + '</section>';

  constructor({ actions, embedded = false, accept = '' }) {
    this._actions = actions;
    this._view = new ResonantView({
      markup: ViewerPanel.MARKUP,
      templates: { modeButton: ViewerPanel.MODE_BUTTON, toggleRow: ViewerPanel.TOGGLE_ROW, savedRow: ViewerPanel.SAVED_ROW },
      state: {
        title: '3D viewer', subtitle: '', notice: ViewerPanel.EMPTY, facts: [], hasModel: false,
        modes: ViewerPanel._modeRows('shaded'), toggles: [{ key: 'grid', label: 'Grid', on: true }],
        fileUrl: '', fileName: '', fileLabel: '', needsHeight: false, heightMm: ViewerPanel.DEFAULT_HEIGHT_MM,
        embedded, accept, saved: [], hasSaved: false, detailsOpen: !embedded,
      },
      handlers: {
        pickMode: (mode) => this._pickMode(mode.key),
        toggleDetails: () => this._view.set({ detailsOpen: !this._view.state.detailsOpen }),
        toggle: (toggle) => this._actions.grid(toggle.on),
        resetView: () => this._actions.resetView(),
        downloadStl: () => this._actions.downloadStl(this._heightMm()),
        pickFile: (item, event) => this._pickFile(event),
        openSaved: (row) => this._actions.openSaved(row.id),
        removeSaved: (row) => this._actions.removeSaved(row.id),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  say(notice) {
    this._view.set({ notice: String(notice || '') });
  }

  showModel(model) {
    this._view.set({
      title: model.title, subtitle: model.subtitle || '', notice: '', facts: model.facts, hasModel: true,
      fileUrl: model.fileUrl || '', fileName: model.fileName || '', fileLabel: model.fileLabel || '',
      needsHeight: !!model.needsHeight, modes: ViewerPanel._modeRows('shaded'),
    });
  }

  dropFile() {
    this._view.set({ fileUrl: '', fileName: '', fileLabel: '' });
  }

  showSaved(rows) {
    this._view.set({ saved: rows.map((row) => ({ key: row.id, ...row })), hasSaved: rows.length > 0 });
  }

  _pickMode(key) {
    this._view.set({ modes: ViewerPanel._modeRows(key) });
    this._actions.mode(key);
  }

  _pickFile(event) {
    const input = event && event.target;
    const file = input && input.files && input.files[0];
    if (file) this._actions.openFile(file);
    if (input) input.value = '';
  }

  _heightMm() {
    const height = Number(this._view.state.heightMm);
    return Number.isFinite(height) && height > 0 ? height : ViewerPanel.DEFAULT_HEIGHT_MM;
  }

  static _modeRows(selectedKey) {
    return ViewerPanel.MODES.map((mode) => ({ ...mode, selected: mode.key === selectedKey }));
  }
}
