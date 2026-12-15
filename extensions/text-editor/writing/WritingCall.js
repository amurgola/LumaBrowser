const ReplyJson = require('../../../core/text-editor/ReplyJson');
const SuggestionText = require('../../../core/text-editor/suggestion/SuggestionText');

const TIMEOUT_MS = 180000;

class WritingCall {
  static async json(chat, call, schema) {
    const text = await WritingCall._complete(chat, call, ReplyJson.responseFormat(schema.name, schema.schema));
    const parsed = ReplyJson.parse(text);
    if (!parsed) throw new Error('The model did not answer in the expected shape.');
    return parsed;
  }

  static async text(chat, call) {
    const text = SuggestionText.stripWrapping(await WritingCall._complete(chat, call, null)).trim();
    if (!text) throw new Error('The model returned nothing.');
    return text;
  }

  static async _complete(chat, { messages, modelRef, signal, temperature = 0.2, callType }, responseFormat) {
    const reply = await chat.complete({
      messages,
      modelRef: modelRef || undefined,
      temperature,
      timeoutMs: TIMEOUT_MS,
      noThink: true,
      signal,
      responseFormat,
      trace: { conversationId: null, callType },
    });
    if (reply.error) {
      const error = new Error(reply.error);
      error.aborted = !!reply.aborted;
      throw error;
    }
    return reply.text;
  }
}

module.exports = WritingCall;
