const crypto = require('crypto');
const KnowledgeRetriever = require('../rag/KnowledgeRetriever');

class MemoryService {
  static SCOPE = 'memory';
  static MAX_CHARS = 1000;
  static SEARCH_LIMIT = 8;
  static ORIGIN_USER = 'user';
  static ORIGIN_ASSISTANT = 'assistant';

  constructor({ getStore }) {
    this._getStore = getStore;
  }

  list() {
    return this._getStore().entriesInScope(MemoryService.SCOPE).map((entry) => MemoryService._memory(entry));
  }

  count() {
    return this._getStore().count(MemoryService.SCOPE);
  }

  add({ text, origin = MemoryService.ORIGIN_USER, conversationId = null } = {}) {
    const body = MemoryService._normalize(text);
    const refusal = MemoryService._refusal(body);
    if (refusal) return { success: false, error: refusal };
    const store = this._getStore();
    const meta = { origin: MemoryService._origin(origin), conversationId: conversationId ? String(conversationId) : null };
    const { id, deduped } = store.addDocument({ scope: MemoryService.SCOPE, sha256: MemoryService._hash(body), pages: 1, meta });
    if (!deduped) store.addChunks(id, MemoryService.SCOPE, [{ page: 1, text: body }]);
    return { success: true, deduped, memory: this._find(id) };
  }

  update(id, text) {
    const current = this._find(id);
    if (!current) return { success: false, error: 'That memory no longer exists.' };
    const body = MemoryService._normalize(text);
    if (body === current.text) return { success: true, deduped: false, memory: current };
    const refusal = MemoryService._refusal(body);
    if (refusal) return { success: false, error: refusal };
    const entry = { text: body, origin: current.origin, conversationId: current.conversationId };
    if (MemoryService._hash(body) !== MemoryService._hash(current.text)) return this.replace(id, entry);
    this.remove(id);
    return this.add(entry);
  }

  replace(id, entry) {
    const added = this.add(entry);
    if (!added.success) return added;
    const replaced = added.memory.id !== Number(id) && this.remove(id).success;
    return { ...added, replaced };
  }

  remove(id) {
    if (!this._find(id)) return { success: false, error: 'That memory no longer exists.' };
    this._getStore().removeDocument(Number(id));
    return { success: true };
  }

  clear() {
    const memories = this.list();
    for (const memory of memories) this._getStore().removeDocument(memory.id);
    return memories.length;
  }

  async search(query, limit = MemoryService.SEARCH_LIMIT) {
    const text = String(query || '').trim();
    if (!text) return [];
    const passages = await KnowledgeRetriever.retrieve(this._getStore(), MemoryService.SCOPE, text, limit);
    const byId = new Map(this.list().map((memory) => [memory.id, memory]));
    return passages.map((passage) => byId.get(passage.docId)).filter(Boolean);
  }

  _find(id) {
    return this.list().find((memory) => memory.id === Number(id)) || null;
  }

  static _memory(entry) {
    const meta = entry.meta || {};
    return {
      id: entry.id,
      text: entry.text,
      created: entry.created,
      origin: MemoryService._origin(meta.origin),
      conversationId: meta.conversationId || null,
    };
  }

  static _origin(origin) {
    return origin === MemoryService.ORIGIN_ASSISTANT ? MemoryService.ORIGIN_ASSISTANT : MemoryService.ORIGIN_USER;
  }

  static _normalize(text) {
    return String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  }

  static _refusal(body) {
    if (!body) return 'There is nothing to remember: the text is empty.';
    if (body.length > MemoryService.MAX_CHARS) {
      return `A memory holds up to ${MemoryService.MAX_CHARS} characters (this one has ${body.length}). Shorten it, or split it into separate facts.`;
    }
    return null;
  }

  static _hash(body) {
    return crypto.createHash('sha256').update(body.toLowerCase()).digest('hex');
  }
}

module.exports = MemoryService;
