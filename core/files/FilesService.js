const path = require('path');

class FilesService {
  static NO_LOCATION = 'Type a folder or a file path.';
  static NO_QUERY = 'Type what to look for.';
  static PROBLEMS = Object.freeze({
    ENOENT: 'This location does not exist. It may have been moved or deleted.',
    ENOTDIR: 'This is a file, not a folder.',
    EACCES: 'You do not have permission to open this.',
    EPERM: 'You do not have permission to do this.',
    EBUSY: 'This is in use by another program.',
    ENOTEMPTY: 'The folder is not empty.',
  });

  constructor({ places, volumes, listing, finder, operations, preview, reader, input }) {
    this._places = places;
    this._volumes = volumes;
    this._listing = listing;
    this._finder = finder;
    this._operations = operations;
    this._preview = preview;
    this._reader = reader;
    this._input = input;
  }

  resolve(text, base = null) {
    return this._input.resolve(text, base);
  }

  places() {
    return FilesService._attempt(async () => ({ home: this._places.home(), places: this._places.list(), volumes: await this._volumes.list() }));
  }

  list(location, { base = null } = {}) {
    return this._at(location, base, async (dir) => {
      const listed = await this._listing.list(dir).catch((error) => { throw this._asFile(dir, error); });
      return { path: dir, name: FilesService._nameOf(dir), parent: this._input.parentOf(dir), ...listed };
    });
  }

  info(location, { base = null } = {}) {
    return this._at(location, base, async (filePath) => ({ entry: await this._listing.entry(filePath), parent: this._input.parentOf(filePath) }));
  }

  find({ root, query, kind = null, hidden = false, limit, budgetMs, isCancelled } = {}) {
    if (!String(query || '').trim()) return Promise.resolve({ success: false, error: FilesService.NO_QUERY });
    return this._at(root || this._places.home(), null, async (dir) => {
      const found = await this._finder.find({ root: dir, query, kind, hidden, limit, budgetMs, isCancelled });
      return { root: dir, ...found };
    });
  }

  preview(location) {
    return this._at(location, null, async (filePath) => {
      const entry = await this._listing.entry(filePath);
      return { entry, preview: entry.folder || entry.size == null ? { kind: 'none' } : await this._preview.read(filePath, entry.size) };
    });
  }

  read(location, options = {}) {
    return this._at(location, options.base || null, async (filePath) => ({ path: filePath, ...await this._reader.read(filePath, options) }));
  }

  createFolder(parent, name) {
    return this._at(parent, null, async (dir) => ({ path: await this._operations.createFolder(dir, name) }));
  }

  rename(location, name) {
    return this._at(location, null, async (filePath) => ({ path: await this._operations.rename(filePath, name) }));
  }

  trash(location) {
    return this._at(location, null, async (filePath) => {
      await this._operations.trash(filePath);
      return { path: filePath };
    });
  }

  _at(location, base, work) {
    const filePath = this._input.resolve(location, base);
    if (!filePath) return Promise.resolve({ success: false, error: FilesService.NO_LOCATION });
    return FilesService._attempt(() => work(filePath));
  }

  _asFile(filePath, error) {
    if (error && error.code === 'ENOTDIR') error.answer = { file: { name: FilesService._nameOf(filePath), parent: this._input.parentOf(filePath) } };
    return error;
  }

  static async _attempt(work) {
    try {
      return { success: true, ...await work() };
    } catch (error) {
      const said = FilesService.PROBLEMS[error && error.code] || (error && error.message) || 'Something went wrong.';
      return { success: false, error: said, ...((error && error.answer) || {}) };
    }
  }

  static _nameOf(dir) {
    return path.basename(dir) || dir;
  }
}

module.exports = FilesService;
