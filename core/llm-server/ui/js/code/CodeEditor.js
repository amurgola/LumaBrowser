import CodeEditorLayout from './CodeEditorLayout.js';
import CodeWorkspace from './CodeWorkspace.js';
import EditorPane from './EditorPane.js';
import FileSaver from './FileSaver.js';
import DiskSync from './DiskSync.js';
import FileEntryActions from './FileEntryActions.js';
import AgentWriteFollower from './AgentWriteFollower.js';
import EditorContext from './EditorContext.js';
import ChatDock from './ChatDock.js';
import WorkspacePath from './WorkspacePath.js';
import CodeTools from './CodeTools.js';
import MainFileDetector from './start/MainFileDetector.js';

export default class CodeEditor {
  constructor({ chatMode = null, toolLoaders, findMainFile = (folder) => MainFileDetector.find(folder) } = {}) {
    this._chatMode = chatMode;
    this._toolLoaders = toolLoaders;
    this._findMainFile = findMainFile;
    this._root = null;
    this._api = null;
    this._ws = null;
    this._conversationId = null;
    this._editorKeysKept = false;
  }

  setChatMode(chatMode) {
    this._chatMode = chatMode;
  }

  mount(rootEl, api) {
    this._root = rootEl;
    this._root.tabIndex = -1;
    this._api = api;
    this._build();
    this._ws.client.api = api;
  }

  async show(conversationId) {
    this._build();
    this._root.hidden = false;
    if (conversationId === this._conversationId) {
      this._sync.refresh(false);
      if (this._ws.editor) this._ws.editor.layout();
      return;
    }
    await this._openFolder(conversationId);
  }

  hide() {
    if (this._actions) this._actions.menu.close();
    if (this._root) this._root.hidden = true;
    this._keepEditorKeys(false);
  }

  hasUnsaved() {
    return !!this._ws && this._ws.files.hasUnsaved();
  }

  wantsChatDock() {
    return ChatDock.wanted();
  }

  isDocked() {
    return !!this._root && !this._root.hidden && document.body.classList.contains('code-split');
  }

  openPath(path, line) {
    const rel = this._ws ? WorkspacePath.relativeTo(this._ws.folderRoot, path) : null;
    if (!rel) { if (this._ws) this._ws.status.show('That file is outside this folder.', 'error'); return; }
    this._pane.open(rel, { line });
  }

  insertAtCaret(text) {
    if (this._pane) this._pane.insertAtCaret(text);
  }

  _build() {
    if (this._ws) return;
    const layout = new CodeEditorLayout(this._root, this._viewHandlers());
    this._ws = new CodeWorkspace(this._root, layout, this._editorHandlers(), (modelRef) => this._chatKeepsCacheOn(modelRef));
    this._pane = new EditorPane(this._ws);
    this._tools = new CodeTools(this._ws, this._pane, {
      sendToChat: (item, focus) => this._sendToChat(item, focus),
      previewApi: () => (this._api && this._api.codeSurface ? this._api.codeSurface.preview : null),
      loaders: this._toolLoaders,
    });
    this._ws.fileShown = () => this._tools.fileShown();
    this._saver = new FileSaver(this._ws, () => this._tools.fileChanged());
    this._sync = new DiskSync(this._ws);
    this._actions = new FileEntryActions(this._ws, this._pane, {
      sendToChat: (item, focus) => this._sendToChat(item, focus),
      contextFromPath: (path) => EditorContext.fromPath(path, this._ws.files, this._ws.client),
    });
    this._follower = new AgentWriteFollower(this._ws, this._pane, this._sync, (id) => !!this._conversationId && id === this._conversationId);
    this._wire(layout);
  }

  _editorHandlers() {
    return {
      onSave: () => this._saver.saveActive(),
      onAsk: () => this._sendToChat(this._editorContext(), true),
      onAddSelection: () => this._sendToChat(this._editorContext(), false),
      onQuickOpen: () => this._tools.openQuickOpen(),
      onFindInFiles: () => this._tools.showSearch(this._selectedWords()),
      onProblems: () => this._tools.togglePanel('problems'),
      onPreview: () => this._tools.togglePreview(),
      onCloseFile: () => this._closeActive(),
    };
  }

  _viewHandlers() {
    return {
      newFile: () => this._actions.create('file'),
      newDir: () => this._actions.create('dir'),
      refresh: () => this._sync.refresh(true),
      search: () => this._tools.toggleSearch(),
      quickOpen: () => this._tools.openQuickOpen(),
      preview: () => this._tools.togglePreview(),
      problems: () => this._tools.togglePanel('problems'),
      save: () => this._saver.saveActive(),
      diff: () => this._pane.toggleDiff(),
      chat: () => this._setDocked(!ChatDock.wanted()),
      treeClick: (row) => this._onTreeClick(row),
      rowMenu: (row, event) => { event.stopPropagation(); this._actions.openMenu(event, row); },
      treeMenu: (item, event) => this._actions.openMenu(event, null),
      tabClick: (tab) => this._pane.activate(tab.path),
      tabClose: (tab, event) => { event.stopPropagation(); this._pane.close(tab.path); },
      menuPick: (entry) => this._actions.menu.pick(entry),
    };
  }

