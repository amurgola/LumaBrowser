const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const DocumentParser = require('./DocumentParser');
const RagPageWriter = require('./RagPageWriter');

class RagFileIngestor {
  constructor(store) {
    this._store = store;
  }

  async ingest(filePath, scope) {
    try {
      const refusal = RagFileIngestor._refusal(filePath);
      if (refusal) return { success: false, error: refusal };
      const sha256 = RagFileIngestor._hashFile(filePath);
      const existing = this._store.getDocumentByHash(scope, sha256);
      if (existing) return { success: true, documentId: existing.id, chunks: 0, deduped: true };
      return await this._ingestNew(filePath, scope, sha256);
    } catch (err) {
      return { success: false, error: `Ingest failed: ${err.message}` };
    }
  }

  async _ingestNew(filePath, scope, sha256) {
    const pages = await DocumentParser.parse(filePath);
    if (!pages.length) return { success: false, error: 'No extractable text in that file.' };
    return new RagPageWriter(this._store).write({ scope, filename: path.basename(filePath), sha256, pages });
  }

  static _refusal(filePath) {
    if (!filePath || !fs.existsSync(filePath)) return `File not found: ${filePath}`;
    if (!DocumentParser.isSupported(filePath)) {
      return `Unsupported file type. Supported: ${DocumentParser.supportedExtensions().join(', ')}.`;
    }
    return null;
  }

  static _hashFile(filePath) {
    return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
  }
}

module.exports = RagFileIngestor;
