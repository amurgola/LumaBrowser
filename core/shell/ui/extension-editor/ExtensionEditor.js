import CompletionProvider from './completions/CompletionProvider.js';
import EditorBridge from './EditorBridge.js';
import EditorFiles from './EditorFiles.js';
import EditorMonaco from './EditorMonaco.js';
import EditorStart from './EditorStart.js';
import EditorStatus from './EditorStatus.js';
import FileTree from './FileTree.js';
import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import Dialogs from '../../../llm-server/ui/js/dialogs/Dialogs.js';
import MainFileDetector from '../../../llm-server/ui/js/code/start/MainFileDetector.js';

export default class ExtensionEditor {
  static EXPECTED_FILES = ['manifest.js'];

  constructor(win, doc, parts = {}) {
    this._win = win;
    this._doc = doc;
    const params = new URLSearchParams(win.location.search);
    this._extensionDir = params.get('dir') || '';
    this._extensionId = params.get('id') || 'unknown';
    this._bridge = parts.bridge || EditorBridge.fromWindow(win);
    this._loadMonaco = parts.loadMonaco || (() => EditorMonaco.load(win));
    this._toolbar = this._mountToolbar(doc.querySelector('.editor-toolbar'));
    this._status = new EditorStatus(this._toolbar);
    this._tree = new FileTree(doc.getElementById('fileTree'));
    this._start = new EditorStart(doc.getElementById('editorStart'), () => this.newFile());
    this._files = null;
  }

  async start() {
    this._toolbar.set({ extensionName: this._extensionId }).flush();
    this._wireShortcut();
    const monaco = await this._loadMonaco();
    this._createEditor(monaco);
    await Promise.all([this.loadFileTree(), this.loadAutocomplete(monaco)]);
  }

  async loadFileTree() {
    try {
      const files = await this._listFiles();
      const main = await MainFileDetector.find(this._folderAccess(files), { expected: ExtensionEditor.EXPECTED_FILES });
      if (!main || !(await this.openFile(main))) this._start.show(files.length > 0);
    } catch (e) {
      console.error('Failed to load file tree:', e);
      this._status.error('Error loading files');
    }
  }

  async openFile(fileName) {
    try {
      await this._files.open(fileName);
      this._start.hide();
      this._tree.markActive(fileName);
      this._status.show(fileName);
      return true;
    } catch (e) {
      console.error('Failed to open file:', e);
      this._status.error('Error opening file');
      return false;
    }
  }

  async newFile() {
    const name = String((await Dialogs.prompt('New file name', '')) || '').trim();
    if (!name) return;
    try {
      if (!(await this._bridge.listFiles()).includes(name)) await this._bridge.writeFile(name, '');
      await this._listFiles();
      await this.openFile(name);
    } catch (e) {
      console.error('Failed to create file:', e);
      this._status.error((e && e.message) || 'Could not create the file');
    }
  }

  async loadAutocomplete(monaco) {
    try {
      const data = await this._bridge.autocompleteData();
      if (data) {
        new CompletionProvider(monaco, { data, extensionId: this._extensionId, currentFile: () => this._files.currentFile }).register();
      }
      this._status.note('Autocomplete ready');
    } catch (e) {
      console.error('Failed to load autocomplete data:', e);
      this._status.note('Autocomplete unavailable');
    }
  }

  async save() {
    if (!this._files) return;
    try {
      const fileName = await this._files.saveCurrent();
      if (fileName) this._status.show(`${fileName} saved`);
    } catch (e) {
      this._win.alert('Save failed: ' + e.message);
      this._status.error('Save failed');
    }
  }

  async saveAll() {
    const saved = this._files ? await this._files.saveAll() : 0;
    this._status.show(`${saved} file(s) saved`);
  }

  async _listFiles() {
    const files = await this._bridge.listFiles();
    this._tree.render(files, (file) => this.openFile(file));
    return files;
  }

  _folderAccess(files) {
    return {
      list: (dir) => (dir ? [] : files.map((name) => ({ name, type: 'file' }))),
      read: (name) => this._bridge.readFile(name),
    };
  }

  _createEditor(monaco) {
    const editor = EditorMonaco.createEditor(monaco, this._doc.getElementById('editorContainer'), this._win);
    this._files = new EditorFiles({ monaco, editor, bridge: this._bridge, extensionDir: this._extensionDir });
  }

  _mountToolbar(host) {
    return new ResonantView({
      state: { extensionName: 'Extension', statusText: '', statusError: false },
      handlers: { save: () => this.save(), saveAll: () => this.saveAll() },
    }).mount(host);
  }

  _wireShortcut() {
    this._win.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        this.save();
      }
    });
  }
}
