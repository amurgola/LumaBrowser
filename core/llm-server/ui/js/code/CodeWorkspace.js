import EditorTabs from './EditorTabs.js';
import FileTree from './FileTree.js';
import OpenFiles from './OpenFiles.js';
import StatusLine from './StatusLine.js';
import WorkspaceClient from './WorkspaceClient.js';
import WorkspacePath from './WorkspacePath.js';
import WriteSnapshots from './WriteSnapshots.js';
import DiffView from './DiffView.js';
import MonacoEditorHost from './MonacoEditorHost.js';
import CodeSuggestions from './CodeSuggestions.js';
import EditorStatus from './status/EditorStatus.js';
import StartText from './start/StartText.js';

export default class CodeWorkspace {
  constructor(root, layout, handlers, chatKeepsCacheOn = () => false) {
    this.root = root;
    this.layout = layout;
    this.folderRoot = '';
    this.label = '';
    this.client = new WorkspaceClient();
    this.status = new StatusLine(layout);
    this.tree = new FileTree({ layout, client: this.client, status: this.status, onRoot: (r) => { this.folderRoot = r; } });
    this.files = new OpenFiles();
    this.snapshots = new WriteSnapshots();
    this.suggestions = new CodeSuggestions(() => this.files.activePath, chatKeepsCacheOn);
    this.editorStatus = new EditorStatus(layout, this.files);
    this.fileShown = () => {};
    this.host = new MonacoEditorHost(layout.editorHost, { ...handlers, onCreated: (monaco, editor) => this._onEditorCreated(monaco, editor) });
    this.diff = new DiffView({ diffHost: layout.diffHost, showPane: (pane) => this.showPane(pane), getEditor: () => this.host.editor });
  }

  get editor() {
    return this.host.editor;
  }

  get monaco() {
    return this.host.monaco;
  }

  _onEditorCreated(monaco, editor) {
    this.suggestions.mount(monaco, editor);
    this.editorStatus.attach(monaco, editor);
  }

  isShowing() {
    return !!this.root && !this.root.hidden;
  }

  uriFor(path) {
    return this.monaco.Uri.file(WorkspacePath.normalizedRoot(this.folderRoot) + '/' + path);
  }

  setTitle(pathText) {
    this.layout.set({ titleLabel: this.label || 'Code', titlePath: pathText || '' });
  }

  showPane(pane) {
    this.layout.set({ shownPane: pane });
  }

  showStart() {
    const hasFiles = this.tree.hasEntries();
    const { title, text } = StartText.for(hasFiles);
    this.layout.set({ shownPane: 'start', startTitle: title, startText: text, startHasFiles: hasFiles });
  }

  renderTabs() {
    EditorTabs.render(this.layout, this.files);
  }

  renderTree() {
    this.tree.render(this.files.activePath);
    if (this.layout.state.shownPane === 'start') this.showStart();
  }

  updateButtons() {
    this._updateDiffButton();
    const dirty = this.files.dirtyCount();
    this.layout.set({ saveLabel: dirty > 1 ? `Save all (${dirty})` : 'Save', saveEnabled: dirty > 0 });
  }

  reset() {
    if (this.diff.active) this.hideDiff();
    this.snapshots.clear();
    this.files.clear();
    this.tree.clear();
    if (this.editor) this.editor.setModel(null);
    this.layout.set({ tabRows: [], tabsShown: false, shownPane: 'editor', imageSrc: '', imagePath: '', imageCaption: '' });
  }

  hideDiff() {
    this.diff.hide();
    this._updateDiffButton();
  }

  _updateDiffButton() {
    const path = this.files.activePath;
    const entry = this.files.activeText();
    const has = !!entry && this.snapshots.has(path) && this.snapshots.get(path) !== entry.model.getValue();
    this.layout.set({ diffEnabled: has || this.diff.active, diffActive: this.diff.active });
  }
}
