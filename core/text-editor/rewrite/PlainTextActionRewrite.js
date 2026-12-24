const ContextPrompt = require('../ContextPrompt');
const ReplyJson = require('../ReplyJson');
const PlainTextRewrite = require('./PlainTextRewrite');

const MAX_OPTIONS = PlainTextRewrite.OPTION_COUNT;

const RULES = [
  'Every option is a drop-in replacement for only the selected passage that reads naturally with the text around it,',
  'in the writer\'s language and voice, person and tense, with correct spelling, grammar and punctuation.',
  'Never repeat text from before or after the passage.',
  'Keep every @mention (an "@" right before a name, such as @Ramp) exactly as written, "@" included.',
  'Plain text only, no markup, no quotes around an option.',
  'The note of an option says in a few words what it does or what it corrects; it may be empty.',
].join(' ');

class PlainTextActionRewrite {
  static TEMPERATURE = 0.6;

  static messages(context, action, selected, before, after) {
    return [
      { role: 'system', content: ContextPrompt.system(PlainTextActionRewrite._system(action), context) },
      { role: 'user', content: PlainTextRewrite.document(selected, before, after) },
    ];
  }

  static responseFormat(action) {
    const option = { type: 'object', properties: { note: { type: 'string' }, text: { type: 'string' } }, required: ['note', 'text'], additionalProperties: false };
    return ReplyJson.responseFormat('selection_action', {
      type: 'object',
      properties: { options: { type: 'array', items: option, minItems: action.empty ? 0 : 1, maxItems: MAX_OPTIONS } },
      required: ['options'],
      additionalProperties: false,
    });
  }

  static options(reply, selected, before = '', after = '') {
    return PlainTextRewrite.read(reply, selected, before, after);
  }

  static _system(action) {
    const none = action.empty ? ' If that leaves nothing to change in the passage, answer with an empty options list.' : '';
    return [
      'You are an editing tool of a plain text editor.',
      `The writer selected a passage, marked ${PlainTextRewrite.SELECTION_START}...${PlainTextRewrite.SELECTION_END} in their text, and chose "${action.label}".`,
      `What to do: ${action.instruction}`,
      `Answer with up to ${MAX_OPTIONS} options.${none}`,
      RULES,
      'Answer as JSON: {"options": [{"note": "...", "text": "..."}]}.',
    ].join(' ');
  }
}

module.exports = PlainTextActionRewrite;
