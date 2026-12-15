const ContextPrompt = require('../ContextPrompt');
const SuggestionText = require('./SuggestionText');

const SYSTEM_PROMPT = [
  'You are the predictive text engine of a plain text editor.',
  'Finish the sentence the writer is in the middle of, continuing exactly from the cursor.',
  'Begin your reply with the last word before the cursor exactly as written (even if it is only partly typed),',
  'completing that word if it is unfinished, then continue the sentence. Reply with that text only: no quotes, no',
  'explanation, nothing else from the text.',
  'Keep to the writer\'s language, voice and tense. Write at most one sentence.',
  `If the sentence is already complete, or there is nothing sensible to add, reply with exactly ${SuggestionText.NO_SUGGESTION}`,
  'and nothing else. Never comment on the text or on these instructions.',
].join(' ');

const CURSOR_MARK = '<cursor>';
const TAIL_CHARACTERS = 6000;
const AFTER_CHARACTERS = 1000;

class PlainTextSuggestion {
  static TEMPERATURE = 0.3;

  static messages(context, before, after) {
    return [
      { role: 'system', content: ContextPrompt.system(SYSTEM_PROMPT, context) },
      { role: 'user', content: PlainTextSuggestion._document(before, after) },
    ];
  }

  static clean(reply, before) {
    return SuggestionText.clean(reply, before);
  }

  static _document(before, after) {
    const head = before.length > TAIL_CHARACTERS ? `...${before.slice(-TAIL_CHARACTERS)}` : before;
    const tail = after.length > AFTER_CHARACTERS ? `${after.slice(0, AFTER_CHARACTERS)}...` : after;
    return `Text, with the cursor marked as ${CURSOR_MARK}:\n\n${head}${CURSOR_MARK}${tail}`;
  }
}

module.exports = PlainTextSuggestion;
