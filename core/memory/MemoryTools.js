const MemoryBlock = require('./MemoryBlock');
const MemoryService = require('./MemoryService');

class MemoryTools {
  static REMEMBER = 'remember';
  static SEARCH = 'search_memory';
  static FORGET = 'forget_memory';
  static NAMES = [MemoryTools.REMEMBER, MemoryTools.SEARCH, MemoryTools.FORGET];

  constructor(memoryService) {
    this._memory = memoryService;
  }

  definitions() {
    return [this._rememberTool(), this._searchTool(), this._forgetTool()];
  }

  _rememberTool() {
    return {
      name: MemoryTools.REMEMBER,
      description: 'Save one fact to the user\'s memory, for this and later chats. Only when the user asks you to '
        + 'remember or note something. One short, self-contained fact per call. Pass "replaces" with an entry id '
        + '(like m12) when the new fact takes the place of an older entry.',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: `The fact to remember, in one or two sentences (up to ${MemoryService.MAX_CHARS} characters).` },
          replaces: { type: 'string', description: 'Optional: the id of the entry this one supersedes, e.g. "m12".' },
        },
        required: ['text'],
      },
      handler: (params, ctx) => this._remember(params || {}, ctx || {}),
    };
  }

  _searchTool() {
    return {
      name: MemoryTools.SEARCH,
      description: 'Search the user\'s saved memory entries for ones matching a query. Use it when the memory block '
        + 'says older entries are not listed and one of them could bear on the question.',
      inputSchema: {
        type: 'object',
        properties: { query: { type: 'string', description: 'What to look for.' } },
        required: ['query'],
      },
      handler: (params) => this._search(params || {}),
    };
  }

  _forgetTool() {
    return {
      name: MemoryTools.FORGET,
      description: 'Remove one entry from the user\'s memory by its id (like m12). Only when the user asks you to forget it.',
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string', description: 'The id of the entry to remove, e.g. "m12".' } },
        required: ['id'],
      },
      handler: (params) => this._forget(params || {}),
    };
  }

  _remember(params, ctx) {
    const entry = { text: params.text, origin: MemoryService.ORIGIN_ASSISTANT, conversationId: ctx.conversationId || null };
    const replacedId = MemoryBlock.parseId(params.replaces);
    const saved = replacedId === null ? this._memory.add(entry) : this._memory.replace(replacedId, entry);
    if (!saved.success) return saved;
    return { success: true, id: MemoryBlock.idOf(saved.memory), message: MemoryTools._rememberMessage(saved, saved.replaced ? replacedId : null) };
  }

  async _search(params) {
    const found = await this._memory.search(params.query || params.q);
    if (!found.length) return { success: true, found: false, message: 'No saved memory matches that query.' };
    return { success: true, found: true, message: found.map((memory) => MemoryBlock.line(memory)).join('\n') };
  }

  _forget(params) {
    const id = MemoryBlock.parseId(params.id);
    if (id === null) return { success: false, error: 'Pass the id of the entry to forget, e.g. "m12".' };
    const removed = this._memory.remove(id);
    return removed.success ? { success: true, message: `Removed ${MemoryBlock.ID_PREFIX}${id} from memory.` } : removed;
  }

  static _rememberMessage(saved, supersededId) {
    const id = MemoryBlock.idOf(saved.memory);
    const superseded = supersededId === null ? null : `${MemoryBlock.ID_PREFIX}${supersededId}`;
    if (!saved.deduped) return `Saved to memory as ${id}${superseded ? ` in place of ${superseded}` : ''}.`;
    if (superseded) return `That was already in memory as ${id}; removed ${superseded}, which it supersedes.`;
    return 'That was already in memory; nothing changed.';
  }
}

module.exports = MemoryTools;
