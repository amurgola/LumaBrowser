const crypto = require('crypto');
const RagPageWriter = require('./RagPageWriter');

class RagTextIngestor {
  static TITLE_MAX = 80;
  static UNTITLED = 'Pasted text';

  constructor(store) {
    this._store = store;
  }

  async ingest({ title, text } = {}, scope) {
    try {
      const body = String(text == null ? '' : text).replace(/\r\n/g, '\n').trim();
      if (!body) return { success: false, error: 'There is no text to add.' };
      const sha256 = crypto.createHash('sha256').update(body).digest('hex');
      const existing = this._store.getDocumentByHash(scope, sha256);
      if (existing) return { success: true, documentId: existing.id, chunks: 0, deduped: true };
      const filename = RagTextIngestor.titleFor(title, body);
      return await new RagPageWriter(this._store).write({ scope, filename, sha256, pages: [{ page: 1, text: body }] });
    } catch (err) {
      return { success: false, error: `Ingest failed: ${err.message}` };
    }
  }

  static titleFor(title, body) {
    const given = String(title == null ? '' : title).trim();
    const firstLine = String(body || '').split('\n').find((line) => line.trim()) || '';
    const name = given || firstLine.replace(/^#+\s*/, '').trim() || RagTextIngestor.UNTITLED;
    return name.length > RagTextIngestor.TITLE_MAX ? name.slice(0, RagTextIngestor.TITLE_MAX - 1).trimEnd() + String.fromCharCode(0x2026) : name;
  }
}

module.exports = RagTextIngestor;
