const MAX_CHARACTERS = 240;
const ECHO_CHARACTERS = 600;
const OPEN_REASONING = /<think>(?![\s\S]*<\/think>)/i;
const ANCHOR_CHARACTERS = 40;
const SENTENCE_END = /[.!?](?=["')\]]*(\s|$))["')\]]*/g;
const ABBREVIATION_BEFORE = /(?:^|[^\p{L}\p{N}.])(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|approx|e\.g|i\.e)$/iu;
const INITIAL_BEFORE = /(?:^|[^\p{L}\p{N}])(?!I$)\p{Lu}$/u;
const LOWERCASE_AFTER = /^\s+\p{Ll}/u;
const ENDS_WITH_PUNCTUATION = /[.,;:!?]$/;
const STARTS_WITH_WORD = /^[\p{L}\p{N}]/u;
const ENDS_WITH_WORD = /[\p{L}\p{N}]$/u;
const ENDS_WITH_SPACE = /\s$/;
const LAST_WORD = /\p{L}+$/u;
const FIRST_WORD = /^\p{L}+/u;
const MIN_WORD_OVERLAP = 3;
const WRAPPING_QUOTES = /^(["'`])([\s\S]*)\1$/;
const TALKS_ABOUT_TASK = /\b(reply|respond|answer)(ing)? with (nothing|no text|an empty)|\bsentence is (already )?(complete|finished)|\bnothing (to add|to complete|to suggest)|\bno (completion|continuation|suggestion) (is )?needed/i;
const SENTENCE_START = /(?:^|[.!?]["')\]]*\s+|\n)([^.!?\n]*)$/;
const RESTATE_WORDS = 3;

class SuggestionText {
  static NO_SUGGESTION = '<none>';

  static clean(reply, textBeforeCursor) {
    const before = String(textBeforeCursor || '');
    const stripped = SuggestionText.stripWrapping(reply);
    if (SuggestionText.saysNothing(stripped)) return '';
    let suggestion = SuggestionText.dropEcho(stripped, before);
    const echoed = suggestion !== stripped;
    if (!echoed && SuggestionText.restatesSentence(stripped, before)) return '';
    suggestion = SuggestionText.firstLine(suggestion);
    suggestion = SuggestionText.toSentenceEnd(suggestion);
    suggestion = SuggestionText.spaceBetween(suggestion, before, echoed);
    return suggestion.trim() ? suggestion.slice(0, MAX_CHARACTERS) : '';
  }

  static isFinished(reply, textBeforeCursor) {
    const before = String(textBeforeCursor || '');
    if (OPEN_REASONING.test(String(reply || ''))) return false;
    const stripped = SuggestionText.stripWrapping(reply);
    if (stripped.includes(SuggestionText.NO_SUGGESTION)) return true;
    if (SuggestionText.mayStillEcho(stripped, before)) return false;
    const suggestion = SuggestionText.dropEcho(stripped, before);
    if (suggestion.includes('\n')) return true;
    return suggestion.length > MAX_CHARACTERS || suggestion.slice(SuggestionText.toSentenceEnd(suggestion).length).trim() !== '';
  }

  static mayStillEcho(reply, before) {
    const written = reply.trim().toLowerCase();
    return written !== '' && before.slice(-ECHO_CHARACTERS).toLowerCase().includes(written);
  }

  static saysNothing(reply) {
    return reply.includes(SuggestionText.NO_SUGGESTION) || TALKS_ABOUT_TASK.test(reply);
  }

  static restatesSentence(reply, before) {
    const unfinished = before.replace(/[.!?]["')\]]*\s*$/, '');
    const sentence = (unfinished.match(SENTENCE_START) || ['', ''])[1].trim();
    const words = sentence.split(/\s+/).filter(Boolean);
    if (words.length < RESTATE_WORDS) return false;
    const opening = words.slice(0, RESTATE_WORDS).join(' ').toLowerCase();
    return reply.trim().toLowerCase().replace(/\s+/g, ' ').startsWith(opening);
  }

  static stripWrapping(reply) {
    let text = String(reply || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/^[\s\S]*<\/think>/i, '');
    text = text.replace(/^\s*```[^\n]*\n?/, '').replace(/\n?```\s*$/, '');
    text = text.replace(/^\n+/, '').trimEnd();
    const quoted = text.trim().match(WRAPPING_QUOTES);
    if (quoted) text = text.match(/^\s*/)[0] + quoted[2];
    return text;
  }

  static dropEcho(suggestion, before) {
    const anchor = before.slice(-ANCHOR_CHARACTERS).toLowerCase();
    const anchorAt = anchor.trim().length >= ANCHOR_CHARACTERS / 2 ? suggestion.toLowerCase().indexOf(anchor) : -1;
    if (anchorAt >= 0) return suggestion.slice(anchorAt + anchor.length);
    const tail = before.slice(-MAX_CHARACTERS);
    const lead = suggestion.length - suggestion.trimStart().length;
    const lowerSuggestion = suggestion.slice(lead).toLowerCase();
    for (let length = Math.min(tail.length, lowerSuggestion.length); length > 0; length--) {
      const start = tail.length - length;
      const onWordBoundary = start === 0 || /\s/.test(tail[start - 1]);
      const overlap = tail.slice(start);
      if (onWordBoundary && overlap.trim() && lowerSuggestion.startsWith(overlap.toLowerCase())) {
        return suggestion.slice(lead + length);
      }
    }
    return SuggestionText._dropWordOverlap(suggestion, before, lead);
  }

  static _dropWordOverlap(suggestion, before, lead) {
    const typed = (before.match(LAST_WORD) || [''])[0].toLowerCase();
    const word = (suggestion.slice(lead).match(FIRST_WORD) || [''])[0].toLowerCase();
    for (let length = Math.min(typed.length, word.length) - 1; length >= MIN_WORD_OVERLAP; length -= 1) {
      if (typed.endsWith(word.slice(0, length))) return suggestion.slice(lead + length);
    }
    return suggestion;
  }

  static firstLine(suggestion) {
    const newline = suggestion.indexOf('\n');
    return newline >= 0 ? suggestion.slice(0, newline) : suggestion;
  }

  static toSentenceEnd(suggestion) {
    for (const match of suggestion.matchAll(SENTENCE_END)) {
      const end = match.index + match[0].length;
      if (!SuggestionText._isMidSentence(suggestion.slice(0, match.index), match[0], suggestion.slice(end))) return suggestion.slice(0, end);
    }
    return suggestion;
  }

  static _isMidSentence(before, mark, after) {
    if (mark[0] !== '.') return false;
    return ABBREVIATION_BEFORE.test(before) || INITIAL_BEFORE.test(before) || LOWERCASE_AFTER.test(after);
  }

  static spaceBetween(suggestion, before, echoed) {
    if (ENDS_WITH_SPACE.test(before)) return suggestion.replace(/^[ \t]+/, '');
    if (echoed || !STARTS_WITH_WORD.test(suggestion)) return suggestion;
    return ENDS_WITH_WORD.test(before) || ENDS_WITH_PUNCTUATION.test(before) ? ` ${suggestion}` : suggestion;
  }
}

module.exports = SuggestionText;
