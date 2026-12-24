const MAX_LINES = 8;
const MAX_CHARACTERS = 1500;
const ECHO_LINES = 20;
const MIN_ECHO_CHARACTERS = 3;
const FENCED_BLOCK = /```[^\n]*\n([\s\S]*?)(?:\n?```|$)/;
const CLOSED_FENCE = /```[^\n]*\n[\s\S]*?```/;
const OPEN_REASONING = /<think>(?![\s\S]*<\/think>)/i;
const IDENTIFIER_END = /[\p{L}\p{N}_$]+$/u;
const IDENTIFIER_START = /^[\p{L}\p{N}_$]+/u;
const OPENERS = '([{';
const CLOSERS = ')]}';
const QUOTES = ['"', '\'', '`'];

class CodeSuggestionText {
  static NO_SUGGESTION = '<none>';
  static MAX_LINES = MAX_LINES;

  static clean(reply, before, after) {
    const textBefore = String(before || '');
    const textAfter = String(after || '');
    const code = CodeSuggestionText.unwrap(reply);
    if (!code.trim() || code.trim().startsWith(CodeSuggestionText.NO_SUGGESTION)) return '';
    let suggestion = CodeSuggestionText.dropLeadingEcho(code, textBefore);
    suggestion = CodeSuggestionText.fitIndentation(suggestion, textBefore);
    suggestion = CodeSuggestionText.limit(suggestion, textAfter);
    suggestion = CodeSuggestionText.dropTrailingEcho(suggestion, textAfter).trimEnd();
    return suggestion.trim() ? suggestion : '';
  }

  static isFinished(reply, before, after) {
    const text = String(reply || '');
    const textBefore = String(before || '');
    if (OPEN_REASONING.test(text)) return false;
    if (CLOSED_FENCE.test(text)) return true;
    const code = CodeSuggestionText.unwrap(text);
    if (code.trim().startsWith(CodeSuggestionText.NO_SUGGESTION)) return true;
    if (!code.trim() || CodeSuggestionText.mayStillEcho(code, textBefore)) return false;
    const suggestion = CodeSuggestionText.fitIndentation(CodeSuggestionText.dropLeadingEcho(code, textBefore), textBefore);
    const lines = suggestion.split('\n').length;
    if (CodeSuggestionText._restOfLine(String(after || '')).trim()) return lines > 1;
    return lines > MAX_LINES || suggestion.length > MAX_CHARACTERS;
  }

  static mayStillEcho(code, before) {
    const lines = before.split('\n');
    const body = code.replace(/^\s+/, '').trimEnd();
    for (let start = Math.max(0, lines.length - ECHO_LINES); start < lines.length; start += 1) {
      const echoed = lines.slice(start).join('\n').replace(/^\s+/, '').trimEnd();
      if (echoed.length >= MIN_ECHO_CHARACTERS && echoed.startsWith(body)) return true;
    }
    return false;
  }

  static unwrap(reply) {
    let text = String(reply || '');
    const reasoned = /<\/think>/i.test(text);
    text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^[\s\S]*<\/think>/i, '');
    if (reasoned) text = text.replace(/^\s*\n/, '');
    const fenced = text.match(FENCED_BLOCK);
    if (fenced) text = fenced[1];
    return text.trimEnd();
  }

  static dropLeadingEcho(code, before) {
    const lines = before.split('\n');
    const body = code.replace(/^\s+/, '');
    for (let start = Math.max(0, lines.length - ECHO_LINES); start < lines.length; start += 1) {
      const echoed = lines.slice(start).join('\n').replace(/^\s+/, '');
      const echoedCode = echoed.trimEnd();
      if (echoedCode.length < MIN_ECHO_CHARACTERS || !body.startsWith(echoedCode)) continue;
      const rest = body.slice(echoedCode.length);
      return echoed.slice(echoedCode.length).includes('\n') ? rest.replace(/^[ \t]*\n/, '') : rest;
    }
    return CodeSuggestionText._dropWordEcho(code, before);
  }

  static fitIndentation(code, before) {
    const cursorLine = before.slice(before.lastIndexOf('\n') + 1);
    const passed = cursorLine.match(/[ \t]*$/)[0].length;
    const leading = code.match(/^[ \t]*/)[0].length;
    return code.slice(Math.min(passed, leading));
  }

  static limit(code, after) {
    const lines = code.split('\n');
    if (CodeSuggestionText._restOfLine(after).trim()) return lines[0].slice(0, MAX_CHARACTERS);
    const kept = [];
    let length = 0;
    for (const line of lines.slice(0, MAX_LINES)) {
      length += line.length + 1;
      if (kept.length && length > MAX_CHARACTERS) break;
      kept.push(line.slice(0, MAX_CHARACTERS));
    }
    return kept.join('\n');
  }

  static dropTrailingEcho(code, after) {
    const restOfLine = CodeSuggestionText._restOfLine(after).trim();
    if (restOfLine) {
      const kept = code.trimEnd();
      if (!kept.endsWith(restOfLine)) return code;
      const cut = kept.slice(0, -restOfLine.length);
      return CodeSuggestionText.imbalance(cut) < CodeSuggestionText.imbalance(kept) ? cut : code;
    }
    return CodeSuggestionText._dropEchoedLines(code, after);
  }

  static imbalance(code) {
    let brackets = 0;
    for (const character of code) {
      if (OPENERS.includes(character)) brackets += 1;
      else if (CLOSERS.includes(character)) brackets -= 1;
    }
    const oddQuotes = QUOTES.filter((quote) => code.split(quote).length % 2 === 0).length;
    return Math.abs(brackets) + oddQuotes;
  }

  static _dropWordEcho(code, before) {
    const typed = (before.match(IDENTIFIER_END) || [''])[0];
    const word = (code.match(IDENTIFIER_START) || [''])[0];
    return typed && word.length > typed.length && word.startsWith(typed) ? code.slice(typed.length) : code;
  }

  static _dropEchoedLines(code, after) {
    const lines = code.split('\n');
    const following = after.split('\n').slice(1).map((line) => line.trim()).filter(Boolean);
    for (let count = Math.min(lines.length, following.length); count > 0; count -= 1) {
      const tail = lines.slice(-count).map((line) => line.trim());
      if (tail.join('\n') !== following.slice(0, count).join('\n')) continue;
      const kept = lines.slice(0, -count).join('\n');
      if (CodeSuggestionText.imbalance(kept) <= CodeSuggestionText.imbalance(code)) return kept;
    }
    return code;
  }

  static _restOfLine(after) {
    return after.split('\n', 1)[0];
  }
}

module.exports = CodeSuggestionText;
