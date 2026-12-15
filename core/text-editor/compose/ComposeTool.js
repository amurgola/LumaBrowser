const PlainTextCompose = require('./PlainTextCompose');

const KINDS = { text: PlainTextCompose };
const TIMEOUT_MS = 180000;
const MAX_LOOKUPS = 4;
const MAX_INSTRUCTION_CHARACTERS = 1000;

class ComposeTool {
  static NAME = 'compose';
  static MAX_LOOKUPS = MAX_LOOKUPS;

  constructor({ chat, lookups = () => null }) {
    this._chat = chat;
    this._lookups = lookups;
  }

  async run({ context, instruction = '', before = '', after = '', signal }) {
    const asked = String(instruction).trim().slice(0, MAX_INSTRUCTION_CHARACTERS);
    if (!asked) return { error: 'Type what to write after the @.' };
    const kind = ComposeTool.kindFor(context.contextType);
    const memory = this._lookups(context, `${before}${after}`);
    let left = memory ? MAX_LOOKUPS : 0;
    const messages = kind.messages(context, asked, before, after, left);
    const made = [];
    for (;;) {
      const reply = await this._complete(kind, context, messages, left, signal);
      if (reply.error) return { error: reply.error, aborted: !!reply.aborted };
      const turn = kind.turn(reply.text);
      if (!turn) return { error: 'The model did not answer in the expected shape. Try again.' };
      if (turn.action === 'write' || left <= 0) return ComposeTool._written(kind, turn, before, after, made);
      left -= 1;
      made.push({ lookup: turn.lookup, query: turn.query });
      messages.push({ role: 'assistant', content: reply.text });
      messages.push({ role: 'user', content: `${kind.lookupResult(turn.lookup, turn.query, memory.run(turn.lookup, turn.query))}${left > 0 ? '' : '\n\nNo lookups are left: write the text now.'}` });
    }
  }

  _complete(kind, context, messages, left, signal) {
    return this._chat.complete({
      messages,
      modelRef: context.model || undefined,
      temperature: kind.TEMPERATURE,
      timeoutMs: TIMEOUT_MS,
      noThink: true,
      signal,
      responseFormat: kind.responseFormat(left),
      trace: { conversationId: null, callType: 'editor-compose' },
    });
  }

  static _written(kind, turn, before, after, made) {
    const text = kind.text(turn.text, before, after);
    return text ? { text, lookups: made } : { error: 'The model wrote nothing. Try again.' };
  }

  static kindFor(contextType) {
    return KINDS[contextType] || KINDS.text;
  }
}

module.exports = ComposeTool;
