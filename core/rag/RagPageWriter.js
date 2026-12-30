const RagEmbedder = require('./RagEmbedder');
const TextChunker = require('./TextChunker');

class RagPageWriter {
  constructor(store) {
    this._store = store;
  }

  async write({ scope, filename, sha256, pages }) {
    const chunks = TextChunker.chunkDocument(pages);
    if (!chunks.length) return { success: false, error: 'File parsed but produced no chunks.' };
    await RagPageWriter._embed(chunks);
    const { id: documentId } = this._store.addDocument({ scope, filename, sha256, pages: pages.length });
    const count = this._store.addChunks(documentId, scope, chunks);
    return { success: true, documentId, chunks: count, deduped: false };
  }

  static async _embed(chunks) {
    if (!RagEmbedder.isConfigured()) return;
    const vectors = await RagEmbedder.embed(chunks.map((c) => c.text));
    if (vectors) chunks.forEach((c, i) => { c.embedding = vectors[i]; });
  }
}

module.exports = RagPageWriter;