  _wire(layout) {
    layout.set(ChatDock.buttonState());
    window.addEventListener('luma-chat-tool', (e) => this._onAgentTool(e && e.detail));
    ChatDock.buildGrip(() => { if (this._ws.editor) this._ws.editor.layout(); });
    this._root.addEventListener('keydown', (e) => this._onKeydown(e));
    this._root.addEventListener('focusin', () => this._keepEditorKeys(true));
    this._root.addEventListener('focusout', (e) => { if (!this._root.contains(e.relatedTarget)) this._keepEditorKeys(false); });
    window.addEventListener('resize', () => { if (this._ws.editor && !this._root.hidden) this._ws.editor.layout(); });
  }

  _onKeydown(e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const key = String(e.key || '').toLowerCase();
    if (key === 's') {
      e.preventDefault();
      if (e.shiftKey) this._saver.saveAll();
      else this._saver.saveActive();
      return;
    }
    const command = this._surfaceCommand(key, e.shiftKey);
    if (!command || this._ws.layout.editorHost.contains(e.target)) return;
    e.preventDefault();
    command();
  }

  _surfaceCommand(key, shift) {
    const handlers = this._editorHandlers();
    if (key === 'p' && !shift) return handlers.onQuickOpen;
    if (key === 'f' && shift) return handlers.onFindInFiles;
    if (key === 'm' && shift) return handlers.onProblems;
    if (key === 'w' && !shift) return handlers.onCloseFile;
    return null;
  }

  _keepEditorKeys(on) {
    const surface = this._api && this._api.codeSurface;
    if (!surface || on === this._editorKeysKept) return;
    this._editorKeysKept = on;
    surface.setEditorKeys(on);
  }

  async _onAgentTool(detail) {
    if (await this._follower.onTool(detail)) this._tools.fileChanged();
  }

  _closeActive() {
    const path = this._ws.files.activePath;
    if (path) this._pane.close(path);
  }

  _selectedWords() {
    const editor = this._ws.editor;
    const selection = editor && this._ws.files.activeText() ? editor.getSelection() : null;
    if (!selection || selection.isEmpty() || selection.startLineNumber !== selection.endLineNumber) return '';
    return editor.getModel().getValueInRange(selection);
  }

  _onTreeClick(row) {
    if (row.type === 'dir') this._ws.tree.toggle(row.path, this._ws.files.activePath);
    else this._pane.open(row.path);
  }

  _setDocked(on) {
    ChatDock.setWanted(on);
    this._ws.layout.set(ChatDock.buttonState());
  }

  async _openFolder(conversationId) {
    const ws = this._ws;
    ws.reset();
    this._tools.folderChanged();
    this._conversationId = conversationId;
    ws.client.conversationId = conversationId;
    ws.folderRoot = '';
    ws.label = '';
    ws.tree.showMessage('Loading…');
    const info = await ws.client.call('info', {});
    if (!info || !info.success) {
      ws.tree.showMessage('');
      ws.status.show((info && info.error) || 'This conversation has no code folder.', 'error');
      return;
    }
    ws.folderRoot = info.root;
    ws.label = info.label || 'Code';
    ws.setTitle(ws.folderRoot);
    try { await ws.host.ensure(); } catch (err) { ws.status.show('Could not load the editor: ' + err.message, 'error'); }
    const top = await ws.tree.listDir('');
    ws.renderTree();
    ws.updateButtons();
    await this._openStartFile(conversationId, top);
  }

  async _openStartFile(conversationId, top) {
    const ws = this._ws;
    let path = null;
    try { path = await this._findMainFile(this._folderAccess(top)); } catch (_) { path = null; }
    if (conversationId !== this._conversationId || ws.files.activePath) return;
    if (path) {
      await ws.tree.reveal(WorkspacePath.parentOf(path));
      await this._pane.open(path);
    }
    if (!ws.files.activePath) ws.showStart();
  }

  _folderAccess(top) {
    const client = this._ws.client;
    return {
      list: async (dir) => {
        if (!dir) return top;
        const listed = await client.call('list', { dir });
        return listed && listed.success ? listed.entries || [] : [];
      },
      read: async (path) => {
        const file = await client.call('read', { path });
        return file && file.success && !file.image ? String(file.content || '') : null;
      },
    };
  }

  _editorContext() {
    const ws = this._ws;
    return EditorContext.fromEditor(ws.editor, ws.files.activePath, ws.files.active());
  }

  _chatKeepsCacheOn(modelRef) {
    const chat = this._chatMode;
    return !!(chat && chat.keepsPromptCacheOn && chat.keepsPromptCacheOn(modelRef));
  }

  _sendToChat(item, focus) {
    const chat = this._chatMode;
    if (!item || !chat || !chat.addContext) { this._ws.status.show('Nothing to add to the chat here.', 'error'); return; }
    if (!ChatDock.wanted()) this._setDocked(true);
    chat.addContext(item, !!focus);
    if (!focus) this._ws.status.show('Added to the chat.', 'ok');
  }
}
