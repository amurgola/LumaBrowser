import LazyFeature from './LazyFeature.js';
import EditorContext from './EditorContext.js';

export default class CodeTools {
  static ERROR_CONTEXT_LINES = 8;

  static LOADERS = {
    quickOpen: () => import('./quickopen/QuickOpen.js'),
    search: () => import('./search/SearchView.js'),
    panel: () => import('./panel/BottomPanel.js'),
    preview: () => import('./preview/PreviewSession.js'),
  };

  constructor(workspace, pane, { sendToChat, previewApi, loaders = CodeTools.LOADERS }) {
    this._ws = workspace;
    this._pane = pane;
    this._sendToChat = sendToChat;
    this._previewApi = previewApi;
    const layout = workspace.layout;
    this._quick = new LazyFeature(loaders.quickOpen, (QuickOpen) => new QuickOpen(layout.quickHost, this._quickOptions()));
    this._search = new LazyFeature(loaders.search, (SearchView) => new SearchView(layout.searchHost, this._searchOptions()));
    this._panel = new LazyFeature(loaders.panel, (BottomPanel) => new BottomPanel(layout.panelHost, this._panelOptions()));
    this._preview = new LazyFeature(loaders.preview, (PreviewSession) => new PreviewSession(layout.previewHost, this._previewOptions()));
    workspace.editorStatus.onProblems = (rows) => { if (this._panel.loaded) this._panel.loaded.setProblems(rows); };
  }

  async openQuickOpen() {
    (await this._quick.get()).open();
  }

  async showSearch(seed) {
    const search = await this._search.get();
    this._ws.layout.set({ sideView: 'search' });
    search.focus(seed);
    if (seed) search.run();
  }

  toggleSearch() {
    if (this._ws.layout.state.sideView !== 'search') return this.showSearch();
    this._ws.layout.set({ sideView: 'files' });
    return Promise.resolve();
  }

  async togglePanel(tab) {
    const layout = this._ws.layout;
    const panel = await this._panel.get();
    if (layout.state.panelOpen && panel.tab === tab) { this._setPanelOpen(false); return; }
    panel.show(tab);
    panel.setProblems(this._ws.editorStatus.problems);
    this._showConsole();
    this._setPanelOpen(true);
  }

  async togglePreview() {
    if (!this._previewApi()) { this._ws.status.show('The preview needs the desktop app.', 'error'); return; }
    const preview = await this._preview.get();
    if (preview.isOpen) preview.close();
    else await preview.open();
  }

  fileChanged() {
    if (this._preview.loaded) this._preview.loaded.fileChanged();
  }

  fileShown() {
    if (this._preview.loaded) this._preview.loaded.remark();
  }

  folderChanged() {
    if (this._quick.loaded) this._quick.loaded.forget();
    if (this._search.loaded) this._search.loaded.forget();
    if (this._preview.loaded) this._preview.loaded.close();
    this._ws.layout.set({ sideView: 'files' });
  }

  _quickOptions() {
    const ws = this._ws;
    return {
      listFiles: () => ws.client.call('files', {}),
      recentPaths: () => ws.files.paths(),
      onPick: (path, line) => { this._coverPreview('quickopen', false); this._pane.open(path, { line }); },
      setShown: (on) => { this._coverPreview('quickopen', on); ws.layout.set({ quickShown: on }); },
      onClose: () => { if (ws.editor && ws.files.activeText()) ws.editor.focus(); },
    };
  }

  _searchOptions() {
    return {
      search: (query) => this._ws.client.call('search', { query }),
      onOpen: (path, line, column, length) => this._pane.open(path, { line, column, length }),
    };
  }

  _panelOptions() {
    return {
      onOpen: (path, line, column) => this._pane.open(path, { line, column }),
      onAsk: (entry) => this._askAbout(entry),
      onClear: () => { if (this._preview.loaded) this._preview.loaded.clearConsole(); },
      onClose: () => this._setPanelOpen(false),
    };
  }

  _previewOptions() {
    const layout = this._ws.layout;
    return {
      workspace: this._ws,
      preview: this._previewApi(),
      alsoObserve: [layout.editorHost],
      setOpen: (on) => layout.set({ previewOpen: on }),
      onConsole: () => this._showConsole(),
    };
  }

  _setPanelOpen(on) {
    this._ws.layout.set({ panelOpen: on });
    if (this._ws.editor) this._ws.editor.layout();
  }

  _coverPreview(reason, on) {
    if (this._preview.loaded) this._preview.loaded.setCovered(reason, on);
  }

  _showConsole() {
    const log = this._preview.loaded ? this._preview.loaded.log : null;
    const errors = log ? log.errorCount() : 0;
    this._ws.layout.set({ previewErrors: errors ? String(errors) : '' });
    if (this._panel.loaded) this._panel.loaded.setConsole(log ? log.rows() : [], errors);
  }

  async _askAbout(entry) {
    this._sendToChat({ kind: 'file', path: 'Preview console', text: entry.where ? `${entry.text}\n    at ${entry.where}` : entry.text }, !entry.path);
    if (!entry.path) return;
    const file = await EditorContext.fromPath(entry.path, this._ws.files, this._ws.client);
    if (file) this._sendToChat(CodeTools._around(file, entry.line), true);
  }

  static _around(file, line) {
    const lines = file.text.split('\n');
    const at = Math.min(Math.max(1, line || 1), lines.length);
    const startLine = Math.max(1, at - CodeTools.ERROR_CONTEXT_LINES);
    const endLine = Math.min(lines.length, at + CodeTools.ERROR_CONTEXT_LINES);
    return { kind: 'selection', path: file.path, startLine, endLine, text: lines.slice(startLine - 1, endLine).join('\n') };
  }
}
