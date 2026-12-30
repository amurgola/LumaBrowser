const fs = require('fs');
const path = require('path');
const ModelFormats = require('./ModelFormats');

class ModelShower {
  static FILE_LIMIT = 300 * 1024 * 1024;
  static NOTHING = 'show_3d_model needs "model" (the id of a saved model) or "path" (a 3D file on this computer).';

  constructor({ store, publisher, tabs, fsOps = fs }) {
    this._store = store;
    this._publisher = publisher;
    this._tabs = tabs;
    this._fs = fsOps;
  }

  async show(args, opts = {}) {
    try {
      const record = this._recordFor(args, opts.chat || null);
      const artifact = this._publisher.publish({ record, chat: opts.chat || null });
      const tab = args.inTab === true || !artifact ? await this._tabs.open(record.id, record.title) : null;
      return { success: true, text: ModelShower._report(record, artifact, tab) };
    } catch (error) {
      return { success: false, text: error.message };
    }
  }

  _recordFor(args, chat) {
    if (args.model) return this._saved(String(args.model));
    if (args.path) return this._imported(String(args.path), chat);
    throw new Error(ModelShower.NOTHING);
  }

  _saved(id) {
    const record = this._store.get(id);
    if (!record) throw new Error(`There is no saved 3D model with the id ${id}.`);
    return record;
  }

  _imported(filePath, chat) {
    const format = ModelFormats.of(filePath);
    if (!format) throw new Error(`${path.basename(filePath)} is not a 3D file this viewer opens (${ModelFormats.list().join(', ')}).`);
    const size = this._sizeOf(filePath);
    if (size > ModelShower.FILE_LIMIT) throw new Error(`${path.basename(filePath)} is larger than ${ModelShower.FILE_LIMIT / (1024 * 1024)} MB.`);
    const title = path.basename(filePath, path.extname(filePath));
    return this._store.create({ title, format, bytes: this._fs.readFileSync(filePath), kind: 'file', conversationId: chat ? chat.conversationId : null });
  }

  _sizeOf(filePath) {
    try {
      return this._fs.statSync(filePath).size;
    } catch (_) {
      throw new Error(`There is no file at ${filePath}.`);
    }
  }

  static _report(record, artifact, tab) {
    const where = [
      artifact ? `in the chat as artifact ${artifact.id}` : null,
      tab ? `in a viewer tab (${tab.url})` : null,
    ].filter(Boolean).join(' and ');
    return `Showing "${record.title}" (${record.format.toUpperCase()}, model id ${record.id}) ${where}.`;
  }
}

module.exports = ModelShower;
