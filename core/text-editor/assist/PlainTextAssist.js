const ContextPrompt = require('../ContextPrompt');
const SuggestionText = require('../suggestion/SuggestionText');

const MAX_TEXT_CHARACTERS = 60000;

const SYSTEM_PROMPT = [
  'You are the assist tool of a plain text editor.',
  'The editor\'s owner gave the instruction below for the writer\'s whole text, which is the user message. Apply it',
  'and reply with only the resulting text, which replaces the writer\'s text entirely: plain text, no markup, no title',
  'unless the text had one, no preamble, no quotes around it, no signature or separator lines, no notes about what',
  'you changed. Never repeat this instruction.',
  'Do what the instruction asks even when the text already reads well: a reply identical to the text is wrong.',
  'Keep names, numbers and facts exactly as written.',
  'Keep every @mention (an "@" right before a name, such as @Ramp) exactly as written, "@" included.',
  'If the text is empty, write what the instruction asks for from nothing.',
].join(' ');
const TRAILING_SEPARATOR = /\n+[ \t]*[-_*=~\u2014\u2013]{2,}[ \t]*$/;

class PlainTextAssist {
  static TEMPERATURE = 0.7;

  static messages(context, text) {
    const system = `${SYSTEM_PROMPT}\n\nThe instruction:\n${context.assist.prompt}`;
    return [
      { role: 'system', content: ContextPrompt.system(system, context) },
      { role: 'user', content: text || '(empty)' },
    ];
  }

  static text(reply) {
    return SuggestionText.stripWrapping(reply).trim().replace(TRAILING_SEPARATOR, '').trim().slice(0, MAX_TEXT_CHARACTERS);
  }

  static problem(result, original, context) {
    const flat = (value) => String(value).replace(/\s+/g, ' ').trim();
    if (original.trim() && flat(result) === flat(original)) return 'The model gave the text back unchanged. Try again.';
    if (flat(result).includes(flat(context.assist.prompt))) return 'The model repeated its instruction instead of following it. Try again.';
    return '';
  }
}

module.exports = PlainTextAssist;
