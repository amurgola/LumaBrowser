export default class PageApi {
  constructor(base = new URL('../', window.location.href), fetchImpl = (...args) => window.fetch(...args)) {
    this._base = base;
    this._fetch = fetchImpl;
  }

  vault() {
    return this._call('GET', 'vault');
  }

  tree() {
    return this._call('GET', 'tree');
  }

  read(path) {
    return this._call('GET', `note?path=${encodeURIComponent(path)}`);
  }

  save(path, text) {
    return this._call('PUT', 'note', { path, text });
  }

  create({ folder = '', title } = {}) {
    return this._call('POST', 'note', { folder, title });
  }

  createFolder({ parent = '', name }) {
    return this._call('POST', 'folder', { parent, name });
  }

  rename(path, title) {
    return this._call('POST', 'note/rename', { path, title });
  }

  remove(path) {
    return this._call('POST', 'note/delete', { path });
  }

  openLink(target) {
    return this._call('POST', 'link', { target });
  }

  search(query, { titlesOnly = false } = {}) {
    return this._call('GET', `search?q=${encodeURIComponent(query)}${titlesOnly ? '&titles=1' : ''}`);
  }

  backlinks(path) {
    return this._call('GET', `backlinks?path=${encodeURIComponent(path)}`);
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
