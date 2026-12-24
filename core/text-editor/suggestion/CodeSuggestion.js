const ContextPrompt = require('../ContextPrompt');
const CodeSuggestionText = require('./CodeSuggestionText');

const SYSTEM_PROMPT = [
  'You are the code completion engine of a code editor.',
  'Write the code that belongs at the cursor, continuing exactly from it: finish the token, statement or block the',
  'writer is in the middle of, and stop there.',
  `Write at most ${CodeSuggestionText.MAX_LINES} lines. Keep the file's indentation (the same spaces or tabs), naming and style.`,
  'Reply with the code to insert only: no markdown fences, no explanation, and none of the code that is already before',
  'or after the cursor.',
  `If nothing sensible belongs at the cursor, reply with exactly ${CodeSuggestionText.NO_SUGGESTION} and nothing else.`,
].join(' ');

const CURSOR_MARK = '<cursor>';
const ONLY_CLOSERS = /^[\s)\]}'"`;,]*$/;
const BEFORE_CHARACTERS = 6000;
const AFTER_CHARACTERS = 2000;

class CodeSuggestion {
  static TEMPERATURE = 0.2;
  static MAX_TOKENS = 400;

  static messages(context, before, after) {
    return [
      { role: 'system', content: ContextPrompt.system(SYSTEM_PROMPT, context) },
      { role: 'user', content: `${CodeSuggestion._file(context)}${CodeSuggestion._code(before, after)}` },
    ];
  }

  static asksAt(before, after) {
    const rest = String(after || '');
    return !!(String(before || '') + rest).trim() && ONLY_CLOSERS.test(rest.split('\n', 1)[0]);
  }

  static clean(reply, before, after) {
    return CodeSuggestionText.clean(reply, before, after);
  }

  static isFinished(reply, before, after) {
    return CodeSuggestionText.isFinished(reply, before, after);
  }

  static _file(context) {
    const lines = [];
    if (context.path) lines.push(`File: ${context.path}`);
    if (context.language) lines.push(`Language: ${context.language}`);
    return lines.length ? `${lines.join('\n')}\n\n` : '';
  }

  static _code(before, after) {
    const head = before.length > BEFORE_CHARACTERS ? `...${before.slice(-BEFORE_CHARACTERS)}` : before;
    const tail = after.length > AFTER_CHARACTERS ? `${after.slice(0, AFTER_CHARACTERS)}...` : after;
    return `Code, with the cursor marked as ${CURSOR_MARK}:\n\n${head}${CURSOR_MARK}${tail}`;
  }
}

module.exports = CodeSuggestion;
