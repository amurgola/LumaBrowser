const PlainTextRewrite = require('./PlainTextRewrite');

const KINDS = { text: PlainTextRewrite };
const TIMEOUT_MS = 60000;
const MAX_SELECTED_CHARACTERS = 8000;

class RewriteTool {
  static NAME = 'rewrite';

  constructor({ chat }) {
    this._chat = chat;
  }

  async run({ context, selected = '', before = '', after = '', signal }) {
    const passage = String(selected);
    if (!passage.trim()) return { error: 'Select some text to rewrite.' };
    if (passage.length > MAX_SELECTED_CHARACTERS) return { error: `Select at most ${MAX_SELECTED_CHARACTERS} characters to rewrite.` };
    const kind = RewriteTool.kindFor(context.contextType);
    const reply = await this._chat.complete({
      messages: kind.messages(context, passage, String(before), String(after)),
      modelRef: context.model || undefined,
      temperature: kind.TEMPERATURE,
      timeoutMs: TIMEOUT_MS,
      noThink: true,
      signal,
      responseFormat: kind.responseFormat(),
      trace: { conversationId: null, callType: 'editor-rewrite' },
    });
    if (reply.error) return { error: reply.error, aborted: !!reply.aborted };
    const options = kind.options(reply.text, passage, String(before), String(after));
    return options.length ? { options } : { error: 'The model gave no usable rewrite. Try again.' };
  }

  static kindFor(contextType) {
    return KINDS[contextType] || KINDS.text;
  }
}

module.exports = RewriteTool;
