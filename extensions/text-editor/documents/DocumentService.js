const crypto = require('crypto');
const DocumentRepository = require('./DocumentRepository');
const DocumentKinds = require('../writing/DocumentKinds');

const MAX_TITLE_CHARACTERS = 120;
const DEFAULT_TITLE = 'Untitled';

class DocumentService {
  constructor({ db, onTextSaved = () => {}, onKindChosen = () => {}, onRemoved = () => {}, now = () => new Date().toISOString(), newId = () => crypto.randomUUID() }) {
    this._repository = new DocumentRepository(db);
    this._onTextSaved = onTextSaved;
    this._onKindChosen = onKindChosen;
    this._onRemoved = onRemoved;
    this._now = now;
    this._newId = newId;
  }

  list() {
    return this._repository.list();
  }

  create(initial = {}) {
    const id = this._newId();
    const text = DocumentService._text(initial.text);
    this._repository.insert({
      id,
      title: DocumentService._title(initial.title),
      text,
      history: DocumentService._json(initial.history),
      mentions: DocumentService._json(initial.mentions),
      model: DocumentService._text(initial.model),
      at: this._now(),
    });
    if (text) this._onTextSaved(id);
    return this.open(id);
  }

  open(id) {
    const document = this._repository.get(id);
    if (!document) throw new Error('That document no longer exists.');
    return { ...document, history: DocumentService._parse(document.history), mentions: DocumentService._parse(document.mentions) };
  }

  save(id, changes = {}) {
    const fields = {};
    if (changes.text !== undefined) fields.text = DocumentService._text(changes.text);
    if (changes.history !== undefined) fields.history = DocumentService._json(changes.history);
    if (changes.mentions !== undefined) fields.mentions = DocumentService._json(changes.mentions);
    if (changes.model !== undefined) fields.model = DocumentService._text(changes.model);
    const at = this._now();
    if (!this._repository.update(id, fields, at)) throw new Error('That document no longer exists.');
    if (fields.text !== undefined || fields.model !== undefined) this._onTextSaved(id);
    return { updatedAt: at };
  }

  rename(id, title) {
    return this._change(id, { title: DocumentService._title(title) });
  }

  chooseKind(id, kind) {
    if (!DocumentKinds.isKnown(kind)) throw new Error(`Unknown kind of document: ${kind}`);
    const result = this._change(id, { kind, kind_source: 'chosen' });
    this._onKindChosen(id);
    return result;
  }

  recordGuessedKind(id, kind) {
    const document = this._repository.get(id);
    if (!document || document.kindSource === 'chosen' || document.kind === kind) return;
    this._repository.update(id, { kind, kind_source: 'detected' }, document.updatedAt);
  }

  remove(id) {
    const removed = this._repository.remove(id);
    if (removed) this._onRemoved(id);
    return { removed };
  }

  _change(id, fields) {
    const at = this._now();
    if (!this._repository.update(id, fields, at)) throw new Error('That document no longer exists.');
    return { updatedAt: at };
  }

  static _title(value) {
    const title = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, MAX_TITLE_CHARACTERS) : '';
    return title || DEFAULT_TITLE;
  }

  static _text(value) {
    return typeof value === 'string' ? value : '';
  }

  static _json(value) {
    return value && typeof value === 'object' ? JSON.stringify(value) : null;
  }

  static _parse(stored) {
    try { return stored ? JSON.parse(stored) : null; } catch (_) { return null; }
  }
}

module.exports = DocumentService;
