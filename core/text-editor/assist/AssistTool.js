const PlainTextAssist = require('./PlainTextAssist');

const KINDS = { text: PlainTextAssist };
const TIMEOUT_MS = 180000;
const MAX_INPUT_CHARACTERS = 60000;

class AssistTool {
  static NAME = 'assist';

  constructor({ chat }) {
    this._chat = chat;
  }

  async run({ context, text = '', signal }) {
    if (!context.assist) return { error: 'This editor was not given an assist prompt.' };
    const whole = String(text);
    if (whole.length > MAX_INPUT_CHARACTERS) return { error: `The text is over ${MAX_INPUT_CHARACTERS} characters.` };
    const kind = AssistTool.kindFor(context.contextType);
    const reply = await this._chat.complete({
      messages: kind.messages(context, whole),
      modelRef: context.model || undefined,
      temperature: kind.TEMPERATURE,
      timeoutMs: TIMEOUT_MS,
      noThink: true,
      signal,
      trace: { conversationId: null, callType: 'editor-assist' },
    });
    if (reply.error) return { error: reply.error, aborted: !!reply.aborted };
    const result = kind.text(reply.text);
    if (!result) return { error: 'The model returned nothing usable. Try again.' };
    const problem = kind.problem(result, whole, context);
    return problem ? { error: problem } : { text: result };
  }

  static kindFor(contextType) {
    return KINDS[contextType] || KINDS.text;
  }
}

module.exports = AssistTool;
