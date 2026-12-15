export default class PageApi {
  constructor(base = new URL('../', window.location.href), fetchImpl = (...args) => window.fetch(...args)) {
    this._base = base;
    this._fetch = fetchImpl;
  }

  documents() {
    return this._call('GET', 'documents');
  }

  createDocument(initial = {}) {
    return this._call('POST', 'documents', initial);
  }

  openDocument(id) {
    return this._call('GET', this._document(id));
  }

  saveDocument(id, changes) {
    return this._call('PUT', this._document(id), changes);
  }

  removeDocument(id) {
    return this._call('DELETE', this._document(id));
  }

  renameDocument(id, title) {
    return this._call('POST', `${this._document(id)}/title`, { title });
  }

  chooseKind(id, kind) {
    return this._call('POST', `${this._document(id)}/kind`, { kind });
  }

  documentContext(id) {
    return this._call('GET', `${this._document(id)}/context`);
  }

  saveBiography(id, entityId, biography) {
    return this._call('PUT', `${this._document(id)}/entities/${encodeURIComponent(entityId)}`, { biography });
  }

  _document(id) {
    return `documents/${encodeURIComponent(id)}`;
  }

  async _call(method, path, body) {
    const init = { method };
    if (body !== undefined) Object.assign(init, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const response = await this._fetch(new URL(path, this._base), init);
    const reply = await response.json().catch(() => null);
    if (!reply || reply.success === false) throw new Error((reply && reply.error) || `The app answered ${response.status}`);
    return reply.data;
  }
}
