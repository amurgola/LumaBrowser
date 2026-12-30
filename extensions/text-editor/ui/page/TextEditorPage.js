import TextEditor from '/llm-ui/js/editor/TextEditor.js';
import EditorClient from '/llm-ui/js/editor/EditorClient.js';
import ResonantView from '/llm-ui/js/resonant/ResonantView.js';
import PageApi from './PageApi.js';
import DocumentList from './DocumentList.js';
import ContextPanel from './ContextPanel.js';

export default class TextEditorPage {
  static DOCUMENT_KEY = 'luma.textEditor.document';
  static MODEL_KEY = 'luma.textEditor.model';
  static DRAFT_KEY = 'luma.textEditor.draft';
  static HISTORY_KEY = 'luma.textEditor.history';
  static MENTIONS_KEY = 'luma.textEditor.mentions';
  static SAVE_DELAY_MS = 600;
  static POLL_MS = 2500;
  static TOOLS = ['suggestion', 'rewrite', 'assist', 'compose'];
  static APP_DEFAULT_MODEL = { value: '', label: 'App default' };
  static KINDS = [{ id: 'story', label: 'Story' }, { id: 'cv', label: 'CV' }, { id: 'general', label: 'General' }];
  static STATUS_TEXT = {
    idle: '',
    suggesting: 'Thinking of a suggestion...',
    shown: 'Suggestion ready',
    failed: 'No suggestion',
    assisting: 'Rewriting the whole text...',
    assistFailed: 'Could not rewrite the text',
    writing: 'Writing from your @ prompt...',
    writeFailed: 'Could not write that',
    saveFailed: 'Not saved',
  };
  static ASSIST = {
    title: 'Rewrite the whole text',
    prompt: 'Rewrite the entire text in fresh wording: rephrase every sentence and vary the sentence structure so it '
      + 'reads more clearly and smoothly. Keep its meaning, facts and names, its language, voice, person and tense, its '
      + 'paragraphs and roughly its length, and correct any spelling, grammar, punctuation and capitalisation.',
  };

  constructor({ documentRef = document, storage = window.localStorage, api = new PageApi(), editorClient = EditorClient.shared(),
    Resonant = window.Resonant, confirm = (message) => window.confirm(message), now = () => Date.now(),
    pollMs = TextEditorPage.POLL_MS } = {}) {
    this._document = documentRef;
    this._storage = storage;
    this._api = api;
    this._editorClient = editorClient;
    this._Resonant = Resonant;
    this._confirm = confirm;
    this._now = now;
    this._pollMs = pollMs;
    this._editor = null;
    this._open = null;
    this._documents = [];
    this._models = [];
    this._saveTimer = null;
    this._unsaved = {};
    this._savedText = '';
    this._poll = null;
  }

  async start() {
    this._bindPage();
    await this._installDropdowns();
    this._buildSidePanels();
    await this._fillModelPicker();
    await this._openFirstDocument();
    this._poll = setInterval(() => this._panel.refresh(), this._pollMs);
  }

  stop() {
    clearInterval(this._poll);
    if (this._editor) this._editor.destroy();
  }

  async _installDropdowns() {
    try { (await TextEditorPage._loadSelectMenu()).default.install(this._document); } catch (_) {}
  }

  static _loadSelectMenu() {
    return import('/llm-ui/js/select/SelectMenu.js');
  }

  _bindPage() {
    this._view = new ResonantView({
      state: {
        ...DocumentList.STATE, ...ContextPanel.STATE,
        title: '', kind: '', kindOptions: [], model: '', modelOptions: [TextEditorPage.APP_DEFAULT_MODEL], contextState: '', statusText: '',
      },
      handlers: this._handlers(),
    }).mount(this._document.body);
  }

