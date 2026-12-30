const fsp = require('fs').promises;
const path = require('path');
const DocumentKind = require('../shared/content/DocumentKind');
const DocumentText = require('../shared/content/DocumentText');
const FileKinds = require('./FileKinds');

class FileTextReader {
  static MAX_BYTES = DocumentText.MAX_BYTES;
  static DEFAULT_CHARS = 20000;
  static MAX_CHARS = 100000;
  static KEPT_FILES = 4;
  static IS_FOLDER = (name) => `${name} is a folder. List it instead of reading it.`;
  static TOO_LARGE = (name) => `${name} is too large to read here (over ${Math.round(FileTextReader.MAX_BYTES / (1024 * 1024))} MB).`;
  static NOT_TEXT = (name, kind) => `${name} is not a text file (${kind === FileKinds.OTHER ? 'binary data' : `${kind} file`}), so there is no text to read.`;

  constructor({ fs = fsp, readDocument = (source) => DocumentText.read(source) } = {}) {
    this._fs = fs;
    this._readDocument = readDocument;
    this._kept = new Map();
  }

  async read(filePath, { offset = 0, maxChars = FileTextReader.DEFAULT_CHARS } = {}) {
    const whole = await this._whole(filePath);
    const start = FileTextReader._clamp(offset, 0, whole.text.length, 0);
    const end = Math.min(whole.text.length, start + FileTextReader._clamp(maxChars, 1, FileTextReader.MAX_CHARS, FileTextReader.DEFAULT_CHARS));
    return {
      text: whole.text.slice(start, end),
      offset: start,
      totalChars: whole.text.length,
      nextOffset: end < whole.text.length ? end : null,
      description: whole.description,
      note: whole.note,
    };
  }

  async _whole(filePath) {
    const stat = await this._fs.stat(filePath);
    const name = path.basename(filePath);
    if (stat.isDirectory()) throw new Error(FileTextReader.IS_FOLDER(name));
    const stamp = `${stat.mtimeMs}:${stat.size}`;
    const kept = this._kept.get(filePath);
    if (kept && kept.stamp === stamp) return kept;
    if (stat.size > FileTextReader.MAX_BYTES) throw new Error(FileTextReader.TOO_LARGE(name));
    return this._keep(filePath, { stamp, ...await this._extract(name, await this._fs.readFile(filePath)) });
  }

  async _extract(name, bytes) {
    const kind = DocumentKind.of({ filename: name, bytes });
    if (kind) return this._document(name, kind, bytes);
    if (DocumentKind.isBinary(bytes)) throw new Error(FileTextReader.NOT_TEXT(name, FileKinds.of(name)));
    return { text: bytes.toString('utf8'), description: '', note: '' };
  }

  async _document(name, kind, bytes) {
    const read = await this._readDocument({ kind, bytes, name });
    if (!read.ok) throw new Error(`${name} ${read.message}.`);
    return { text: read.text, description: read.description || '', note: read.cutNote || '' };
  }

  _keep(filePath, whole) {
    this._kept.delete(filePath);
    this._kept.set(filePath, whole);
    if (this._kept.size > FileTextReader.KEPT_FILES) this._kept.delete(this._kept.keys().next().value);
    return whole;
  }

  static _clamp(value, min, max, fallback) {
    const number = Math.round(Number(value));
    return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
  }
}

module.exports = FileTextReader;
