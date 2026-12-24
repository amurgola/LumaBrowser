const ContextPrompt = require('../ContextPrompt');
const ReplyJson = require('../ReplyJson');
const EchoCut = require('../EchoCut');

const OPTION_COUNT = 3;
const CONTEXT_CHARACTERS = 2000;
const MAX_OPTION_CHARACTERS = 4000;
const MAX_NOTE_CHARACTERS = 160;
const SELECTION_START = '<selection>';
const SELECTION_END = '</selection>';

const SYSTEM_PROMPT = [
  'You are the rewrite tool of a plain text editor.',
  `The writer selected a passage, marked ${SELECTION_START}...${SELECTION_END} in their text, and wants it rewritten.`,
  `Write ${OPTION_COUNT} different rewrites of only the selected passage, each a drop-in replacement that reads`,
  'naturally with the text around it: keep its meaning, language and voice, its person and tense, and roughly its',
  'length, but vary the wording and rhythm from one option to the next.',
  'Every option corrects the spelling, grammar, punctuation and capitalisation of the passage (a lowercase "i" is',
  '"I"); the voice is the writer\'s choice of words and tone, not their typos.',
  'An option holds only the replacement for the selected passage: never repeat text from before or after it.',
  'Keep every @mention (an "@" right before a name, such as @Ramp) exactly as written, "@" included.',
  'Plain text only, no markup, no quotes around an option, no notes.',
  `Answer as JSON: {"options": ["...", "...", "..."]} with exactly ${OPTION_COUNT} strings.`,
].join(' ');

class PlainTextRewrite {
  static TEMPERATURE = 0.8;
  static OPTION_COUNT = OPTION_COUNT;
  static SELECTION_START = SELECTION_START;
  static SELECTION_END = SELECTION_END;

  static messages(context, selected, before, after) {
    return [
      { role: 'system', content: ContextPrompt.system(SYSTEM_PROMPT, context) },
      { role: 'user', content: PlainTextRewrite.document(selected, before, after) },
    ];
  }

  static responseFormat() {
    return ReplyJson.responseFormat('rewrites', {
      type: 'object',
      properties: { options: { type: 'array', items: { type: 'string' }, minItems: OPTION_COUNT, maxItems: OPTION_COUNT } },
      required: ['options'],
      additionalProperties: false,
    });
  }

  static options(reply, selected, before = '', after = '') {
    return PlainTextRewrite.read(reply, selected, before, after).map((option) => option.text);
  }

  static read(reply, selected, before = '', after = '') {
    const parsed = ReplyJson.parse(reply);
    const raw = parsed && Array.isArray(parsed.options) ? parsed.options : [];
    const original = PlainTextRewrite._key(selected);
    const seen = new Set([original]);
    const options = [];
    for (const entry of raw) {
      const noted = entry && typeof entry === 'object' ? entry : { text: entry, note: '' };
      const text = PlainTextRewrite._clean(noted.text, selected, before, after);
      const key = PlainTextRewrite._key(text);
      if (!text || seen.has(key)) continue;
      seen.add(key);
      options.push({ text, note: PlainTextRewrite._note(noted.note) });
    }
    return options.slice(0, OPTION_COUNT);
  }

  static document(selected, before, after) {
    const head = before.length > CONTEXT_CHARACTERS ? `...${before.slice(-CONTEXT_CHARACTERS)}` : before;
    const tail = after.length > CONTEXT_CHARACTERS ? `${after.slice(0, CONTEXT_CHARACTERS)}...` : after;
    return `Text:\n\n${head}${SELECTION_START}${selected}${SELECTION_END}${tail}`;
  }

  static _clean(entry, selected, before, after) {
    if (typeof entry !== 'string') return '';
    const unquoted = entry.replace(new RegExp(`${SELECTION_START}|${SELECTION_END.replace('/', '\\/')}`, 'g'), '')
      .trim().replace(/^(["'`])([\s\S]*)\1$/, '$2').trim();
    const body = EchoCut.both(unquoted, before, after).slice(0, MAX_OPTION_CHARACTERS);
    if (!body) return '';
    const lead = selected.match(/^\s*/)[0];
    const trail = selected.match(/\s*$/)[0];
    return `${lead}${body}${trail}`;
  }

  static _note(note) {
    return typeof note === 'string' ? note.trim().replace(/\s+/g, ' ').slice(0, MAX_NOTE_CHARACTERS) : '';
  }

  static _key(text) {
    return String(text || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }
}

module.exports = PlainTextRewrite;
