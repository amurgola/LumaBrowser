const PlainTextRewrite = require('./PlainTextRewrite');
const PlainTextActionRewrite = require('./PlainTextActionRewrite');

const KINDS = { text: PlainTextRewrite };
const ACTION_KINDS = { text: PlainTextActionRewrite };
const TIMEOUT_MS = 60000;
const MAX_SELECTED_CHARACTERS = 8000;

class RewriteTool {
  static NAME = 'rewrite';

  static ACTION_GONE = 'This action is no longer available.';

  constructor({ chat, findAction = () => null }) {
    this._chat = chat;
    this._findAction = findAction;
  }

  async run({ context, selected = '', before = '', after = '', action = '', signal }) {
    const passage = String(selected);
    if (!passage.trim()) return { error: 'Select some text to rewrite.' };
    if (passage.length > MAX_SELECTED_CHARACTERS) return { error: `Select at most ${MAX_SELECTED_CHARACTERS} characters to rewrite.` };
    if (action) return this._runAction({ context, passage, before: String(before), after: String(after), action: String(action), signal });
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

  static actionKindFor(contextType) {
    return ACTION_KINDS[contextType] || ACTION_KINDS.text;
  }

  async _runAction({ context, passage, before, after, action, signal }) {
    const chosen = this._findAction(context, action);
    if (!chosen) return { error: RewriteTool.ACTION_GONE };
    const kind = RewriteTool.actionKindFor(context.contextType);
    const reply = await this._chat.complete({
      messages: kind.messages(context, chosen, passage, before, after),
      modelRef: context.model || undefined,
      temperature: kind.TEMPERATURE,
      timeoutMs: TIMEOUT_MS,
      noThink: !chosen.think,
      signal,
      responseFormat: kind.responseFormat(chosen),
      trace: { conversationId: null, callType: 'editor-rewrite' },
    });
    if (reply.error) return { error: reply.error, aborted: !!reply.aborted };
    const options = kind.options(reply.text, passage, before, after);
    if (options.length) return { options: options.map((option) => option.text), notes: options.map((option) => option.note) };
    return chosen.empty ? { options: [], message: chosen.empty } : { error: 'The model gave no usable rewrite. Try again.' };
  }
}

module.exports = RewriteTool;
