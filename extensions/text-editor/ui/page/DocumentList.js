const WORDS_PER_CHARACTER = 1 / 6;

export default class DocumentList {
  static STATE = { documentRows: [] };

  constructor(view, options) {
    this._view = view;
    this._options = options;
  }

  show(documents, openId) {
    this._view.set({
      documentRows: documents.map((document) => ({
        id: document.id,
        title: document.title,
        meta: DocumentList._meta(document, this._options.now()),
        active: document.id === openId,
      })),
    }).flush();
  }

  remove(row) {
    if (!this._options.confirm(`Delete "${row.title}"? Its text, history and what was learned from it go with it.`)) return;
    this._options.remove(row.id);
  }

  static _meta(document, now) {
    const words = Math.round(document.length * WORDS_PER_CHARACTER);
    const size = words < 1 ? 'Empty' : `${words.toLocaleString('en-US')} words`;
    return [size, DocumentList._kindLabel(document.kind), DocumentList._age(document.updatedAt, now)].filter(Boolean).join(', ');
  }

  static _kindLabel(kind) {
    return { story: 'story', cv: 'CV', general: '' }[kind] || '';
  }

  static _age(at, now) {
    const minutes = Math.floor((now - Date.parse(at)) / 60000);
    if (!(minutes >= 1)) return 'just now';
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h ago`;
    return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
}
