const path = require('path');
const { pathToFileURL } = require('url');

class LumaPageFolder {
  constructor({ host, dir, index }) {
    this._host = host;
    this._dir = dir;
    this._index = index;
  }

  routes() {
    return [{ match: { host: this._host }, source: { type: 'directory', root: this._dir, index: this._index } }];
  }

  serve(url, fetchFile) {
    const file = this.fileFor(url);
    return file ? fetchFile(pathToFileURL(file).href) : new Response('Not found', { status: 404 });
  }

  fileFor(url) {
    let parsed;
    try { parsed = new URL(url); } catch (_) { return null; }
    if (parsed.hostname !== this._host) return null;
    const name = decodeURIComponent(parsed.pathname).replace(/^\//, '') || this._index;
    const file = path.resolve(this._dir, name);
    return file.startsWith(this._dir + path.sep) ? file : null;
  }
}

module.exports = LumaPageFolder;
