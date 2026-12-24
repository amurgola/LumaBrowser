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

const NEXT_SYSTEM_PROMPT = [
  'You are the predictive text engine of a plain text editor.',
  'The writer has just finished a sentence, and the cursor is where their next sentence starts.',
  'Write the one sentence the writer would most naturally write next: it follows from what they wrote, says',
  'something new, and keeps their language, voice, person and tense.',
  'It is the writer\'s own next sentence: never answer a question they asked and never reply to them.',
  'Reply with that sentence only: no quotes, no explanation, and never repeat or reword a sentence that is already',
  'in the text.',
  `If the text reads as finished (a sign-off or a closing line follows the cursor), or nothing sensible comes next, reply with exactly ${SuggestionText.NO_SUGGESTION}`,
  'and nothing else. Never comment on the text or on these instructions.',
].join(' ');

const CURSOR_MARK = '<cursor>';
const AFTER_SENTENCE = /[.!?]["')\]]*[ \t]+$/;
const EXAMPLES = [
  ['The weather today is', '', 'is sunny with a light breeze.'],
  ['Thank you for your pat', '', 'patience while we looked into this.'],
  ['She opened the letter and', '\n\nThe next morning the snow had stopped.', 'and read it twice before saying a word.'],
  ['Everything is ready for the launch.', '', SuggestionText.NO_SUGGESTION],
];
const NEXT_EXAMPLES = [
  ['The meeting ran long and we never got to the budget. ', '', 'I suggest we pick it up first thing on Thursday.'],
  ['Mara pushed the door open. The room beyond was dark and smelled of dust. ', '', 'She waited for her eyes to adjust before stepping inside.'],
  ['Could you look into why the export fails? ', '', 'It started after last night\'s update.'],
  ['Thanks again for all your help. ', '\n\nBest,\nTom', SuggestionText.NO_SUGGESTION],
];
const LIST_ITEM = /^\s*(?:[-*\u2022]|\d+[.)])(?:\s|$)/;
const TAIL_CHARACTERS = 6000;
const AFTER_CHARACTERS = 1000;

class PlainTextSuggestion {
  static TEMPERATURE = 0.3;
  static MAX_TOKENS = 96;

  static messages(context, before, after) {
    const next = PlainTextSuggestion.startsNextSentence(before);
    return [
      { role: 'system', content: ContextPrompt.system(next ? NEXT_SYSTEM_PROMPT : SYSTEM_PROMPT, context) },
      ...PlainTextSuggestion._turns(next ? NEXT_EXAMPLES : EXAMPLES),
      { role: 'user', content: PlainTextSuggestion._document(before, after) },
    ];
  }

  static startsNextSentence(before) {
    return AFTER_SENTENCE.test(String(before || ''));
  }

  static _turns(examples) {
    return examples.flatMap(([before, after, reply]) => [
      { role: 'user', content: PlainTextSuggestion._document(before, after) },
      { role: 'assistant', content: reply },
    ]);
  }

  static clean(reply, before) {
    const suggestion = SuggestionText.clean(reply, before);
    return PlainTextSuggestion.startsNextSentence(before) && LIST_ITEM.test(suggestion) ? '' : suggestion;
  }

  static isFinished(reply, before) {
    return SuggestionText.isFinished(reply, before);
  }

  static _document(before, after) {
    const head = before.length > TAIL_CHARACTERS ? `...${before.slice(-TAIL_CHARACTERS)}` : before;
    const tail = after.length > AFTER_CHARACTERS ? `${after.slice(0, AFTER_CHARACTERS)}...` : after;
    return `Text, with the cursor marked as ${CURSOR_MARK}:\n\n${head}${CURSOR_MARK}${tail}`;
  }
}

module.exports = PlainTextSuggestion;