  _handlers() {
    return {
      openDocument: (row) => this._switchTo(row.id),
      removeDocument: (row, event) => { event.stopPropagation(); this._list.remove(row); },
      newDocument: () => this._createDocument(),
      rename: () => this._rename(this._view.state.title),
      titleKey: (item, event) => { if (event.key === 'Enter') { event.preventDefault(); this._editor.focus(); } },
      pickKind: () => this._chooseKind(this._view.state.kind),
      pickModel: () => this._chooseModel(this._view.state.model),
      toggleContext: () => this._panel.toggle(),
      editEntity: (row) => this._panel.edit(row),
      saveBiography: () => this._panel.saveEdit(this._view.state.bioText),
      biographyToModel: () => this._panel.saveEdit(''),
      cancelBiography: () => this._panel.closeEdit(),
    };
  }

  _buildSidePanels() {
    this._list = new DocumentList(this._view, {
      remove: (id) => this._removeDocument(id),
      confirm: this._confirm,
      now: this._now,
    });
    this._panel = new ContextPanel(this._view, this._document.querySelector('.te-bio-text'), {
      load: (id) => this._api.documentContext(id),
      saveBiography: (id, entityId, text) => this._api.saveBiography(id, entityId, text),
      onStatus: (text) => this._view.set({ contextState: text }).flush(),
    });
  }

  async _fillModelPicker() {
    try { this._models = (await this._editorClient.models()).models; } catch (error) { this._showStatus('failed', error.message); }
    const modelOptions = [TextEditorPage.APP_DEFAULT_MODEL, ...this._models.map((model) => ({ value: model.ref, label: model.label }))];
    this._view.set({ modelOptions }).flush();
  }

  async _openFirstDocument() {
    try {
      this._documents = await this._api.documents();
      if (!this._documents.length) await this._createDocument(this._oldDraft());
      else await this._switchTo(this._rememberedDocument());
    } catch (error) {
      this._showStatus('saveFailed', error.message);
    }
  }

  _rememberedDocument() {
    const remembered = this._storage.getItem(TextEditorPage.DOCUMENT_KEY);
    return this._documents.some((document) => document.id === remembered) ? remembered : this._documents[0].id;
  }

  _oldDraft() {
    const text = this._storage.getItem(TextEditorPage.DRAFT_KEY);
    if (!text) return { model: this._defaultModel() };
    const draft = { text, history: this._stored(TextEditorPage.HISTORY_KEY), mentions: this._stored(TextEditorPage.MENTIONS_KEY), model: this._defaultModel() };
    for (const key of [TextEditorPage.DRAFT_KEY, TextEditorPage.HISTORY_KEY, TextEditorPage.MENTIONS_KEY]) this._storage.removeItem(key);
    return draft;
  }

  async _createDocument(initial = { model: this._defaultModel() }) {
    await this._flush();
    const created = await this._api.createDocument(initial);
    await this._reloadList();
    await this._switchTo(created.id);
  }

  async _removeDocument(id) {
    if (this._open && this._open.id === id) { clearTimeout(this._saveTimer); this._unsaved = {}; }
    await this._api.removeDocument(id);
    await this._reloadList();
    if (this._open && this._open.id !== id) return;
    this._open = null;
    if (this._documents.length) await this._switchTo(this._documents[0].id);
    else await this._createDocument();
  }

  async _switchTo(id) {
    if (this._open && this._open.id === id) { this._editor.focus(); return; }
    await this._flush();
    const opened = await this._api.openDocument(id);
    this._open = opened;
    this._savedText = opened.text;
    this._storage.setItem(TextEditorPage.DOCUMENT_KEY, id);
    this._showDocumentHeader(opened);
    this._mountEditor(opened);
    this._list.show(this._documents, id);
    await this._panel.show(id);
    this._editor.focus();
  }

  _showDocumentHeader(opened) {
    const model = this._models.some((entry) => entry.ref === opened.model) ? opened.model : '';
    this._view.set({ title: opened.title, model });
    this._fillKinds(opened);
  }

  _fillKinds(opened) {
    const kindOptions = TextEditorPage.KINDS.map((kind) => ({ value: kind.id, label: kind.label + (kind.id === opened.kind && opened.kindSource === 'detected' ? ' (detected)' : '') }));
    if (!opened.kind) kindOptions.unshift({ value: '', label: 'Kind: not known yet' });
    this._view.set({ kindOptions, kind: opened.kind || '' }).flush();
  }

