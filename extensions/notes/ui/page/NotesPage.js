import BlockDocument from '/llm-ui/js/editor/blocks/BlockDocument.js';
import EditorClient from '/llm-ui/js/editor/EditorClient.js';
import ResonantView from '/llm-ui/js/resonant/ResonantView.js';
import PageApi from './PageApi.js';
import NoteTree from './NoteTree.js';
import SearchResults from './SearchResults.js';
import BacklinksPanel from './BacklinksPanel.js';
import Wikilinks from './Wikilinks.js';
import WikilinkFeature from './WikilinkFeature.js';
import NoteSoFarFeature from './NoteSoFarFeature.js';

export default class NotesPage {
  static OPEN_KEY = 'luma.notes.open';
  static SAVE_DELAY_MS = 600;
  static TOOLS = ['suggestion', 'rewrite'];
  static FEATURES = ['suggestion', 'selection'];
  static STATUS_TEXT = {
    idle: '',
    suggesting: 'Thinking of a suggestion...',
    shown: 'Suggestion ready',
    failed: 'No suggestion',
    saved: 'Saved',
    saveFailed: 'Not saved',
    failedAction: 'That did not work',
  };

  constructor({ documentRef = document, storage = window.localStorage, api = new PageApi(), editorClient = EditorClient.shared(),
    Resonant = window.Resonant, confirm = (message) => window.confirm(message), saveDelayMs = NotesPage.SAVE_DELAY_MS,
    searchDelayMs } = {}) {
    this._document = documentRef;
    this._storage = storage;
    this._api = api;
    this._editorClient = editorClient;
    this._Resonant = Resonant;
    this._confirm = confirm;
    this._saveDelayMs = saveDelayMs;
    this._searchDelayMs = searchDelayMs;
    this._open = null;
    this._savedText = '';
    this._saveTimer = null;
  }

  async start() {
    this._bindPage();
    this._buildPanels();
    this._mountNoteDocument();
    this._followLinks();
    await this._showVault();
    await this._reloadTree();
    await this._openFirstNote();
  }

  stop() {
    clearTimeout(this._saveTimer);
    this._search.stop();
    this._notes.destroy();
  }

  _bindPage() {
    this._view = new ResonantView({
      state: {
        ...NoteTree.STATE, ...SearchResults.STATE, ...BacklinksPanel.STATE,
        shown: '', title: '', folderFormOpen: false, folderName: '', statusText: '', vaultText: '',
      },
      handlers: this._handlers(),
    }).mount(this._document.body);
  }

  _handlers() {
    const open = (row) => this._openNote(row.path);
    return {
      pickRow: (row) => this._tree.pick(row),
      openResult: open,
      openBacklink: open,
      searchKey: (item, event) => { if (event.key === 'Escape') this._search.clear(); },
      rename: () => this._rename(this._view.state.title),
      titleKey: (item, event) => { if (event.key === 'Enter') { event.preventDefault(); this._notes.focus(); } },
      deleteNote: () => this._removeOpenNote(),
      newNote: () => this._createNote(),
      newFolder: () => this._askFolderName(),
      submitFolder: (item, event) => { event.preventDefault(); this._createFolder(); },
      folderKey: (item, event) => { if (event.key === 'Escape') this._closeFolderForm(); },
    };
  }

  _buildPanels() {
    this._tree = new NoteTree(this._view, { open: (path) => this._openNote(path) });
    this._search = new SearchResults(this._view, { search: (query) => this._api.search(query), delayMs: this._searchDelayMs });
    this._backlinks = new BacklinksPanel(this._view);
  }

  _mountNoteDocument() {
    this._notes = new BlockDocument(this._element('nt-doc'), {
      text: '',
      placeholder: 'Start writing. [[ links another note.',
      onChange: () => this._saveSoon(),
      decorate: (html) => Wikilinks.render(html, (key) => this._tree.has(key)),
      editor: {
        Resonant: this._Resonant,
        client: this._editorClient,
        context: {
          contextType: 'text',
          model: '',
          initiator: { kind: 'extension', id: 'notes', label: 'Notes page' },
          additionalContexts: [],
          prompt: '',
          tools: NotesPage.TOOLS,
        },
        onStatus: (status, detail) => this._showStatus(status, detail),
      },
      features: ({ textBefore }) => [
        ...NotesPage.FEATURES,
        new WikilinkFeature({ search: (query) => this._api.search(query, { titlesOnly: true }) }),
        new NoteSoFarFeature({ title: () => (this._open ? this._open.title : ''), textBefore }),
      ],
    }).mount();
  }

