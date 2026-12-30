import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import CardHead from '../setup-ui/CardHead.js';

export default class KnowledgeDocumentsCard {
  static INTRO = '<p class="luma-muted">Reference material for your chats: PDFs, text, Markdown and HTML files, or '
    + 'text you paste. A chat with Tools on searches it when a question may be covered. It stays on this computer. '
    + 'Agents keep their own documents under Agents.</p>';

  static DROP = '<div class="kn-drop" res-style="dragging ? \'is-over\' : \'\'" res-ondragover="res.dragOver" '
    + 'res-ondragleave="res.dragLeave" res-ondrop="res.drop">'
    + '<span class="kn-drop-text">Drop files here, or</span>'
    + UiParts.button({ label: 'Add documents…', on: 'addFiles', attrs: 'disabled: busy' })
    + UiParts.button({ label: 'Add folder…', on: 'addFolder', attrs: 'disabled: busy', title: 'Every PDF, Markdown, text or HTML file in the folder and its subfolders' })
    + UiParts.button({ label: 'Paste text…', on: 'openPaste', attrs: 'disabled: busy' })
    + '</div>';

  static PASTE = '<form class="luma-form kn-paste" res-display="pasteOpen" res-onsubmit="res.addText">'
    + '<label class="luma-field"><span>Title <small>(optional)</small></span>'
    + '<input class="luma-field-input" name="title" type="text" res="pasteTitle" placeholder="House rules" /></label>'
    + '<label class="luma-field"><span>Text</span>'
    + '<textarea class="luma-field-textarea" name="text" rows="7" res="pasteText" placeholder="Type or paste the text to keep"></textarea></label>'
    + '<div class="luma-form-actions">'
    + UiParts.button({ label: 'Cancel', on: 'closePaste' })
    + '<button type="submit" class="luma-btn primary" res-attr="{ disabled: busy }">Add text</button>'
    + '</div></form>';

  static MARKUP = KnowledgeDocumentsCard.INTRO + KnowledgeDocumentsCard.DROP + KnowledgeDocumentsCard.PASTE
    + '<div class="kn-working" res-display="busy">' + UiParts.spinner() + '<span>Reading documents…</span></div>'
    + '<div class="kn-results" res="results" res-use="knResult" res-container></div>'
    + '<div class="luma-list kn-list" res="rows" res-use="knDocument" res-empty="knNoDocuments" res-container></div>';

  static RESULT = '<div class="kn-result" res-style="tone">'
    + '<span class="kn-result-name" res-prop="name"></span><span class="kn-result-text" res-prop="text"></span></div>';

  static DOCUMENT = '<div class="kn-row">'
    + '<span class="kn-row-main" res-prop="name" res-attr="{ title: name }"></span>'
    + '<span class="kn-row-meta" res-prop="metaText"></span>'
    + UiParts.button({ label: 'Remove', on: 'remove', tone: 'danger', small: true })
    + '</div>';

  static TEMPLATES = {
    knResult: KnowledgeDocumentsCard.RESULT,
    knDocument: KnowledgeDocumentsCard.DOCUMENT,
    knNoDocuments: UiParts.empty('No documents yet. Add PDFs or text files, or paste text, to give your chats reference knowledge.'),
  };

  constructor({ api, doc = document }) {
    this._api = api;
    this._doc = doc;
    this._head = new CardHead(doc, 'knowledgePill');
    this._view = null;
  }

  open() {
    if (!this._view) this._mount();
    return this.refresh();
  }

  async refresh() {
    if (!this._view) return;
    const reply = await this._api.list();
    const documents = (reply && reply.success && reply.documents) || [];
    this._view.set({ rows: documents.map((document) => KnowledgeDocumentsCard._row(document)) });
    this._head.pill(KnowledgeDocumentsCard._count(documents.length));
  }

  settled() {
    this._head.flush();
    this._view.flush();
    return this._view.settled();
  }

  _mount() {
    const body = this._doc.getElementById('knowledgeBody');
    body.className = '';
    body.textContent = '';
    this._view = new ResonantView({
      markup: KnowledgeDocumentsCard.MARKUP,
      templates: KnowledgeDocumentsCard.TEMPLATES,
      state: { rows: [], results: [], busy: false, dragging: false, pasteOpen: false, pasteTitle: '', pasteText: '' },
      handlers: this._handlers(),
    }).mount(body);
  }

  _handlers() {
    return {
      addFiles: () => this._add(() => this._api.addFiles()),
      addFolder: () => this._add(() => this._api.addFolder()),
      openPaste: () => { this._view.state.pasteOpen = true; },
      closePaste: () => this._closePaste(),
      addText: (_none, event) => { event.preventDefault(); return this._addText(); },
      dragOver: (_none, event) => { event.preventDefault(); this._view.state.dragging = true; },
      dragLeave: () => { this._view.state.dragging = false; },
      drop: (_none, event) => this._drop(event),
      remove: (row) => this._remove(row),
    };
  }

  _drop(event) {
    event.preventDefault();
    this._view.state.dragging = false;
    const files = event.dataTransfer ? event.dataTransfer.files : null;
    return this._add(() => this._api.addDropped(files));
  }

  async _addText() {
    const state = this._view.state;
    const added = await this._add(() => this._api.addText({ title: state.pasteTitle, text: state.pasteText }));
    if (added) this._closePaste();
  }

  _closePaste() {
    this._view.set({ pasteOpen: false, pasteTitle: '', pasteText: '' });
  }

  async _add(run) {
    const state = this._view.state;
    if (state.busy) return false;
    state.busy = true;
    let results;
    try {
      results = KnowledgeDocumentsCard._results(await run());
    } catch (err) {
      results = [KnowledgeDocumentsCard._failure('Add documents', err && err.message)];
    }
    state.busy = false;
    if (results) state.results = results;
    await this.refresh();
    return !!results && results.every((result) => result.tone !== 'bad');
  }

  async _remove(row) {
    await this._api.remove(row.id);
    this._view.state.results = [];
    await this.refresh();
  }

  static _results(reply) {
    if (!reply || reply.canceled) return null;
    if (reply.success === false) return [KnowledgeDocumentsCard._failure('Add documents', reply.error)];
    return (reply.results || []).map((result, index) => KnowledgeDocumentsCard._result(result, index));
  }

  static _result(result, index) {
    const name = KnowledgeDocumentsCard._baseName(result.path);
    if (!result.success) return KnowledgeDocumentsCard._failure(name, result.error, index);
    const text = result.deduped ? 'already in your documents' : 'added (' + KnowledgeDocumentsCard._plural(result.chunks || 0, 'passage') + ')';
    return { key: index + ':' + name, name, text, tone: '' };
  }

  static _failure(name, error, index = 0) {
    return { key: index + ':' + name, name, text: 'not added: ' + (error || 'failed'), tone: 'bad' };
  }

  static _row(document) {
    const name = document.filename || ('Document ' + document.id);
    const added = document.created ? ' · added ' + new Date(document.created).toISOString().slice(0, 10) : '';
    return {
      key: String(document.id),
      id: document.id,
      name,
      metaText: KnowledgeDocumentsCard._plural(document.pages || 1, 'page') + ' · ' + KnowledgeDocumentsCard._plural(document.chunks || 0, 'passage') + added,
    };
  }

  static _count(total) {
    return total ? KnowledgeDocumentsCard._plural(total, 'document') : 'Empty';
  }

  static _plural(count, noun) {
    return count + ' ' + noun + (count === 1 ? '' : 's');
  }

  static _baseName(filePath) {
    return String(filePath || 'document').split(/[\\/]/).pop();
  }
}
