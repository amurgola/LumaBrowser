const PlainTextSuggestion = require('./PlainTextSuggestion');
const CodeSuggestion = require('./CodeSuggestion');

const KINDS = { text: PlainTextSuggestion, code: CodeSuggestion };
const TIMEOUT_MS = 20000;

class SuggestionTool {
  static NAME = 'suggestion';

  constructor({ chat }) {
    this._chat = chat;
  }

  async run({ context, before, after, signal }) {
    const kind = SuggestionTool.kindFor(context.contextType);
    if (typeof kind.asksAt === 'function' && !kind.asksAt(before, after)) return { suggestion: '' };
    const reply = await this._chat.complete({
      messages: kind.messages(context, before, after),
      modelRef: context.model || undefined,
      temperature: kind.TEMPERATURE,
      timeoutMs: TIMEOUT_MS,
      noThink: true,
      signal,
      stopWhen: (text) => kind.isFinished(text, before, after),
      maxTokens: kind.MAX_TOKENS,
      trace: { conversationId: null, callType: 'editor-suggestion' },
    });
    if (reply.error) return { error: reply.error, aborted: !!reply.aborted };
    return { suggestion: kind.clean(reply.text, before, after) };
  }

  static kindFor(contextType) {
    return KINDS[contextType] || KINDS.text;
  }
}

module.exports = SuggestionTool;