  _mountEditor(opened) {
    if (this._editor) this._editor.destroy();
    const surface = this._document.createElement('div');
    surface.className = 'te-editor-surface';
    this._element('te-editor').replaceChildren(surface);
    const save = (changes) => { if (this._open && this._open.id === opened.id) this._saveSoon(changes); };
    this._editor = new TextEditor(surface, {
      Resonant: this._Resonant,
      text: opened.text,
      history: opened.history,
      mentions: opened.mentions,
      placeholder: 'Start writing. Pause for a moment and a suggestion appears.',
      context: {
        contextType: 'text',
        model: opened.model || '',
        initiator: { kind: 'extension', id: 'text-editor', label: 'Text Editor page' },
        additionalContexts: [],
        prompt: '',
        tools: TextEditorPage.TOOLS,
        assist: TextEditorPage.ASSIST,
        documentId: opened.id,
      },
      client: this._editorClient,
      now: this._now,
      onChange: (text) => save({ text }),
      onHistory: (history) => save({ history }),
      onMentions: (mentions) => save({ mentions }),
      onStatus: (status, detail) => this._showStatus(status, detail),
    }).mount();
  }

  async _rename(title) {
    if (!this._open) return;
    try {
      await this._api.renameDocument(this._open.id, title);
      await this._reloadList();
      const renamed = (this._documents.find((document) => document.id === this._open.id) || {}).title || title;
      this._view.set({ title: renamed }).flush();
    } catch (error) { this._showStatus('saveFailed', error.message); }
  }

  async _chooseKind(kind) {
    if (!this._open || !kind) return;
    try {
      await this._api.chooseKind(this._open.id, kind);
      this._open = { ...this._open, kind, kindSource: 'chosen' };
      this._fillKinds(this._open);
      this._editor.updateContext({});
      await this._reloadList();
      await this._panel.refresh();
    } catch (error) { this._showStatus('saveFailed', error.message); }
  }

  _chooseModel(ref) {
    if (ref) this._storage.setItem(TextEditorPage.MODEL_KEY, ref); else this._storage.removeItem(TextEditorPage.MODEL_KEY);
    if (!this._open) return;
    this._open = { ...this._open, model: ref };
    this._editor.updateContext({ model: ref });
    this._saveSoon({ model: ref });
    this._editor.focus();
  }

  _defaultModel() {
    return this._storage.getItem(TextEditorPage.MODEL_KEY) || '';
  }

  _saveSoon(changes) {
    Object.assign(this._unsaved, changes);
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this._flush(), TextEditorPage.SAVE_DELAY_MS);
  }

  async _flush() {
    clearTimeout(this._saveTimer);
    const changes = this._unsaved;
    this._unsaved = {};
    if (!this._open) return;
    if (this._editor && this._editor.text !== this._savedText) changes.text = this._editor.text;
    else if (changes.text === this._savedText) delete changes.text;
    if (!Object.keys(changes).length) return;
    try {
      await this._api.saveDocument(this._open.id, changes);
      if (changes.text !== undefined) { this._savedText = changes.text; this._reloadList(); }
    } catch (error) {
      this._showStatus('saveFailed', error.message);
    }
  }

  async _reloadList() {
    this._documents = await this._api.documents();
    this._list.show(this._documents, this._open ? this._open.id : '');
  }

  _stored(key) {
    try { return JSON.parse(this._storage.getItem(key) || 'null'); } catch (_) { return null; }
  }

  _element(id) {
    return this._document.getElementById(id);
  }

  _showStatus(status, detail) {
    const label = TextEditorPage.STATUS_TEXT[status] || '';
    const failed = ['failed', 'assistFailed', 'writeFailed', 'saveFailed'].includes(status);
    this._view.set({ statusText: failed && detail ? `${label}: ${detail}` : label }).flush();
  }
}

if (typeof window !== 'undefined' && window.Resonant && document.getElementById('te-editor')) {
  new TextEditorPage().start();
}
