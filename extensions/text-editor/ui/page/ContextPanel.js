const STEP_TEXT = { sections: 'Reading', biographies: 'Writing biographies', summary: 'Summarising the whole text' };

export default class ContextPanel {
  static STATE = {
    contextOpen: false, contextStatus: '', contextDigest: '', entityRows: [],
    bioEditing: false, bioName: '', bioWritten: false, bioText: '',
  };

  constructor(view, bioField, options) {
    this._view = view;
    this._bioField = bioField;
    this._options = options;
    this._documentId = '';
    this._editing = null;
  }

  isOpen() {
    return this._view.state.contextOpen;
  }

  toggle() {
    this._view.set({ contextOpen: !this.isOpen() }).flush();
    if (this.isOpen()) this.refresh();
    return this.isOpen();
  }

  show(documentId) {
    this._documentId = documentId;
    this.closeEdit();
    this._view.set({ entityRows: [], contextDigest: '' }).flush();
    return this.refresh();
  }

  async refresh() {
    const documentId = this._documentId;
    if (!documentId) return null;
    let overview;
    try { overview = await this._options.load(documentId); } catch (error) { this._showStatus(`Could not read the context: ${error.message}`); return null; }
    if (documentId !== this._documentId) return null;
    this._showStatus(ContextPanel.statusText(overview));
    if (!this.isOpen()) return overview;
    this._view.set({
      contextDigest: overview.digest || ContextPanel._emptyDigest(overview),
      entityRows: overview.entities.map((entity) => ContextPanel._row(entity)),
    }).flush();
    return overview;
  }

  static statusText(overview) {
    const status = overview.status || {};
    if (status.state === 'failed') return `Stopped: ${status.error}`;
    if (status.state === 'waiting') return 'Waiting for a pause in your typing';
    if (status.state === 'reading') {
      const step = STEP_TEXT[status.step] || 'Reading';
      return status.total > 1 ? `${step}, ${Math.min(status.done + 1, status.total)} of ${status.total}` : step;
    }
    if (!overview.sections) return 'Nothing to read yet';
    return `Up to date: ${overview.entities.length} ${overview.entities.length === 1 ? 'entry' : 'entries'} from ${overview.sections} ${overview.sections === 1 ? 'section' : 'sections'}`;
  }

  static _emptyDigest(overview) {
    return overview.sections ? 'The summary of the whole text comes once every section is read.' : 'Write a few paragraphs and the assistant starts keeping track of them.';
  }

  static _row(entity) {
    const kind = entity.kind ? entity.kind[0].toUpperCase() + entity.kind.slice(1) : 'Entry';
    return {
      id: entity.id,
      name: entity.name,
      meta: [kind, entity.aliases.length ? `also ${entity.aliases.join(', ')}` : '', entity.biographySource === 'writer' ? 'written by you' : ''].filter(Boolean).join(' · '),
      biography: entity.biography || 'No biography yet.',
      written: entity.biographySource === 'writer',
      raw: entity.biography,
    };
  }

  edit(row) {
    this._editing = row.id;
    this._view.set({ bioEditing: true, bioName: row.name, bioWritten: row.written, bioText: row.raw || '' }).flush();
    this._bioField.focus();
  }

  async saveEdit(text) {
    const entityId = this._editing;
    if (!entityId) return;
    try {
      await this._options.saveBiography(this._documentId, entityId, text);
      this.closeEdit();
      await this.refresh();
    } catch (error) {
      this._showStatus(`Could not save: ${error.message}`);
    }
  }

  closeEdit() {
    this._editing = null;
    this._view.set({ bioEditing: false }).flush();
  }

  _showStatus(text) {
    this._view.set({ contextStatus: text }).flush();
    this._options.onStatus(text);
  }
}