  _followLinks() {
    this._element('nt-doc').addEventListener('click', (event) => {
      const link = event.target.closest('.nt-link');
      if (link) this._followLink(link.dataset.note);
    });
  }

  async _showVault() {
    try { this._view.set({ vaultText: `Vault: ${(await this._api.vault()).folder}` }).flush(); } catch (error) { this._showStatus('failedAction', error.message); }
  }

  async _reloadTree() {
    try { this._tree.show(await this._api.tree(), this._open ? this._open.path : ''); } catch (error) { this._showStatus('failedAction', error.message); }
  }

  async _openFirstNote() {
    const remembered = this._storage.getItem(NotesPage.OPEN_KEY);
    const path = remembered && this._tree.hasNote(remembered) ? remembered : this._tree.firstNote();
    if (path) await this._openNote(path); else this._showEmpty(true);
  }

  async _openNote(path) {
    await this._flush();
    try {
      const note = await this._api.read(path);
      this._open = { path: note.path, title: note.title };
      this._savedText = note.text;
      this._storage.setItem(NotesPage.OPEN_KEY, note.path);
      this._view.set({ title: note.title }).flush();
      this._notes.text = note.text;
      this._showEmpty(false);
      this._tree.mark(note.path);
      await this._loadBacklinks();
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
  }

  async _loadBacklinks() {
    if (!this._open) { this._backlinks.show([]); return; }
    try { this._backlinks.show(await this._api.backlinks(this._open.path)); } catch (error) { this._showStatus('failedAction', error.message); }
  }

  async _createNote() {
    await this._flush();
    try {
      const created = await this._api.create({ folder: this._tree.folder() });
      await this._reloadTree();
      await this._openNote(created.path);
      const title = this._element('nt-title');
      title.focus();
      title.select();
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
  }

  _askFolderName() {
    this._view.set({ folderFormOpen: true, folderName: '' }).flush();
    this._element('nt-folder-name').focus();
  }

  _closeFolderForm() {
    this._view.set({ folderFormOpen: false }).flush();
  }

  async _createFolder() {
    const name = this._view.state.folderName;
    try {
      await this._api.createFolder({ parent: this._tree.folder(), name });
      this._closeFolderForm();
      await this._reloadTree();
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
  }

  async _rename(title) {
    if (!this._open || title.trim() === this._open.title) return;
    await this._flush();
    try {
      const renamed = await this._api.rename(this._open.path, title);
      this._open = { path: renamed.path, title: renamed.title };
      this._storage.setItem(NotesPage.OPEN_KEY, renamed.path);
      if (renamed.updated.includes(renamed.path)) await this._reloadText();
      await this._reloadTree();
      await this._loadBacklinks();
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
    this._view.set({ title: this._open.title }).flush();
  }

  async _reloadText() {
    const note = await this._api.read(this._open.path);
    this._savedText = note.text;
    this._notes.text = note.text;
  }

  async _removeOpenNote() {
    if (!this._open || !this._confirm(`Delete "${this._open.title}"? It goes to the .trash folder in the vault.`)) return;
    clearTimeout(this._saveTimer);
    try {
      await this._api.remove(this._open.path);
      this._open = null;
      this._storage.removeItem(NotesPage.OPEN_KEY);
      await this._reloadTree();
      await this._openFirstNote();
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
  }

  async _followLink(target) {
    await this._flush();
    try {
      const linked = await this._api.openLink(target);
      if (linked.created) await this._reloadTree();
      await this._openNote(linked.path);
    } catch (error) {
      this._showStatus('failedAction', error.message);
    }
  }

  _showEmpty(empty) {
    this._view.set({ shown: empty ? 'empty' : 'note' }).flush();
    if (empty) this._backlinks.show([]);
  }

  _saveSoon() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this._flush(), this._saveDelayMs);
  }

  async _flush() {
    clearTimeout(this._saveTimer);
    if (!this._open) return;
    const { path } = this._open;
    const text = this._notes.text;
    if (text === this._savedText) return;
    try {
      await this._api.save(path, text);
      if (this._open && this._open.path === path) this._savedText = text;
      this._showStatus('saved');
    } catch (error) {
      this._showStatus('saveFailed', error.message);
    }
  }

  _element(id) {
    return this._document.getElementById(id);
  }

  _showStatus(status, detail) {
    const label = NotesPage.STATUS_TEXT[status] || '';
    const failed = ['failed', 'saveFailed', 'failedAction'].includes(status);
    this._view.set({ statusText: failed && detail ? `${label}: ${detail}` : label }).flush();
  }
}

if (typeof window !== 'undefined' && window.Resonant && document.getElementById('nt-doc')) {
  new NotesPage().start();
}
